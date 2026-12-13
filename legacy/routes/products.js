import { Router } from 'express';
import { pool } from '../db/pool.js';
const router = Router();
const notFound = res => res.status(404).json({error:'Тауар табылмады / Товар не найден'});
function validateProduct(b) {
  if (typeof b.name !== 'string' || !b.name.trim()) return 'name — обязательное поле';
  if ((typeof b.price !== 'number' && typeof b.price !== 'string') || String(b.price).trim()==='' || !Number.isInteger(Number(b.price)) || Number(b.price)<0 || Number(b.price)>2147483647) return 'price — неотрицательное целое число';
  for (const key of ['category','unit','image','color']) if (b[key]!=null && typeof b[key]!=='string') return `${key}: ожидается строка`;
  for (const key of ['specs','description']) if (b[key]!=null && (typeof b[key]!=='object'||Array.isArray(b[key])||Object.values(b[key]).some(v=>typeof v!=='string'))) return `${key}: ожидается объект строк`;
  if (b.featured!=null && typeof b.featured!=='boolean') return 'featured: ожидается boolean';
  return null;
}
function values(b) { return [b.name.trim(),b.category??null,Number(b.price),b.unit||'шт',b.image||'assets/images/mark.svg',b.color||'—',b.specs??{},b.description??{},b.featured??false]; }
router.get('/', async (req,res)=>{
  const {search='',sort='',category='',maxPrice,limit='20',offset='0'}=req.query;
  if ([search,sort,category,limit,offset].some(x=>typeof x!=='string') || !/^\d+$/.test(limit) || !/^\d+$/.test(offset) || Number(limit)<1 || !Number.isSafeInteger(Number(offset)) || Number(offset)>2147483647) return res.status(400).json({error:'Invalid limit, offset, or search'});
  const cap=Math.min(100,Number(limit));
  const allowed={price:'price',name:'name'};
  const key=sort.replace(/^-/,'');
  const column=Object.hasOwn(allowed,key)?allowed[key]:'id';
  const direction=column!=='id'&&sort.startsWith('-')?'DESC':'ASC';
  const params=[`%${search}%`,cap,Number(offset)];
  let where='name ILIKE $1';
  if(category){params.push(category);where+=` AND category = $${params.length}`;}
  if(maxPrice!==undefined){if(typeof maxPrice!=='string'||!/^\d+$/.test(maxPrice)||Number(maxPrice)>2147483647)return res.status(400).json({error:'Invalid maxPrice'});params.push(Number(maxPrice));where+=` AND price <= $${params.length}`;}
  // Only whitelisted identifier and fixed direction become SQL text. User values are parameters.
  const {rows}=await pool.query(`SELECT * FROM products WHERE ${where} ORDER BY ${column} ${direction}, id ASC LIMIT $2 OFFSET $3`,params);
  res.json(rows);
});
router.get('/:id',async(req,res)=>{const {rows}=await pool.query('SELECT * FROM products WHERE id=$1',[req.params.id]);return rows.length?res.json(rows[0]):notFound(res);});
router.post('/',async(req,res)=>{const b=req.body||{},error=validateProduct(b);if(error)return res.status(400).json({error});const {rows}=await pool.query(`INSERT INTO products(name,category,price,unit,image,color,specs,description,featured) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,values(b));res.status(201).json(rows[0]);});
router.put('/:id',async(req,res)=>{const b=req.body||{},error=validateProduct(b);if(error)return res.status(400).json({error});const {rows}=await pool.query(`UPDATE products SET name=$1,category=$2,price=$3,unit=$4,image=$5,color=$6,specs=$7,description=$8,featured=$9 WHERE id=$10 RETURNING *`,[...values(b),req.params.id]);return rows.length?res.json(rows[0]):notFound(res);});
router.delete('/:id',async(req,res)=>{const {rowCount}=await pool.query('DELETE FROM products WHERE id=$1',[req.params.id]);return rowCount?res.status(204).end():notFound(res);});
export default router;
