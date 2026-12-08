import express from 'express';
import { getDb } from '../db.js';

const router = express.Router();

// Helper to format currency
function fmtCurr(amount, currency = '₹ INR') {
  const sym = currency.includes('₹') ? '₹' : (currency.includes('$') ? '$' : (currency.includes('€') ? '€' : (currency.includes('£') ? '£' : '₹')));
  return `${sym}${Number(amount || 0).toFixed(2)}`;
}

// GET /api/store/orders - Public customer order lookup by phone
router.get('/orders', (req, res) => {
  try {
    const db = getDb();
    const phone = (req.query.phone || '').trim();
    const businessId = req.query.businessId;

    if (!phone) {
      return res.status(400).json({ error: 'Please provide your phone number.' });
    }

    let query = `
      SELECT id, product_name, category, quantity, unit_price, total_amount, customer_name, customer_phone, sale_date, created_at
      FROM sales
      WHERE customer_phone LIKE ?
    `;
    const params = [`%${phone}%`];

    if (businessId && businessId !== 'demo' && businessId !== 'bloom-knot') {
      query += ` AND business_id = ?`;
      params.push(Number(businessId));
    }

    query += ` ORDER BY id DESC LIMIT 25`;
    const orders = db.prepare(query).all(...params);

    return res.json({
      orders: orders.map(o => ({
        id: o.id,
        orderNumber: `NX-${String(o.id).padStart(6, '0')}`,
        productName: o.product_name,
        category: o.category,
        quantity: o.quantity,
        unitPrice: Number(o.unit_price) || 0,
        totalAmount: Number(o.total_amount) || 0,
        customerName: o.customer_name,
        customerPhone: o.customer_phone,
        saleDate: o.sale_date,
        createdAt: o.created_at
      }))
    });
  } catch (err) {
    console.error('Fetch customer orders error:', err);
    return res.status(500).json({ error: 'Failed to look up customer orders.' });
  }
});

