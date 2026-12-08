import express from 'express';
import { getDb } from '../db.js';
import { authenticate } from '../authMiddleware.js';

const router = express.Router();

// Helper to format product data with computed profit and stock status
function formatProduct(p) {
  const price = Number(p.price) || 0;
  const cost = Number(p.cost) || 0;
  const stock = Number(p.stock) || 0;
  const threshold = Number(p.threshold) || 5;

  const estimatedProfitPerUnit = Math.round((price - cost) * 100) / 100;
  const marginPercentage = price > 0 ? Math.round(((price - cost) / price) * 1000) / 10 : 0;

  let status = 'Healthy Stock';
  let statusCode = 'healthy';
  if (stock === 0) {
    status = 'Out of Stock';
    statusCode = 'out_of_stock';
  } else if (stock <= threshold) {
    status = 'Low Stock';
    statusCode = 'low_stock';
  }

  return {
    ...p,
    price,
    cost,
    stock,
    threshold,
    estimatedProfitPerUnit,
    marginPercentage,
    status,
    statusCode,
  };
}

// GET all products for the active business
router.get('/', authenticate, (req, res) => {
  try {
    const db = getDb();
    const rows = db.prepare(`
      SELECT * FROM products 
      WHERE business_id = ? 
      ORDER BY name ASC
    `).all(req.business.id);

    const products = rows.map(formatProduct);
    return res.json({ products });
  } catch (err) {
    console.error('Fetch products error:', err);
    return res.status(500).json({ error: 'Failed to fetch products.' });
  }
});

// GET single product
router.get('/:id', authenticate, (req, res) => {
  try {
    const db = getDb();
    const row = db.prepare(`
      SELECT * FROM products 
      WHERE id = ? AND business_id = ?
    `).get(req.params.id, req.business.id);

    if (!row) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    return res.json({ product: formatProduct(row) });
  } catch (err) {
    console.error('Fetch product error:', err);
    return res.status(500).json({ error: 'Failed to fetch product.' });
  }
});

// POST create product
router.post('/', authenticate, (req, res) => {
  try {
    const { name, category, price, cost, stock, threshold } = req.body;

    if (!name || name.trim() === '') {
      return res.status(400).json({ error: 'Product name is required.' });
    }

    const numPrice = Number(price);
    if (isNaN(numPrice) || numPrice < 0) {
      return res.status(400).json({ error: 'Selling price must be a valid positive number.' });
    }

    const numCost = Number(cost) || 0;
    const numStock = Number(stock) || 0;
    const numThreshold = threshold !== undefined ? Number(threshold) : (req.business.default_threshold || 5);
    const cat = category && category.trim() !== '' ? category.trim() : 'General';

    const db = getDb();
    const stmt = db.prepare(`
      INSERT INTO products (business_id, name, category, price, cost, stock, threshold)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      req.business.id,
      name.trim(),
      cat,
      numPrice,
      numCost,
      numStock,
      numThreshold
    );

    const inserted = db.prepare(`SELECT * FROM products WHERE id = ?`).get(result.lastInsertRowid);
    return res.status(201).json({
      product: formatProduct(inserted),
      message: 'Product created successfully.'
    });
  } catch (err) {
    console.error('Create product error:', err);
    return res.status(500).json({ error: 'Failed to create product.' });
  }
});

// PUT update product
router.put('/:id', authenticate, (req, res) => {
  try {
    const { name, category, price, cost, stock, threshold } = req.body;
    const db = getDb();

    const existing = db.prepare(`
      SELECT * FROM products WHERE id = ? AND business_id = ?
    `).get(req.params.id, req.business.id);

    if (!existing) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    const updatedName = name !== undefined ? name.trim() : existing.name;
    const updatedCategory = category !== undefined ? category.trim() : existing.category;
    const updatedPrice = price !== undefined ? Number(price) : existing.price;
    const updatedCost = cost !== undefined ? Number(cost) : existing.cost;
    const updatedStock = stock !== undefined ? Number(stock) : existing.stock;
    const updatedThreshold = threshold !== undefined ? Number(threshold) : existing.threshold;

    db.prepare(`
      UPDATE products
      SET name = ?, category = ?, price = ?, cost = ?, stock = ?, threshold = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND business_id = ?
    `).run(
      updatedName,
      updatedCategory,
      updatedPrice,
      updatedCost,
      updatedStock,
      updatedThreshold,
      req.params.id,
      req.business.id
    );

    const updated = db.prepare(`SELECT * FROM products WHERE id = ?`).get(req.params.id);
    return res.json({
      product: formatProduct(updated),
      message: 'Product updated successfully.'
    });
  } catch (err) {
    console.error('Update product error:', err);
    return res.status(500).json({ error: 'Failed to update product.' });
  }
});

// DELETE product
router.delete('/:id', authenticate, (req, res) => {
  try {
    const db = getDb();
    const existing = db.prepare(`
      SELECT * FROM products WHERE id = ? AND business_id = ?
    `).get(req.params.id, req.business.id);

    if (!existing) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    db.prepare(`DELETE FROM products WHERE id = ? AND business_id = ?`).run(req.params.id, req.business.id);
    return res.json({ message: 'Product deleted successfully.' });
  } catch (err) {
    console.error('Delete product error:', err);
    return res.status(500).json({ error: 'Failed to delete product.' });
  }
});

export default router;
