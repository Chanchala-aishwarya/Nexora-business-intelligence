import express from 'express';
import { getDb } from '../db.js';
import { authenticate } from '../authMiddleware.js';

const router = express.Router();

// GET sales list with filtering
router.get('/', authenticate, (req, res) => {
  try {
    const { startDate, endDate, productId, category, search, limit } = req.query;
    const db = getDb();

    let query = `
      SELECT s.*, p.name as current_product_name, p.category as current_product_category 
      FROM sales s
      LEFT JOIN products p ON s.product_id = p.id
      WHERE s.business_id = ?
    `;
    const params = [req.business.id];

    if (startDate) {
      query += ` AND s.sale_date >= ?`;
      params.push(startDate);
    }
    if (endDate) {
      query += ` AND s.sale_date <= ?`;
      params.push(endDate);
    }
    if (productId) {
      query += ` AND s.product_id = ?`;
      params.push(productId);
    }
    if (category) {
      query += ` AND s.category = ?`;
      params.push(category);
    }
    if (search) {
      query += ` AND (s.product_name LIKE ? OR s.customer_name LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`);
    }

    query += ` ORDER BY s.sale_date DESC, s.id DESC`;

    if (limit) {
      query += ` LIMIT ?`;
      params.push(Number(limit));
    }

    const sales = db.prepare(query).all(...params);

    // Summary statistics for current filter
    let totalRevenue = 0;
    let totalCost = 0;
    let totalProfit = 0;
    let totalUnits = 0;

    for (const sale of sales) {
      totalRevenue += Number(sale.total_amount) || 0;
      totalCost += Number(sale.estimated_cost) || 0;
      totalProfit += Number(sale.estimated_profit) || 0;
      totalUnits += Number(sale.quantity) || 0;
    }

    return res.json({
      sales,
      summary: {
        totalSalesCount: sales.length,
        totalRevenue: Math.round(totalRevenue * 100) / 100,
        totalCost: Math.round(totalCost * 100) / 100,
        totalProfit: Math.round(totalProfit * 100) / 100,
        totalUnits,
        profitMargin: totalRevenue > 0 ? Math.round((totalProfit / totalRevenue) * 1000) / 10 : 0
      }
    });
  } catch (err) {
    console.error('Fetch sales error:', err);
    return res.status(500).json({ error: 'Failed to fetch sales.' });
  }
});

// POST record new sale
router.post('/', authenticate, (req, res) => {
  try {
    const { productId, quantity, unitPrice, discount = 0, saleDate, customerName, customerPhone } = req.body;

    if (!productId) {
      return res.status(400).json({ error: 'Product selection is required.' });
    }

    const numQty = Number(quantity);
    if (!numQty || numQty <= 0) {
      return res.status(400).json({ error: 'Quantity must be greater than zero.' });
    }

    const db = getDb();
    const product = db.prepare(`SELECT * FROM products WHERE id = ? AND business_id = ?`).get(productId, req.business.id);
    if (!product) {
      return res.status(404).json({ error: 'Selected product not found.' });
    }

    const price = unitPrice !== undefined ? Number(unitPrice) : Number(product.price);
    const disc = Number(discount) || 0;
    const totalAmount = Math.max(0, (numQty * price) - disc);
    const estimatedCost = numQty * Number(product.cost);
    const estimatedProfit = Math.round((totalAmount - estimatedCost) * 100) / 100;
    const date = saleDate || new Date().toISOString().split('T')[0];

    // Decrement inventory stock
    const newStock = Math.max(0, Number(product.stock) - numQty);
    db.prepare(`UPDATE products SET stock = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`).run(newStock, product.id);

    // Insert sale
    const stmt = db.prepare(`
      INSERT INTO sales (
        business_id, product_id, product_name, category, quantity, unit_price, discount,
        total_amount, estimated_cost, estimated_profit, customer_name, customer_phone, sale_date
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      req.business.id,
      product.id,
      product.name,
      product.category,
      numQty,
      price,
      disc,
      totalAmount,
      estimatedCost,
      estimatedProfit,
      customerName ? customerName.trim() : null,
      customerPhone ? customerPhone.trim() : null,
      date
    );

    const inserted = db.prepare(`SELECT * FROM sales WHERE id = ?`).get(result.lastInsertRowid);

    return res.status(201).json({
      sale: inserted,
      updatedStock: newStock,
      message: `Sale recorded. Inventory updated (${product.name}: ${newStock} remaining).`
    });
  } catch (err) {
    console.error('Record sale error:', err);
    return res.status(500).json({ error: 'Failed to record sale.' });
  }
});

// DELETE a sale (and optionally restore inventory)
router.delete('/:id', authenticate, (req, res) => {
  try {
    const db = getDb();
    const sale = db.prepare(`SELECT * FROM sales WHERE id = ? AND business_id = ?`).get(req.params.id, req.business.id);
    if (!sale) {
      return res.status(404).json({ error: 'Sale transaction not found.' });
    }

    // Restore stock if product exists
    if (sale.product_id) {
      const product = db.prepare(`SELECT stock FROM products WHERE id = ?`).get(sale.product_id);
      if (product) {
        db.prepare(`UPDATE products SET stock = stock + ? WHERE id = ?`).run(sale.quantity, sale.product_id);
      }
    }

    db.prepare(`DELETE FROM sales WHERE id = ? AND business_id = ?`).run(req.params.id, req.business.id);
    return res.json({ message: 'Sale transaction deleted and stock restored.' });
  } catch (err) {
    console.error('Delete sale error:', err);
    return res.status(500).json({ error: 'Failed to delete sale.' });
  }
});

export default router;