// GET /api/store/:businessId - Public storefront catalog
// Strictly safe: NEVER exposes cost price, wholesale margin, or private business finances
router.get('/:businessId', (req, res) => {
  try {
    const db = getDb();
    const targetId = req.params.businessId;

    let business;
    if (targetId === 'demo' || targetId === 'bloom-knot') {
      business = db.prepare(`SELECT id, name, category, channel, currency FROM businesses WHERE is_demo = 1 LIMIT 1`).get();
    } else {
      business = db.prepare(`SELECT id, name, category, channel, currency FROM businesses WHERE id = ?`).get(Number(targetId));
    }

    if (!business) {
      return res.status(404).json({ error: 'Store not found.' });
    }

    // Fetch products with ONLY public fields
    const rawProducts = db.prepare(`
      SELECT id, name, category, price, stock, threshold 
      FROM products 
      WHERE business_id = ? 
      ORDER BY name ASC
    `).all(business.id);

    const salesByProduct = {};
    const salesRows = db.prepare(`
      SELECT product_id, product_name, category, quantity
      FROM sales
      WHERE business_id = ?
    `).all(business.id);

    for (const sale of salesRows) {
      if (!sale.product_id) continue;
      const key = Number(sale.product_id);
      if (!salesByProduct[key]) {
        salesByProduct[key] = {
          productId: key,
          name: sale.product_name,
          category: sale.category,
          unitsSold: 0,
        };
      }
      salesByProduct[key].unitsSold += Number(sale.quantity) || 0;
    }

    const products = rawProducts.map(p => {
      const price = Number(p.price) || 0;
      const stock = Number(p.stock) || 0;
      const threshold = Number(p.threshold) || 5;
      const sales = salesByProduct[p.id] || { unitsSold: 0 };

      const inStock = stock > 0;
      const isLowStock = stock > 0 && stock <= threshold;

      return {
        id: p.id,
        name: p.name,
        category: p.category,
        price,
        stock,
        inStock,
        isLowStock,
        availableQuantity: stock,
        unitsSold: Number(sales.unitsSold) || 0,
      };
    });

    // 1. Sort by popularity (unitsSold descending)
    const sortedBySalesDesc = [...products].sort((a, b) => b.unitsSold - a.unitsSold || a.name.localeCompare(b.name));

    // 2. Highest-selling products (Best Sellers)
    const bestSellers = sortedBySalesDesc
      .filter(p => p.unitsSold > 0)
      .slice(0, 3)
      .map((p, idx) => ({
        id: p.id,
        name: p.name,
        category: p.category,
        price: p.price,
        inStock: p.inStock,
        availableQuantity: p.availableQuantity,
        unitsSold: p.unitsSold,
        salesRank: idx + 1,
        badge: idx === 0 ? '🔥 #1 Best Seller' : (idx === 1 ? '🌟 Crowd Favorite' : '⚡ High Demand'),
        socialProof: `${p.unitsSold} units sold`,
        highlight: 'Ranked among the most-purchased products in this store.'
      }));

    // 3. Least-selling products (Framed enticingly for customers as "💎 Hidden Gems / Special Discoveries")
    // This directly answers the mom's question: how to help small businesses move slow inventory while giving customers unique gems!
    const sortedBySalesAsc = [...products]
      .filter(p => p.inStock) // Only recommend products that are actually available to buy
      .sort((a, b) => a.unitsSold - b.unitsSold || a.stock - b.stock);

    const leastSellers = sortedBySalesAsc
      .slice(0, 3)
      .map((p, idx) => ({
        id: p.id,
        name: p.name,
        category: p.category,
        price: p.price,
        inStock: p.inStock,
        availableQuantity: p.availableQuantity,
        unitsSold: p.unitsSold,
        badge: idx === 0 ? '💎 Hidden Gem' : (idx === 1 ? '✨ Artisan Specialty' : '🏷️ Rare Limited Edition'),
        socialProof: p.unitsSold === 0 ? 'No recorded sales yet' : `${p.unitsSold} units sold`,
        highlight: 'A less-purchased product in this store. Discover it and support the maker.'
      }));

    // Use sales history for the top recommendation, with an available item as a fallback.
    const bestOverall = sortedBySalesDesc.find(p => p.inStock && p.unitsSold > 0)
      || sortedBySalesDesc.find(p => p.inStock)
      || null;

    const bestOverallProduct = bestOverall ? {
      id: bestOverall.id,
      name: bestOverall.name,
      category: bestOverall.category,
      price: bestOverall.price,
      inStock: bestOverall.inStock,
      availableQuantity: bestOverall.availableQuantity,
      unitsSold: bestOverall.unitsSold,
      badge: '⭐ Nexora Pick: Best Overall Product',
      title: bestOverall.unitsSold > 0 ? 'Customer Favorite' : 'Featured Product',
      reason: bestOverall.unitsSold > 0
        ? `The most-purchased available product, with ${bestOverall.unitsSold} units sold.`
        : 'A featured product that is currently available to order.',
    } : null;

    // 5. Smart Grouped Recommendations
    const smartSuggestions = {
      budgetFriendly: products.filter(p => p.inStock && p.price <= 250).slice(0, 3),
      giftIdeas: products.filter(p => p.inStock && (p.category.includes('Gift') || p.category.includes('Decor') || p.price > 400)).slice(0, 3),
      crowdFavorites: bestSellers,
      hiddenGems: leastSellers,
    };

    return res.json({
      store: {
        id: business.id,
        name: business.name,
        category: business.category,
        channel: business.channel,
        currency: business.currency || '₹ INR',
      },
      products,
      bestSellers,
      leastSellers,
      bestOverall: bestOverallProduct,
      smartSuggestions,
    });
  } catch (err) {
    console.error('Fetch public store error:', err);
    return res.status(500).json({ error: 'Failed to load public store.' });
  }
});

