CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  category VARCHAR(80) NOT NULL,
  price NUMERIC(10,2) NOT NULL CHECK (price >= 0),
  compare_at_price NUMERIC(10,2),
  image_url TEXT NOT NULL,
  badge VARCHAR(40),
  rating NUMERIC(2,1) NOT NULL DEFAULT 4.8,
  stock INTEGER NOT NULL DEFAULT 0,
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
  id BIGSERIAL PRIMARY KEY,
  customer_name VARCHAR(120) NOT NULL,
  customer_email VARCHAR(180) NOT NULL,
  total NUMERIC(10,2) NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'confirmed',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS order_items (
  id BIGSERIAL PRIMARY KEY,
  order_id BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL REFERENCES products(id),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(10,2) NOT NULL
);

INSERT INTO products (name, description, category, price, compare_at_price, image_url, badge, rating, stock, featured)
SELECT * FROM (VALUES
('Studio Wireless Headphones', 'Immersive sound, soft memory-foam cushions and all-day comfort.', 'Audio', 129.00, 159.00, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e', 'BESTSELLER', 4.9, 24, TRUE),
('Everyday Carry Backpack', 'A clean, weather-resistant backpack designed for work and weekends.', 'Accessories', 89.00, 109.00, 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62', 'NEW', 4.8, 18, TRUE),
('Minimal Ceramic Watch', 'A refined everyday timepiece with a lightweight ceramic finish.', 'Accessories', 145.00, NULL, 'https://images.unsplash.com/photo-1523275335684-37898b6baf30', NULL, 4.7, 12, TRUE),
('Performance Running Shoes', 'Responsive cushioning and breathable mesh for daily movement.', 'Footwear', 112.00, 139.00, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff', 'POPULAR', 4.9, 31, TRUE),
('Desk Essentials Lamp', 'Warm, adjustable lighting for a focused and comfortable workspace.', 'Home', 76.00, NULL, 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c', NULL, 4.6, 15, FALSE),
('Everyday Camera', 'A compact creative companion for capturing the moments that matter.', 'Tech', 399.00, 449.00, 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32', 'LIMITED', 4.8, 7, TRUE),
('Classic Leather Wallet', 'A slim profile with thoughtful organization and a timeless finish.', 'Accessories', 49.00, NULL, 'https://images.unsplash.com/photo-1627123424574-724758594e93', NULL, 4.7, 42, FALSE),
('Essential Water Bottle', 'Double-wall insulation keeps your drink ready throughout the day.', 'Home', 32.00, 39.00, 'https://images.unsplash.com/photo-1602143407151-7111542de6e8', NULL, 4.8, 60, FALSE)
) AS seed(name, description, category, price, compare_at_price, image_url, badge, rating, stock, featured)
WHERE NOT EXISTS (SELECT 1 FROM products);
