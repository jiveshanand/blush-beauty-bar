-- ============================================================
-- Blush Beauty Bar — PostgreSQL Schema
-- BCA Final Year Project by Manvi & Vipan Yadav
-- ============================================================

-- Users table: stores both regular users and admins
CREATE TABLE IF NOT EXISTS users (
  id         SERIAL PRIMARY KEY,
  name       VARCHAR(100)  NOT NULL,
  email      VARCHAR(150)  UNIQUE NOT NULL,
  password   TEXT          NOT NULL,       -- bcrypt hashed
  role       VARCHAR(10)   DEFAULT 'user', -- 'user' or 'admin'
  address    TEXT,
  created_at TIMESTAMP     DEFAULT NOW()
);

-- Categories: Skincare, Makeup, Haircare
CREATE TABLE IF NOT EXISTS categories (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  description TEXT
);

-- Products: the core catalog
CREATE TABLE IF NOT EXISTS products (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(200)   NOT NULL,
  category_id INT            REFERENCES categories(id) ON DELETE SET NULL,
  price       NUMERIC(10,2)  NOT NULL,
  stock       INT            DEFAULT 0,
  description TEXT,
  ingredients TEXT,
  image_url   TEXT,           -- filename of admin-uploaded image, or null for default
  created_at  TIMESTAMP      DEFAULT NOW()
);

-- Cart: persistent shopping cart (one row per product per user)
CREATE TABLE IF NOT EXISTS cart (
  id         SERIAL PRIMARY KEY,
  user_id    INT REFERENCES users(id)    ON DELETE CASCADE,
  product_id INT REFERENCES products(id) ON DELETE CASCADE,
  quantity   INT DEFAULT 1,
  -- Prevent duplicate entries for the same product per user
  UNIQUE(user_id, product_id)
);

-- Wishlist: saved products per user
CREATE TABLE IF NOT EXISTS wishlist (
  id         SERIAL PRIMARY KEY,
  user_id    INT REFERENCES users(id)    ON DELETE CASCADE,
  product_id INT REFERENCES products(id) ON DELETE CASCADE,
  -- Prevent duplicates
  UNIQUE(user_id, product_id)
);

-- Orders: one row per order placed
CREATE TABLE IF NOT EXISTS orders (
  id               SERIAL PRIMARY KEY,
  user_id          INT REFERENCES users(id) ON DELETE SET NULL,
  total            NUMERIC(10,2),
  status           VARCHAR(50) DEFAULT 'processing', -- processing → shipped → delivered
  shipping_address TEXT,
  coupon_code      VARCHAR(50),                      -- applied coupon (if any)
  discount_amount  NUMERIC(10,2) DEFAULT 0,
  created_at       TIMESTAMP   DEFAULT NOW()
);

-- Order items: individual products within an order
CREATE TABLE IF NOT EXISTS order_items (
  id         SERIAL PRIMARY KEY,
  order_id   INT REFERENCES orders(id)   ON DELETE CASCADE,
  product_id INT REFERENCES products(id) ON DELETE SET NULL,
  quantity   INT,
  price      NUMERIC(10,2) -- price at time of purchase (snapshot)
);

-- Reviews: user ratings and comments for products
CREATE TABLE IF NOT EXISTS reviews (
  id         SERIAL PRIMARY KEY,
  user_id    INT REFERENCES users(id)    ON DELETE CASCADE,
  product_id INT REFERENCES products(id) ON DELETE CASCADE,
  rating     INT CHECK (rating BETWEEN 1 AND 5),
  comment    TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  -- One review per user per product
  UNIQUE(user_id, product_id)
);

-- Coupons: discount codes for checkout
CREATE TABLE IF NOT EXISTS coupons (
  id               SERIAL PRIMARY KEY,
  code             VARCHAR(50) UNIQUE NOT NULL,
  discount_percent INT CHECK (discount_percent BETWEEN 1 AND 100),
  expiry_date      DATE
);

-- ============================================================
-- Seed Data
-- ============================================================

-- Default categories
INSERT INTO categories (name, description) VALUES
  ('Skincare',  'Moisturizers, serums, cleansers, sunscreens and more'),
  ('Makeup',    'Lipsticks, foundations, eye makeup, blush and more'),
  ('Haircare',  'Shampoos, conditioners, hair masks and treatments')
