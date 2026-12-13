import { randomUUID } from 'node:crypto';
import { database,redis } from './db.js';
import { fail,cartItems,text,serialsFor,addMonths,reserveKey,reserveSeconds,paidHoldKey } from './rules.mjs';
export const orderInclude={items:{include:{warranties:true}}};
async function forget(id){try{await (await redis()).del(reserveKey(id))}catch(e){console.warn('Redis cleanup:',e.message)}}
// Every state change is conditional. Stock is returned exactly once, inside the same SQL transaction.
export async function releaseOrder(id,status='EXPIRED',userId=null){const db=database();const done=await db.$transaction(async tx=>{
  const where={id,status:'RESERVED',...(status==='EXPIRED'?{expires_at:{lte:new Date()}}:{}),...(userId===null?{}:{user_id:userId})};
  const change=await tx.order.updateMany({where,data:{status}});if(!change.count)return false;
  const items=await tx.orderItem.findMany({where:{order_id:id},orderBy:{product_id:'asc'}});
  for(const item of items)if(item.product_id)await tx.product.update({where:{id:item.product_id},data:{stock:{increment:item.quantity}}});return true;
 });if(done)await forget(id);return done}
export async function releaseExpired(){const db=database();const rows=await db.order.findMany({where:{status:'RESERVED',expires_at:{lte:new Date()}},select:{id:true},take:100});for(const row of rows)await releaseOrder(row.id);return rows.length}
export async function reserve(user,body){
  await releaseExpired();const r=await redis().catch(()=>fail(503,'Redis қосылмаған. Кейін қайталаңыз'));
  const items=cartItems(body.items),address=text(body.address,500),phone=text(body.phone,40,false);
  const db=database();const order=await db.$transaction(async tx=>{
    const rows=[];let total=0;
    for(const i of items){const p=await tx.product.findUnique({where:{id:i.product_id}});if(!p||!p.active)fail(404,'Тауар табылмады');
      const changed=await tx.product.updateMany({where:{id:p.id,active:true,stock:{gte:i.quantity},price:p.price,warranty_months:p.warranty_months},data:{stock:{decrement:i.quantity}}});if(!changed.count)fail(409,`${p.name}: қор жеткіліксіз немесе дерек өзгерді`);
      total+=p.price*i.quantity;if(total>2147483647)fail(400,'Тапсырыс сомасы тым үлкен');rows.push({product_id:p.id,product_name:p.name,unit_price:p.price,quantity:i.quantity,warranty_months:p.warranty_months});
    }
    return tx.order.create({data:{user_id:user.id,customer_name:user.name,email:user.email,address,phone:phone||null,total,expires_at:new Date(Date.now()+reserveSeconds()*1000),items:{create:rows}},include:orderInclude});
  });
  try{await r.set(reserveKey(order.id),String(user.id),{PX:Math.max(1,order.expires_at.getTime()-Date.now())})}catch(e){await releaseOrder(order.id,'CANCELLED',user.id);fail(503,'Redis қатесі; резерв қайтарылды')}
  return order;
}
export async function pay(user,id){await releaseExpired();const db=database();const existing=await db.order.findFirst({where:{id,user_id:user.id},include:orderInclude});if(!existing)fail(404,'Тапсырыс табылмады');if(existing.status==='PAID')return existing;if(existing.status!=='RESERVED'||!existing.expires_at||existing.expires_at<=new Date())fail(409,'Резерв белсенді емес');
  // Reconstruct an active TTL if Redis has restarted; the SQL deadline is authoritative.
  const r=await redis().catch(()=>fail(503,'Redis қосылмаған'));const ttl=existing.expires_at.getTime()-Date.now();if(ttl<=0)fail(409,'Резерв аяқталды');await r.set(reserveKey(id),String(user.id),{PX:ttl,NX:true});
  const change=await db.order.updateMany({where:{id,user_id:user.id,status:'RESERVED',expires_at:{gt:new Date()}},data:{status:'PAID',paid_at:new Date(),paid_hold_until:new Date(Date.now()+reserveSeconds()*1000),payment_ref:`DEMO-${randomUUID()}`}});if(!change.count)fail(409,'Резерв өзгерді немесе аяқталды');await forget(id);const paid=await db.order.findUnique({where:{id},include:orderInclude});await paidHoldTtl(paid);return paid;
}
export async function ship(id){const db=database();const change=await db.order.updateMany({where:{id,status:'PAID'},data:{status:'SHIPPED'}});if(!change.count)fail(409,'Тек төленген тапсырыс жіберіледі');return db.order.findUnique({where:{id},include:orderInclude})}
export async function deliver(id,serials){const db=database();return db.$transaction(async tx=>{
 const order=await tx.order.findUnique({where:{id},include:orderInclude});if(!order||order.status!=='SHIPPED')fail(409,'Тек жолдағы тапсырыс қабылданады');const rows=serialsFor(order.items,serials);const now=new Date();
 const change=await tx.order.updateMany({where:{id,status:'SHIPPED'},data:{status:'DELIVERED',delivered_at:now}});if(!change.count)fail(409,'Тапсырыс мәртебесі өзгерді');
 await tx.warranty.createMany({data:rows.map(({months,...row})=>({...row,issued_at:now,expires_at:addMonths(now,months)}))});return tx.order.findUnique({where:{id},include:orderInclude});
})}
export async function cancel(user,id){if(!await releaseOrder(id,'CANCELLED',user.id))fail(409,'Тек өзіңіздің белсенді резервіңізді тоқтатуға болады');return database().order.findUnique({where:{id},include:orderInclude})}
export async function reservationTtl(order){if(order.status!=='RESERVED'||!order.expires_at)return null;const remaining=Math.max(0,order.expires_at.getTime()-Date.now());if(!remaining)return 0;try{const r=await redis();let ttl=await r.pTTL(reserveKey(order.id));if(ttl<0){await r.set(reserveKey(order.id),String(order.user_id),{PX:remaining,NX:true});ttl=await r.pTTL(reserveKey(order.id))}return Math.max(0,Math.min(remaining,ttl<0?remaining:ttl))}catch{return remaining}}

// Paid warehouse hold mirrors the task's post-payment 15-minute lock. It never returns sold stock.
export async function paidHoldTtl(order){if(order.status!=='PAID'||!order.paid_hold_until)return null;const remaining=Math.max(0,order.paid_hold_until.getTime()-Date.now());if(!remaining)return 0;try{const r=await redis();let ttl=await r.pTTL(paidHoldKey(order.id));if(ttl<0){await r.set(paidHoldKey(order.id),String(order.user_id),{PX:remaining,NX:true});ttl=await r.pTTL(paidHoldKey(order.id))}return Math.max(0,Math.min(remaining,ttl<0?remaining:ttl))}catch{return remaining}}
