import express from 'express';
import { getDb } from '../db.js';
import { authenticate } from '../authMiddleware.js';

const router = express.Router();

// GET inventory overview & health metrics
router.get('/overview', authenticate, (req, res) => {
  try {
    const db = getDb();
    const products = db.prepare(`
      SELECT * FROM products 
      WHERE business_id = ? 
      ORDER BY 
        CASE 
          WHEN stock = 0 THEN 1 
          WHEN stock <= threshold THEN 2 
          ELSE 3 
        END ASC, 
        stock ASC
    `).all(req.business.id);

    let totalProducts = products.length;
    let totalUnits = 0;
    let lowStockCount = 0;
    let outOfStockCount = 0;
    let healthyStockCount = 0;
    let inventoryCostValue = 0;
    let inventoryRetailValue = 0;

    const items = products.map(p => {
      const price = Number(p.price) || 0;
      const cost = Number(p.cost) || 0;
      const stock = Number(p.stock) || 0;
      const threshold = Number(p.threshold) || 5;

      const itemCostValue = stock * cost;
      const itemRetailValue = stock * price;

      totalUnits += stock;
      inventoryCostValue += itemCostValue;
      inventoryRetailValue += itemRetailValue;

      let status = 'Healthy Stock';
      let statusCode = 'healthy';

      if (stock === 0) {
        status = 'Out of Stock';
        statusCode = 'out_of_stock';
        outOfStockCount++;
      } else if (stock <= threshold) {
        status = 'Low Stock';
        statusCode = 'low_stock';
        lowStockCount++;
      } else {
        healthyStockCount++;
      }

      return {
        ...p,
        price,
        cost,
        stock,
        threshold,
        status,
        statusCode,
        itemCostValue: Math.round(itemCostValue * 100) / 100,
        itemRetailValue: Math.round(itemRetailValue * 100) / 100,
        estimatedProfitPerUnit: Math.round((price - cost) * 100) / 100
      };
    });

    const potentialGrossMargin = inventoryRetailValue - inventoryCostValue;

    return res.json({
      summary: {
        totalProducts,
        totalUnits,
        lowStockCount,
        outOfStockCount,
        healthyStockCount,
        inventoryCostValue: Math.round(inventoryCostValue * 100) / 100,
        inventoryRetailValue: Math.round(inventoryRetailValue * 100) / 100,
        potentialGrossMargin: Math.round(potentialGrossMargin * 100) / 100,
      },
      items
    });
  } catch (err) {
    console.error('Inventory overview error:', err);
    return res.status(500).json({ error: 'Failed to fetch inventory overview.' });
  }
});

// Quick restock or stock adjustment
router.post('/restock', authenticate, (req, res) => {
  try {
    const { productId, adjustment, newStock, threshold } = req.body;

    if (!productId) {
      return res.status(400).json({ error: 'Product ID is required.' });
    }

    const db = getDb();
    const product = db.prepare(`SELECT * FROM products WHERE id = ? AND business_id = ?`).get(productId, req.business.id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    let finalStock = product.stock;
    if (newStock !== undefined) {
      finalStock = Math.max(0, Number(newStock));
    } else if (adjustment !== undefined) {
      finalStock = Math.max(0, product.stock + Number(adjustment));
    }

    const finalThreshold = threshold !== undefined ? Math.max(1, Number(threshold)) : product.threshold;

    db.prepare(`
      UPDATE products 
      SET stock = ?, threshold = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(finalStock, finalThreshold, product.id);

    const updated = db.prepare(`SELECT * FROM products WHERE id = ?`).get(product.id);
    return res.json({
      product: updated,
      message: `Inventory updated for ${product.name}. Current stock: ${finalStock}.`
    });
  } catch (err) {
    console.error('Restock error:', err);
    return res.status(500).json({ error: 'Failed to update stock.' });
  }
});

export default router;
