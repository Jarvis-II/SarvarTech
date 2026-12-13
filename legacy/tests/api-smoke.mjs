// Run only against the local educational database, after npm run dev.
import assert from 'node:assert/strict';
const base=process.env.API_URL||'http://localhost:3000/api';
let productId, orderId, count=0;
async function call(method,path,code,body){const r=await fetch(base+path,{method,headers:body?{'Content-Type':'application/json'}:{},body:body?JSON.stringify(body):undefined});const raw=await r.text();assert.equal(r.status,code,`${method} ${path}: ${raw}`);console.log('PASS',method,path,code);count++;return raw?JSON.parse(raw):null;}
try{
 assert.equal((await call('GET','/health',200)).db,'connected');
 await call('GET','/products?search=Sarvar',200);
 const p=await call('POST','/products',201,{name:'Lab6 smoke product',price:100});productId=p.id;
 assert.equal((await call('GET','/products/'+productId,200)).name,p.name);
 assert.equal((await call('PUT','/products/'+productId,200,{name:'Lab6 smoke updated',price:150})).price,150);
 await call('POST','/products',400,{name:'Invalid',price:-5});
 const o=await call('POST','/orders',201,{name:'Lab6 Smoke',email:'lab6-smoke@example.test',quantity:20,product_id:productId});orderId=o.id;
 await call('POST','/orders',400,{name:'Lab6 Smoke',email:'lab6-smoke@example.test',quantity:5});
 assert.equal((await call('PATCH','/orders/'+orderId,200,{status:'processing'})).status,'processing');
 await call('PATCH','/orders/'+orderId,400,{status:'lost'});
 await call('GET','/products/abc',400);
 await call('GET','/unknown',404);
 await call('POST','/orders',400,{name:'Lab6',email:'lab6-smoke@example.test',quantity:20,product_id:-1});
 await call('POST','/products',400,{price:100});
 const page=await call('GET','/products?limit=2&offset=0&sort=-price',200);assert.ok(page.length<=2);assert.ok(page.length<2||page[0].price>=page[1].price);
 assert.equal((await call('GET','/products?search='+encodeURIComponent("zzz' OR 1=1 --"),200)).length,0);
 assert.ok((await call('GET','/orders?status=processing',200)).every(o=>o.status==='processing'));
 await call('DELETE','/products/'+productId,204);await call('GET','/products/'+productId,404);await call('DELETE','/products/'+productId,404);productId=null;
 const after=(await call('GET','/orders',200)).find(o=>o.id===orderId);assert.equal(after.product_id,null);assert.equal(after.product_name,null);
 console.log(`${count} HTTP checks passed. Order ${orderId} retained to demonstrate FK behavior.`);
}catch(e){console.error(e);process.exitCode=1;}finally{if(productId)await fetch(base+'/products/'+productId,{method:'DELETE'}).catch(()=>{});}
