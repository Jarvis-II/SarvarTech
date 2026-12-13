import { Router } from 'express';
import { pool } from '../db/pool.js';
const router=Router();
const statuses=['new','processing','done','cancelled'];
const text=v=>typeof v==='string'&&v.trim();
function validate(b,min){
  if(!text(b.name)||!text(b.email)||!b.email.includes('@'))return 'name и email обязательны';
  if(!['number','string'].includes(typeof b.quantity)||!Number.isInteger(Number(b.quantity))||Number(b.quantity)<min||Number(b.quantity)>10000)return min===10?'Минимум 10 шт. / Ең аз мөлшері — 10 дана':'Количество от 1 до 10000 шт.';
  for(const k of ['phone','date','comment','city','address']) if(b[k]!=null&&typeof b[k]!=='string') return `${k}: ожидается строка`;
  return null;
}
router.get('/',async(req,res)=>{
  const status=req.query.status;
  if(status!==undefined&&!statuses.includes(status))return res.status(400).json({error:'Invalid status'});
  const {rows}=await pool.query(`SELECT o.*, p.name AS product_name FROM orders o LEFT JOIN products p ON p.id=o.product_id ${status===undefined?'':'WHERE o.status=$1'} ORDER BY o.created_at DESC,o.id DESC`,status===undefined?[]:[status]);res.json(rows);
});
// Required lab route: bulk inquiry, at least 10 devices.
router.post('/',async(req,res)=>{
  const b=req.body||{},error=validate(b,10);if(error)return res.status(400).json({error});
  const {rows}=await pool.query(`INSERT INTO orders(product_id,name,email,phone,quantity,delivery_date,comment,product_snapshot,unit_price)
  VALUES ($1,$2,$3,$4,$5,$6,$7,(SELECT name FROM products WHERE id=$1),(SELECT price FROM products WHERE id=$1)) RETURNING *`,[b.product_id||null,b.name.trim(),b.email.trim(),b.phone||null,Number(b.quantity),b.date||null,b.comment||null]);res.status(201).json(rows[0]);
});
// Existing retail cart: atomic multi-product checkout, quantity from 1; unique local checkout reference.
router.post('/checkout',async(req,res)=>{
  const b=req.body||{},c=b.customer||{},items=b.items;
  if(!text(b.reference)||b.reference.length>100||!Array.isArray(items)||!items.length||items.length>100||items.some(i=>!i||!Number.isInteger(i.id)||i.id<1||!Number.isInteger(i.qty)||i.qty<1||i.qty>10)||new Set(items.map(i=>i.id)).size!==items.length)return res.status(400).json({error:'Invalid cart'});
  const error=validate({...c,quantity:1},1);if(error)return res.status(400).json({error});
  const client=await pool.connect();
  try{
    await client.query('BEGIN');
    await client.query('SELECT pg_advisory_xact_lock(hashtext($1))',[b.reference]);
    let {rows}=await client.query('SELECT * FROM orders WHERE checkout_ref=$1 ORDER BY id',[b.reference]);
    const existing=rows.length>0;
    if(existing && (rows[0].email!==c.email.trim()||rows.length!==items.length||items.some(i=>!rows.some(r=>r.product_id===i.id&&r.quantity===i.qty)))) {await client.query('ROLLBACK');return res.status(409).json({error:'Checkout reference conflict'});}
    if(!existing){
      for(const i of items){
        const result=await client.query(`INSERT INTO orders(product_id,name,email,phone,kind,quantity,delivery_date,comment,city,address,checkout_ref,product_snapshot,unit_price)
          SELECT id,$2,$3,$4,'retail',$5,$6,$7,$8,$9,$10,name,price FROM products WHERE id=$1 RETURNING *`,[i.id,c.name.trim(),c.email.trim(),c.phone||null,i.qty,c.date||null,c.comment||null,c.city||null,c.address||null,b.reference]);
        if(!result.rowCount){await client.query('ROLLBACK');return res.status(404).json({error:'Товар не найден. Обновите корзину.'});}rows.push(result.rows[0]);
      }
    }
    await client.query('COMMIT');
    const subtotal=rows.reduce((sum,r)=>sum+r.quantity*r.unit_price,0),shipping=subtotal>0&&subtotal<150000?2500:0;
    res.status(existing?200:201).json({reference:b.reference,orders:rows,subtotal,shipping,total:subtotal+shipping});
  }catch(e){await client.query('ROLLBACK');throw e;}finally{client.release();}
});
router.patch('/:id',async(req,res)=>{const {status}=req.body||{};if(typeof status!=='string'||!status)return res.status(400).json({error:'status — обязательное поле'});const {rows}=await pool.query('UPDATE orders SET status=$1 WHERE id=$2 RETURNING *',[status,req.params.id]);return rows.length?res.json(rows[0]):res.status(404).json({error:'Өтінім табылмады / Заказ не найден'});});
export default router;
