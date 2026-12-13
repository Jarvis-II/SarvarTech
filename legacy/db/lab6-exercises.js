import 'dotenv/config';
import {pool} from './pool.js';
const c=await pool.connect();
async function show(label,sql,params=[]){const r=await c.query(sql,params);console.log('\n'+label);console.table(r.rows);}
async function reject(label,sql,params=[]){await c.query('SAVEPOINT example');try{await c.query(sql,params);console.log(label,'UNEXPECTED SUCCESS');process.exitCode=1;}catch(e){console.log(label,e.code,e.message);}finally{await c.query('ROLLBACK TO SAVEPOINT example');await c.query('RELEASE SAVEPOINT example');}}
try{
 await c.query('BEGIN');
 await show('All products','SELECT id,name,price FROM products ORDER BY id');
 await show('Most expensive','SELECT name,price FROM products ORDER BY price DESC LIMIT 1');
 await show('Filter / sort','SELECT name,price FROM products WHERE price < $1 ORDER BY price DESC',[150000]);
 await show('Categories','SELECT category,COUNT(*) AS cnt,ROUND(AVG(price)) AS avg_price FROM products GROUP BY category');
 await reject('Negative price / CHECK',"INSERT INTO products(name,price) VALUES ('Invalid',-5)");
 await reject('Missing name / NOT NULL','INSERT INTO products(price) VALUES (100)');
 await reject('Missing product / FOREIGN KEY',"INSERT INTO orders(product_id,name,email,quantity) VALUES (-1,'Lab6','lab6@example.test',20)");
 await reject('Bulk quantity / CHECK',"INSERT INTO orders(name,email,quantity) VALUES ('Lab6','lab6@example.test',5)");
 const {rows:[p]}=await c.query("INSERT INTO products(name,price) VALUES ('Lab6 exercise',100) RETURNING id");
 await show('UPDATE','UPDATE products SET price=150 WHERE id=$1 RETURNING id,name,price',[p.id]);
 const {rows:[o]}=await c.query("INSERT INTO orders(product_id,name,email,quantity) VALUES ($1,'Lab6','lab6@example.test',20) RETURNING id",[p.id]);
 await c.query('DELETE FROM products WHERE id=$1',[p.id]);
 await show('LEFT JOIN after deletion','SELECT o.id,o.product_id,p.name AS product_name FROM orders o LEFT JOIN products p ON p.id=o.product_id WHERE o.id=$1',[o.id]);
 // Isolated read-only exercise with fixed local strings; never used in Express.
 const example="zzz' OR 1=1 --";
 await show('Unsafe demonstration (fixed string, local only)',`SELECT id,name FROM products WHERE name ILIKE '%${example}%' ORDER BY id`);
 await reject('Unsafe apostrophe / syntax error',"SELECT id FROM products WHERE name ILIKE '%'%'");
 await show('Safe demonstration','SELECT id,name FROM products WHERE name ILIKE $1',[`%${example}%`]);
 await show('Safe apostrophe','SELECT id,name FROM products WHERE name ILIKE $1',["%'%"]);
 await c.query('ROLLBACK');console.log('Finished; changes rolled back.');
}catch(e){await c.query('ROLLBACK');console.error(e);process.exitCode=1;}finally{c.release();await pool.end();}
