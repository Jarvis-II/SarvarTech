-- pgAdmin: sarvartech -> Tools / Инструменты -> Query Tool.
-- Select one query at a time and press F5. All active queries below are read-only.
SELECT table_name FROM information_schema.tables WHERE table_schema='stage2' ORDER BY table_name;
SELECT id, email, name, role FROM stage2.users ORDER BY id; -- do not show password_hash
SELECT p.id, p.name, c.name AS category, p.price, p.stock, p.active FROM stage2.products p JOIN stage2.categories c ON c.id=p.category_id ORDER BY p.id;
SELECT p.name, s.key, s.value FROM stage2.specifications s JOIN stage2.products p ON p.id=s.product_id ORDER BY p.name,s.key;
SELECT p.name, MAX(s.value) FILTER(WHERE s.key='ram') AS ram, MAX(s.value) FILTER(WHERE s.key='processor') AS processor, p.price FROM stage2.products p LEFT JOIN stage2.specifications s ON s.product_id=p.id GROUP BY p.id,p.name,p.price ORDER BY p.name;
SELECT id,status,total,expires_at,paid_at,paid_hold_until,delivered_at FROM stage2.orders ORDER BY id DESC;
SELECT o.id,o.status,i.product_name,i.quantity,i.unit_price,o.total FROM stage2.orders o JOIN stage2.order_items i ON i.order_id=o.id ORDER BY o.id DESC;
SELECT w.serial_number,i.product_name,i.order_id,w.issued_at,w.expires_at FROM stage2.warranties w JOIN stage2.order_items i ON i.id=w.order_item_id ORDER BY w.id DESC;
SELECT id, name, price FROM stage2.products ORDER BY price DESC LIMIT 1;
SELECT id, name, stock FROM stage2.products WHERE stock=0;
-- Existing Lab6 tables remain in public. Run only if present:
-- SELECT id,name,price FROM public.products ORDER BY id;
-- Demo update (select a real ID first and replace 123; do not run blindly):
-- UPDATE stage2.products SET price=329900 WHERE id=123 RETURNING id,name,price;
-- Do not update stock/order status manually: use the app so transactions and warranties stay consistent.
