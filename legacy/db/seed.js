import 'dotenv/config';
import { readFileSync } from 'node:fs';
import { pool } from './pool.js';
const client = await pool.connect();
try {
  await client.query('BEGIN');
  await client.query(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));
  const marker = await client.query("INSERT INTO app_seed(key) VALUES ('catalog-v1') ON CONFLICT DO NOTHING RETURNING key");
  if (marker.rowCount) {
    const {products} = JSON.parse(readFileSync(new URL('../db.json', import.meta.url), 'utf8'));
    for (const p of products) {
      await client.query(`INSERT INTO products(id,name,category,price,unit,image,color,specs,description,featured)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) ON CONFLICT (id) DO NOTHING`,
        [p.id,p.name,p.category,p.price,'шт',p.image,p.color,p.specs,p.description,p.featured]);
    }
    await client.query("SELECT setval(pg_get_serial_sequence('products','id'), GREATEST(COALESCE((SELECT MAX(id) FROM products),1),1))");
    console.log(`Imported ${products.length} source products / Товары перенесены.`);
  } else console.log('Already initialized. Existing products and orders preserved.');
  await client.query('COMMIT');
} catch (e) { await client.query('ROLLBACK'); console.error(e.message); process.exitCode=1; }
finally { client.release(); await pool.end(); }
