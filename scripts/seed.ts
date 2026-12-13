import 'dotenv/config';
import {readFileSync} from 'node:fs';
import {database,close} from '../lib/db.js';
import {hashPassword} from '../lib/auth.js';
const db=database();
const categoryNames={phones:'Смартфондар',laptops:'Ноутбуктер',audio:'Аудио',tablets:'Планшеттер',wearables:'Ақылды сағаттар',accessories:'Аксессуарлар',other:'Басқа'};
const imageNames=new Set(['charger','earbuds','headphones-cream','keyboard','laptop-dark','laptop-silver','mark','mouse','phone-blue','phone-sage','tablet-lilac','tablet-sand','watch'].map(s=>`/assets/images/${s}.svg`));
const fallback=JSON.parse(readFileSync(new URL('../prisma/catalog.json',import.meta.url),'utf8')).products;
try{
 const password=process.env.DEMO_PASSWORD;if(!password)throw new Error('DEMO_PASSWORD is missing in .env');const hash=await hashPassword(password);
 await db.$transaction(async tx=>{
  for(const [email,name,role] of [['buyer@sarvar.test','Демо сатып алушы','BUYER'],['content@sarvar.test','Контент-менеджер','CONTENT'],['warehouse@sarvar.test','Қойма менеджері','WAREHOUSE']])await tx.user.upsert({where:{email},update:{},create:{email,name,role,password_hash:hash}});
  for(const [slug,name] of Object.entries(categoryNames))await tx.category.upsert({where:{slug},update:{},create:{slug,name}});
 });
 const result=await db.$transaction(async tx=>{
  // A single import marker; if anything fails the entire import rolls back.
  const marker=await tx.$executeRaw`INSERT INTO stage2.app_meta(key) VALUES ('legacy-import-v1') ON CONFLICT DO NOTHING`;
  if(!marker)return null;
  const [exists]=await tx.$queryRaw`SELECT to_regclass('public.products') IS NOT NULL AS products, to_regclass('public.orders') IS NOT NULL AS orders`;
  const products=exists.products?await tx.$queryRaw`SELECT * FROM public.products ORDER BY id`:fallback;
  const legacyOrders=exists.orders?await tx.$queryRaw`SELECT * FROM public.orders ORDER BY id`:[];
  const ids=new Map();
  for(const p of products){const slug=String(p.category||'other');const c=await tx.category.upsert({where:{slug},update:{},create:{slug,name:categoryNames[slug]||slug}});const oldSpecs=Object.entries(p.specs||{}).filter(([k,v])=>v!==null&&v!==undefined).map(([key,value])=>({key:String(key).toLowerCase(),value:String(value)||'—'}));const specs=new Map(oldSpecs.map(x=>[x.key,x.value]));if(!specs.has('ram'))specs.set('ram','Көрсетілмеген');if(!specs.has('processor'))specs.set('processor','Көрсетілмеген');const img='/'+String(p.image||'assets/images/mark.svg').replace(/^\/+/, '');
   const product=await tx.product.create({data:{legacy_id:p.id,name:p.name,category_id:c.id,price:p.price,stock:10,image:imageNames.has(img)?img:'/assets/images/mark.svg',color:p.color||'—',description:p.description||{},featured:!!p.featured,warranty_months:12,specifications:{create:[...specs].map(([key,value])=>({key,value}))}}});ids.set(p.id,product.id);
  }
  for(const o of legacyOrders){const linked=ids.get(o.product_id)||null;const unit=Math.max(0,Number(o.unit_price)||0);const qty=Math.max(1,Number(o.quantity)||1);const total=Math.min(2147483647,unit*qty);await tx.order.create({data:{legacy_id:o.id,customer_name:o.name,email:o.email,phone:o.phone||null,address:[o.city,o.address].filter(Boolean).join(', ')||null,status:'LEGACY',total,created_at:o.created_at||new Date(),legacy_data:JSON.parse(JSON.stringify(o)),items:{create:{product_id:linked,product_name:o.product_snapshot||products.find(p=>p.id===o.product_id)?.name||'Алдыңғы тапсырыс',unit_price:unit,quantity:qty,warranty_months:12}}}})}
  return {source:exists.products?'public.products (live legacy database)':'catalog.json (archive)',products:products.length,orders:legacyOrders.length};
 },{timeout:120000});
 console.log(result?`Stage 2 import: ${JSON.stringify(result)}; initial stock = 10 (demo assumption).`:'Stage 2 already imported; current data preserved.');
 console.log('Demo roles ready. Existing passwords were not overwritten.');
}catch(e){console.error(e);process.exitCode=1}finally{await close()}
