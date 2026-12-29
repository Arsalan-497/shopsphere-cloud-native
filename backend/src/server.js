const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
const port = process.env.PORT || 5000;
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', service: 'shopsphere-api', database: 'connected', timestamp: new Date().toISOString() });
  } catch (error) {
    console.error('Health check failed:', error.message);
    res.status(503).json({ status: 'degraded', service: 'shopsphere-api', database: 'unavailable' });
  }
});

app.get('/api/products', async (req, res) => {
  try {
    const { category, search, featured } = req.query;
    const values = [];
    const conditions = [];
    if (category && category !== 'All') {
      values.push(category);
      conditions.push(`category = $${values.length}`);
    }
    if (search) {
      values.push(`%${search}%`);
      conditions.push(`(name ILIKE $${values.length} OR description ILIKE $${values.length})`);
    }
    if (featured === 'true') conditions.push('featured = TRUE');
    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const result = await pool.query(`SELECT id, name, description, category, price, compare_at_price, image_url, badge, rating, stock, featured FROM products ${where} ORDER BY featured DESC, id`, values);
    res.json({ count: result.rowCount, products: result.rows });
  } catch (error) {
    console.error('Products query failed:', error.message);
    res.status(500).json({ error: 'Unable to load products' });
  }
});

app.get('/api/categories', async (_req, res) => {
  try {
    const result = await pool.query('SELECT DISTINCT category FROM products ORDER BY category');
    res.json(result.rows.map(row => row.category));
  } catch (error) {
    res.status(500).json({ error: 'Unable to load categories' });
  }
});

app.get('/api/metrics/summary', async (_req, res) => {
  try {
    const [products, orders, revenue] = await Promise.all([
      pool.query('SELECT COUNT(*)::int AS count FROM products'),
      pool.query('SELECT COUNT(*)::int AS count FROM orders'),
      pool.query("SELECT COALESCE(SUM(total), 0)::numeric(12,2) AS total FROM orders WHERE status <> 'cancelled'")
    ]);
    res.json({ products: products.rows[0].count, orders: orders.rows[0].count, revenue: revenue.rows[0].total });
  } catch (error) {
    res.status(500).json({ error: 'Unable to load metrics' });
  }
});

app.post('/api/orders', async (req, res) => {
  const { customerName, email, items } = req.body || {};
  if (!customerName || !email || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Name, email and at least one cart item are required' });
  }
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    let total = 0;
    const verified = [];
    for (const item of items) {
      const quantity = Number(item.quantity);
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 50) throw new Error('Invalid item quantity');
      const result = await client.query('SELECT id, price, stock FROM products WHERE id = $1 FOR UPDATE', [item.productId]);
      if (!result.rowCount || result.rows[0].stock < quantity) throw new Error('A product is unavailable or has insufficient stock');
      const product = result.rows[0];
      total += Number(product.price) * quantity;
      verified.push({ id: product.id, quantity, price: product.price });
    }
    const order = await client.query(
      'INSERT INTO orders (customer_name, customer_email, total) VALUES ($1, $2, $3) RETURNING id, total, status, created_at',
      [String(customerName).slice(0, 120), String(email).slice(0, 180), total.toFixed(2)]
    );
    for (const item of verified) {
      await client.query('INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES ($1, $2, $3, $4)', [order.rows[0].id, item.id, item.quantity, item.price]);
      await client.query('UPDATE products SET stock = stock - $1 WHERE id = $2', [item.quantity, item.id]);
    }
    await client.query('COMMIT');
    res.status(201).json({ message: 'Demo order placed successfully', order: order.rows[0] });
  } catch (error) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: error.message || 'Unable to place order' });
  } finally {
    client.release();
  }
});

app.use((_req, res) => res.status(404).json({ error: 'Route not found' }));
app.listen(port, () => console.log(`ShopSphere API listening on ${port}`));
