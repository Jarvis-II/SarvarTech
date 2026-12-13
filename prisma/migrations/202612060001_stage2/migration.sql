-- Stage 2 only: no writes to the previous public schema.
CREATE SCHEMA IF NOT EXISTS "stage2";
CREATE TABLE stage2.users (id SERIAL PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL, password_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'BUYER' CHECK(role IN ('BUYER','CONTENT','WAREHOUSE')), created_at TIMESTAMPTZ(3) NOT NULL DEFAULT now());
CREATE TABLE stage2.sessions (token_hash TEXT PRIMARY KEY, user_id INT NOT NULL REFERENCES stage2.users(id) ON DELETE CASCADE ON UPDATE CASCADE, expires_at TIMESTAMPTZ(3) NOT NULL);
CREATE INDEX sessions_user_id_idx ON stage2.sessions(user_id);
CREATE TABLE stage2.categories (id SERIAL PRIMARY KEY, slug TEXT NOT NULL UNIQUE, name TEXT NOT NULL);
CREATE TABLE stage2.products (id SERIAL PRIMARY KEY, legacy_id INT UNIQUE, name TEXT NOT NULL CHECK(btrim(name) <> ''), category_id INT NOT NULL REFERENCES stage2.categories(id) ON DELETE RESTRICT ON UPDATE CASCADE, price INT NOT NULL CHECK(price>=0), stock INT NOT NULL DEFAULT 0 CHECK(stock>=0), image TEXT NOT NULL, color TEXT NOT NULL DEFAULT '—', description JSONB NOT NULL DEFAULT '{}', featured BOOLEAN NOT NULL DEFAULT false, active BOOLEAN NOT NULL DEFAULT true, warranty_months INT NOT NULL DEFAULT 12 CHECK(warranty_months BETWEEN 1 AND 60), created_at TIMESTAMPTZ(3) NOT NULL DEFAULT now());
CREATE INDEX products_category_id_idx ON stage2.products(category_id);
CREATE TABLE stage2.specifications (id SERIAL PRIMARY KEY, product_id INT NOT NULL REFERENCES stage2.products(id) ON DELETE CASCADE ON UPDATE CASCADE, key TEXT NOT NULL, value TEXT NOT NULL, UNIQUE(product_id,key));
CREATE TABLE stage2.orders (id SERIAL PRIMARY KEY, legacy_id INT UNIQUE, user_id INT REFERENCES stage2.users(id) ON DELETE SET NULL ON UPDATE CASCADE, customer_name TEXT NOT NULL, email TEXT NOT NULL, phone TEXT, address TEXT, status TEXT NOT NULL DEFAULT 'RESERVED' CHECK(status IN ('RESERVED','PAID','SHIPPED','DELIVERED','EXPIRED','CANCELLED','LEGACY')), total INT NOT NULL CHECK(total>=0), expires_at TIMESTAMPTZ(3), payment_ref TEXT UNIQUE, paid_at TIMESTAMPTZ(3), paid_hold_until TIMESTAMPTZ(3), delivered_at TIMESTAMPTZ(3), created_at TIMESTAMPTZ(3) NOT NULL DEFAULT now(), legacy_data JSONB);
CREATE INDEX orders_status_expires_at_idx ON stage2.orders(status,expires_at);
CREATE INDEX orders_user_id_idx ON stage2.orders(user_id);
CREATE TABLE stage2.order_items (id SERIAL PRIMARY KEY, order_id INT NOT NULL REFERENCES stage2.orders(id) ON DELETE CASCADE ON UPDATE CASCADE, product_id INT REFERENCES stage2.products(id) ON DELETE SET NULL ON UPDATE CASCADE, product_name TEXT NOT NULL, unit_price INT NOT NULL CHECK(unit_price>=0), quantity INT NOT NULL CHECK(quantity>0), warranty_months INT NOT NULL DEFAULT 12 CHECK(warranty_months BETWEEN 1 AND 60));
CREATE INDEX order_items_order_id_idx ON stage2.order_items(order_id);
CREATE INDEX order_items_product_id_idx ON stage2.order_items(product_id);
CREATE TABLE stage2.warranties (id SERIAL PRIMARY KEY, order_item_id INT NOT NULL REFERENCES stage2.order_items(id) ON DELETE RESTRICT ON UPDATE CASCADE, serial_number TEXT NOT NULL UNIQUE, issued_at TIMESTAMPTZ(3) NOT NULL, expires_at TIMESTAMPTZ(3) NOT NULL CHECK(expires_at>issued_at));
CREATE INDEX warranties_order_item_id_idx ON stage2.warranties(order_item_id);
CREATE TABLE stage2.app_meta (key TEXT PRIMARY KEY);