// POST /api/store/order - Public customer order placement
router.post('/order', (req, res) => {
  try {
    const { businessId, customerName, customerPhone, customerAddress, items } = req.body;

    const numericBusinessId = Number(businessId);
    if (!Number.isSafeInteger(numericBusinessId) || numericBusinessId <= 0) {
      return res.status(400).json({ error: 'Business ID is required.' });
    }
    if (typeof customerName !== 'string' || customerName.trim() === '') {
      return res.status(400).json({ error: 'Please provide your name.' });
    }
    if (typeof customerPhone !== 'string' || customerPhone.trim() === '') {
      return res.status(400).json({ error: 'Please provide your WhatsApp or phone number.' });
    }
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Cart is empty. Please select products to order.' });
    }

    const quantitiesByProduct = new Map();
    for (const item of items) {
      const productId = Number(item?.productId);
      const quantity = Number(item?.quantity);
      if (!Number.isSafeInteger(productId) || productId <= 0 || !Number.isSafeInteger(quantity) || quantity <= 0) {
        return res.status(400).json({ error: 'Each order item must have a valid product and quantity.' });
      }
      const combinedQuantity = (quantitiesByProduct.get(productId) || 0) + quantity;
      if (!Number.isSafeInteger(combinedQuantity)) {
        return res.status(400).json({ error: 'Requested quantity is too large.' });
      }
      quantitiesByProduct.set(productId, combinedQuantity);
    }

    const db = getDb();
    const business = db.prepare(`SELECT * FROM businesses WHERE id = ?`).get(numericBusinessId);
    if (!business) {
      return res.status(404).json({ error: 'Target business not found.' });
    }

    const orderNumber = `NX-${Math.floor(100000 + Math.random() * 900000)}`;
    const today = new Date().toISOString().split('T')[0];

    let totalAmount = 0;
    let totalItemsCount = 0;
    const recordedSales = [];

    const noteAppend = typeof customerAddress === 'string' && customerAddress.trim()
      ? ` [Delivery: ${customerAddress.trim()}]`
      : '';
    const finalCustomerName = `${customerName.trim()}${noteAppend}`;
    const saleStmt = db.prepare(`
      INSERT INTO sales (
        business_id, product_id, product_name, category, quantity, unit_price, discount,
        total_amount, estimated_cost, estimated_profit, customer_name, customer_phone, sale_date
      )
      VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?)
    `);

    db.exec('BEGIN IMMEDIATE');
    try {
      for (const [productId, qty] of quantitiesByProduct) {
        const product = db.prepare(`SELECT * FROM products WHERE id = ? AND business_id = ?`).get(productId, business.id);
        if (!product) {
          db.exec('ROLLBACK');
          return res.status(400).json({ error: 'One or more requested products are no longer available.' });
        }
        if (product.stock < qty) {
          db.exec('ROLLBACK');
          return res.status(400).json({
            error: `Sorry, "${product.name}" only has ${product.stock} units available in stock.`
          });
        }

        db.prepare(`UPDATE products SET stock = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`)
          .run(product.stock - qty, product.id);

        const unitPrice = Number(product.price);
        const lineRevenue = qty * unitPrice;
        const lineCost = qty * Number(product.cost);
        const lineProfit = Math.round((lineRevenue - lineCost) * 100) / 100;
        totalAmount += lineRevenue;
        totalItemsCount += qty;

        const saleRes = saleStmt.run(
          business.id,
          product.id,
          product.name,
          product.category,
          qty,
          unitPrice,
          lineRevenue,
          lineCost,
          lineProfit,
          finalCustomerName,
          customerPhone.trim(),
          today
        );
        recordedSales.push({
          saleId: Number(saleRes.lastInsertRowid),
          productName: product.name,
          quantity: qty,
          unitPrice,
          lineTotal: lineRevenue,
        });
      }
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }

    return res.status(201).json({
      success: true,
      orderNumber,
      businessName: business.name,
      currency: business.currency || '₹ INR',
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      totalAmount: Math.round(totalAmount * 100) / 100,
      totalItemsCount,
      items: recordedSales,
      message: `Your order #${orderNumber} has been received by ${business.name}! They will reach out via WhatsApp to confirm.`
    });
  } catch (err) {
    console.error('Customer order placement error:', err);
    return res.status(500).json({ error: 'Failed to process customer order. Please try again.' });
  }
});

export default router;
