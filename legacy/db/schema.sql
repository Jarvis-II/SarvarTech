-- SARVAR TECH Lab 6. Safe initialization; never drops existing orders.
CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL CHECK (btrim(name) <> ''),
  category TEXT,
  price INTEGER NOT NULL CHECK (price >= 0),
  unit TEXT NOT NULL DEFAULT 'шт',
  image TEXT NOT NULL DEFAULT 'assets/images/mark.svg',
  color TEXT NOT NULL DEFAULT '—',
  specs JSONB NOT NULL DEFAULT '{}'::jsonb,
  description JSONB NOT NULL DEFAULT '{}'::jsonb,
  featured BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
  name TEXT NOT NULL CHECK (btrim(name) <> ''),
  email TEXT NOT NULL CHECK (btrim(email) <> ''),
  phone TEXT,
  kind TEXT NOT NULL DEFAULT 'bulk' CHECK (kind IN ('bulk','retail')),
  quantity INTEGER NOT NULL CHECK (quantity >= 1 AND (kind <> 'bulk' OR quantity >= 10)),
  delivery_date DATE,
  comment TEXT,
  city TEXT,
  address TEXT,
  checkout_ref TEXT,
  product_snapshot TEXT,
  unit_price INTEGER CHECK (unit_price >= 0),
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','processing','done','cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS orders_status_idx ON orders(status);
CREATE INDEX IF NOT EXISTS orders_product_idx ON orders(product_id);
CREATE INDEX IF NOT EXISTS orders_checkout_idx ON orders(checkout_ref);
-- Marker prevents a repeated db:init from restoring deliberately deleted products.
CREATE TABLE IF NOT EXISTS app_seed (key TEXT PRIMARY KEY);