ON CONFLICT DO NOTHING;

-- Default admin account (password: password — bcrypt hash rounds=10)
-- The hash below is for the string "password"
-- To regenerate: node -e "const b=require('bcryptjs');console.log(b.hashSync('password',10))"
INSERT INTO users (name, email, password, role) VALUES
  ('Admin', 'admin@blushbeautybar.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin')
ON CONFLICT (email) DO NOTHING;

-- Sample products for each category
INSERT INTO products (name, category_id, price, stock, description, ingredients) VALUES
  -- Skincare (category_id = 1)
  ('Hydrating Rose Moisturizer', 1, 899.00, 50,
   'A lightweight daily moisturizer infused with rose water and hyaluronic acid for all-day hydration.',
   'Aqua, Rose Water, Hyaluronic Acid, Glycerin, Niacinamide, Vitamin E'),
  ('Vitamin C Glow Serum', 1, 1299.00, 30,
   'Brightening serum with 10% Vitamin C to even skin tone and reduce dark spots.',
   'Ascorbic Acid 10%, Ferulic Acid, Vitamin E, Rose Hip Oil, Aqua'),
  ('Gentle Foam Cleanser', 1, 499.00, 80,
   'A soap-free foaming cleanser that removes impurities without stripping skin.',
   'Cocamidopropyl Betaine, Aloe Vera, Green Tea Extract, Aqua'),
  ('SPF 50 Sunscreen', 1, 699.00, 60,
   'Broad-spectrum SPF 50 sunscreen with a matte finish — no white cast.',
   'Zinc Oxide, Titanium Dioxide, Niacinamide, Aqua, Silicone'),

  -- Makeup (category_id = 2)
  ('Velvet Matte Lipstick', 2, 449.00, 100,
   'Long-lasting matte lipstick in 12 gorgeous shades. Up to 8 hours wear.',
   'Isododecane, Dimethicone, Pigments, Vitamin E, Beeswax'),
  ('Full Coverage Foundation', 2, 999.00, 45,
   '24-hour full coverage foundation with SPF 20. Available in 30 shades.',
   'Aqua, Dimethicone, Niacinamide, SPF 20, Titanium Dioxide'),
  ('Volumizing Mascara', 2, 599.00, 70,
   'Buildable volumizing mascara that lifts and curls for dramatic lashes.',
   'Aqua, Beeswax, Carnauba Wax, Panthenol, Vitamin B5'),
  ('Blush & Contour Palette', 2, 1199.00, 35,
   '8-shade blush and contour palette for a sculpted, glowy look.',
   'Talc, Mica, Silica, Magnesium Stearate, Pigments'),

  -- Haircare (category_id = 3)
  ('Argan Oil Shampoo', 3, 549.00, 90,
   'Sulfate-free shampoo with argan oil to nourish and add shine to dull hair.',
   'Aqua, Sodium Lauroyl Sarcosinate, Argan Oil, Keratin, Panthenol'),
  ('Deep Repair Conditioner', 3, 599.00, 75,
   'Intensive conditioner with shea butter and keratin for damaged, frizzy hair.',
   'Aqua, Cetyl Alcohol, Shea Butter, Keratin, Dimethicone'),
  ('Overnight Hair Mask', 3, 799.00, 40,
   'Rich overnight treatment that repairs split ends and restores moisture.',
   'Coconut Oil, Castor Oil, Argan Oil, Keratin, Vitamin E'),
  ('Scalp Nourishing Hair Oil', 3, 449.00, 55,
   'Lightweight hair oil blend that promotes scalp health and reduces hair fall.',
   'Bhringraj Oil, Amla Oil, Brahmi Oil, Coconut Oil, Vitamin E')
ON CONFLICT DO NOTHING;

-- Sample coupon codes
INSERT INTO coupons (code, discount_percent, expiry_date) VALUES
  ('BLUSH10',  10, '2026-12-31'),
  ('WELCOME20', 20, '2026-06-30'),
  ('BEAUTY15',  15, '2026-09-30')
ON CONFLICT (code) DO NOTHING;
