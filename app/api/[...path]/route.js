import { NextResponse } from 'next/server';
import { database,redis } from '../../../lib/db.js';
import { currentUser,requireRole,login,register,logout } from '../../../lib/auth.js';
import { fail,positiveInt,text } from '../../../lib/rules.mjs';
import { productInclude,createProduct,editProduct,adjustStock } from '../../../lib/products.js';
import { releaseExpired,reserve,pay,ship,deliver,cancel,orderInclude,reservationTtl,paidHoldTtl } from '../../../lib/orders.js';
export const runtime='nodejs'; export const dynamic='force-dynamic';
const json=(value,status=200)=>NextResponse.json(value,{status,headers:{'Cache-Control':'no-store'}});
async function body(req){if(!req.headers.get('content-type')?.startsWith('application/json'))fail(415,'JSON қажет');try{const b=await req.json();if(!b||typeof b!=='object'||Array.isArray(b))fail(400,'JSON объектісі қажет');return b}catch(e){if(e.status)throw e;fail(400,'JSON жарамсыз')}}
const idOf=s=>positiveInt(Number(s));
async function handler(req,ctx){try{
 const {path}=await ctx.params;const [resource,part,action]=path;const m=req.method;const db=database();
 if(m!=='GET'){const origin=req.headers.get('origin');const host=req.headers.get('host');if(origin&&new URL(origin).host!==host)fail(403,'Origin рұқсат етілмеді');}
 if(path.length===1&&resource==='health'&&m==='GET'){let pg=false,cache=false;try{await db.$queryRaw`SELECT 1`;pg=true}catch{}try{cache=await(await redis()).ping()==='PONG'}catch{}return json({status:pg&&cache?'ok':'degraded',db:pg?'connected':'offline',redis:cache?'connected':'offline',reservation_seconds:Number(process.env.RESERVATION_SECONDS||900)},pg&&cache?200:503)}
 if(resource==='auth'&&path.length===2){if(part==='me'&&m==='GET')return json({user:await currentUser(req)});if(part==='register'&&m==='POST')return json({user:await register(await body(req))},201);if(part==='login'&&m==='POST'){const response=json({ok:true});await login(await body(req),response);return response}if(part==='logout'&&m==='POST'){const response=json({ok:true});await logout(req,response);return response}}
 if(resource==='categories'&&path.length===1&&m==='GET')return json(await db.category.findMany({orderBy:{name:'asc'}}));
 if(resource==='products'&&path.length<=3){
   if(m==='GET'&&path.length===1){await releaseExpired();const q=req.nextUrl.searchParams;const all=q.get('all')==='1';if(all)await requireRole(req,'CONTENT','WAREHOUSE');const search=(q.get('search')||'').slice(0,150);const category=q.get('category');const sort=q.get('sort');const where={...(all?{}:{active:true}),...(search?{name:{contains:search,mode:'insensitive'}}:{}),...(category?{category:{slug:category}}:{})};const limit=Math.max(1,Math.min(100,Number(q.get('limit'))||100));const offset=Math.max(0,Math.min(100000,Number(q.get('offset'))||0));return json(await db.product.findMany({where,include:productInclude,orderBy:sort==='price'?[{price:'asc'},{id:'asc'}]:sort==='-price'?[{price:'desc'},{id:'asc'}]:{id:'asc'},take:Math.floor(limit),skip:Math.floor(offset)}))}
   if(m==='GET'&&path.length===2){const p=await db.product.findFirst({where:{id:idOf(part),active:true},include:productInclude});if(!p)fail(404,'Тауар табылмады');return json(p)}
   if(m==='POST'&&path.length===1){await requireRole(req,'CONTENT');return json(await createProduct(await body(req)),201)}
   if(m==='PUT'&&path.length===2){await requireRole(req,'CONTENT');return json(await editProduct(idOf(part),await body(req)))}
   if(m==='PATCH'&&action==='stock'&&path.length===3){await requireRole(req,'WAREHOUSE');await releaseExpired();return json(await adjustStock(idOf(part),(await body(req)).delta))}
   if(m==='PATCH'&&action==='active'&&path.length===3){await requireRole(req,'CONTENT');const b=await body(req);if(typeof b.active!=='boolean')fail(400,'active boolean қажет');return json(await db.product.update({where:{id:idOf(part)},data:{active:b.active},include:productInclude}))}
   if(m==='DELETE'&&path.length===2){await requireRole(req,'CONTENT');await db.product.update({where:{id:idOf(part)},data:{active:false}});return new NextResponse(null,{status:204})}
 }
 if(resource==='orders'&&path.length<=3){const u=await requireRole(req,'BUYER','WAREHOUSE');await releaseExpired();
   if(m==='GET'&&path.length===1){const status=req.nextUrl.searchParams.get('status');const rows=await db.order.findMany({where:{...(u.role==='BUYER'?{user_id:u.id}:{}),...(status?{status}:{})},include:orderInclude,orderBy:{id:'desc'}});return json(await Promise.all(rows.map(async o=>({...o,ttl_ms:await reservationTtl(o),paid_hold_ttl_ms:await paidHoldTtl(o)}))))}
   if(m==='POST'&&path.length===1){if(u.role!=='BUYER')fail(403,'Тек сатып алушы');return json(await reserve(u,await body(req)),201)}
   if(m==='POST'&&path.length===3){const id=idOf(part);if(action==='pay'&&u.role==='BUYER')return json(await pay(u,id));if(action==='cancel'&&u.role==='BUYER')return json(await cancel(u,id));if(action==='ship'&&u.role==='WAREHOUSE')return json(await ship(id));if(action==='deliver'&&u.role==='WAREHOUSE')return json(await deliver(id,(await body(req)).serials));fail(403,'Бұл әрекетке рұқсат жоқ')}
 }
 if(resource==='warranties'&&m==='GET'&&path.length<=2){const u=await requireRole(req,'BUYER','WAREHOUSE');const serial=part?text(decodeURIComponent(part),80).toUpperCase():null;const rows=await db.warranty.findMany({where:{...(serial?{serial_number:serial}:{}),...(u.role==='BUYER'?{order_item:{order:{user_id:u.id}}}:{})},include:{order_item:{select:{product_name:true,order_id:true}}},orderBy:{issued_at:'desc'}});if(serial&&!rows.length)fail(404,'Кепілдік табылмады');return json(rows)}
 fail(404,'API маршруты табылмады');
 }catch(e){if(e.status)return json({error:e.message},e.status);if(e.code==='P2002')return json({error:'Бірегей мән қайталанды (email немесе сериялық нөмір)'},409);if(e.code==='P2025')return json({error:'Жазба табылмады'},404);if(e.code==='P2003'||e.code==='P2004')return json({error:'Деректер қорының шектеуі бұзылды'},400);console.error('API error:',e.message);return json({error:'Сервер қатесі. Терминалды тексеріңіз.'},500)} }
export const GET=handler;export const POST=handler;export const PUT=handler;export const PATCH=handler;export const DELETE=handler;
