import { getDb } from './db.js';

export function seedDemoData(userId = null, businessId = null) {
  const db = getDb();

  let targetUserId = userId;
  if (!targetUserId) {
    const demoUser = db.prepare(`SELECT id FROM users WHERE email = 'demo@nexora.app'`).get();
    if (demoUser) {
      targetUserId = demoUser.id;
    } else {
      const res = db.prepare(`
        INSERT INTO users (email, password_hash, full_name)
        VALUES ('demo@nexora.app', 'demo_hash', 'Bloom & Knot Demo Owner')
      `).run();
      targetUserId = Number(res.lastInsertRowid);
    }
  } else {
    // Check if provided userId exists
    const u = db.prepare(`SELECT id FROM users WHERE id = ?`).get(targetUserId);
    if (!u) {
      const res = db.prepare(`
        INSERT INTO users (id, email, password_hash, full_name)
        VALUES (?, 'demo@nexora.app', 'demo_hash', 'Bloom & Knot Demo Owner')
      `).run(targetUserId);
    }
  }

  let targetBusinessId = businessId;

  if (!targetBusinessId) {
    // Check if demo business already exists for this user
    const existing = db.prepare(`SELECT id FROM businesses WHERE user_id = ? AND is_demo = 1`).get(targetUserId);
    if (existing) {
      targetBusinessId = existing.id;
    } else {
      const stmt = db.prepare(`
        INSERT INTO businesses (user_id, name, category, channel, currency, default_threshold, is_demo, onboarding_completed)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `);
      const result = stmt.run(targetUserId, 'Bloom & Knot', 'Handmade', 'Instagram', '₹ INR', 8, 1, 1);
      targetBusinessId = Number(result.lastInsertRowid);
    }
  } else {
    // Update existing business to demo status
    db.prepare(`
      UPDATE businesses 
      SET name = 'Bloom & Knot', category = 'Handmade', channel = 'Instagram', currency = '₹ INR', default_threshold = 8, is_demo = 1, onboarding_completed = 1, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(targetBusinessId);
  }

  // Clear existing products and sales for clean state
  db.prepare(`DELETE FROM sales WHERE business_id = ?`).run(targetBusinessId);
  db.prepare(`DELETE FROM products WHERE business_id = ?`).run(targetBusinessId);
  db.prepare(`DELETE FROM ai_messages WHERE business_id = ?`).run(targetBusinessId);

  // 1. Insert 5 Demo Products
  const products = [
    { name: 'Crochet Keychain', category: 'Accessories', price: 199, cost: 70, stock: 4, threshold: 10 },
    { name: 'Crochet Flower', category: 'Home & Decor', price: 299, cost: 90, stock: 25, threshold: 8 },
    { name: 'Crochet Hair Bow', category: 'Accessories', price: 149, cost: 50, stock: 5, threshold: 8 },
    { name: 'Crochet Mini Bag', category: 'Bags & Pouches', price: 699, cost: 280, stock: 12, threshold: 5 },
    { name: 'Crochet Gift Set', category: 'Gifting & Bundles', price: 1299, cost: 520, stock: 7, threshold: 4 },
  ];

  const insertProd = db.prepare(`
    INSERT INTO products (business_id, name, category, price, cost, stock, threshold)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const createdProducts = {};
  for (const p of products) {
    const res = insertProd.run(targetBusinessId, p.name, p.category, p.price, p.cost, p.stock, p.threshold);
    createdProducts[p.name] = {
      id: Number(res.lastInsertRowid),
      ...p
    };
  }

  // 2. Generate 30 days of realistic sales transactions
  // Today's date reference
  const now = new Date();
  
  // Customers list to showcase repeat customers and realistic micro-business behavior
  const customers = [
    { name: 'Ananya Sharma', phone: '+91 98201 44521' },
    { name: 'Priya Patel', phone: '+91 97112 88304' },
    { name: 'Meera Sen', phone: '+91 99403 12988' },
    { name: 'Kavita Rao', phone: '+91 94451 66219' },
    { name: 'Sneha Nair', phone: '+91 98842 55102' },
    { name: 'Pooja Reddy', phone: '+91 96190 33411' },
    { name: 'Tanvi Joshi', phone: '+91 97691 88234' },
    { name: 'Aarav Mehta', phone: '+91 98212 99450' },
    { name: 'Ritu Kapoor', phone: '+91 98100 22345' },
    { name: 'Deepa Menon', phone: '+91 94470 11982' },
    { name: 'Ananya Sharma', phone: '+91 98201 44521' }, // Repeat!
    { name: 'Meera Sen', phone: '+91 99403 12988' },     // Repeat!
    { name: 'Sneha Nair', phone: '+91 98842 55102' },    // Repeat!
  ];

  const insertSale = db.prepare(`
    INSERT INTO sales (business_id, product_id, product_name, category, quantity, unit_price, discount, total_amount, estimated_cost, estimated_profit, customer_name, customer_phone, sale_date)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  // Product distribution weights: Keychain sells most frequently, followed by Flower, Hair Bow, Mini Bag, Gift Set
  const saleTemplates = [
    { prod: 'Crochet Keychain', qty: 2, discount: 0 },
    { prod: 'Crochet Keychain', qty: 3, discount: 20 },
    { prod: 'Crochet Flower', qty: 2, discount: 0 },
    { prod: 'Crochet Hair Bow', qty: 2, discount: 0 },
    { prod: 'Crochet Keychain', qty: 1, discount: 0 },
    { prod: 'Crochet Mini Bag', qty: 1, discount: 0 },
    { prod: 'Crochet Flower', qty: 3, discount: 50 },
    { prod: 'Crochet Keychain', qty: 4, discount: 30 },
    { prod: 'Crochet Gift Set', qty: 1, discount: 50 },
    { prod: 'Crochet Hair Bow', qty: 3, discount: 20 },
    { prod: 'Crochet Flower', qty: 1, discount: 0 },
    { prod: 'Crochet Mini Bag', qty: 1, discount: 30 },
    { prod: 'Crochet Keychain', qty: 2, discount: 0 },
    { prod: 'Crochet Gift Set', qty: 1, discount: 0 },
    { prod: 'Crochet Flower', qty: 2, discount: 0 },
    { prod: 'Crochet Hair Bow', qty: 1, discount: 0 },
    { prod: 'Crochet Mini Bag', qty: 2, discount: 50 },
    { prod: 'Crochet Keychain', qty: 3, discount: 0 },
    { prod: 'Crochet Flower', qty: 4, discount: 40 },
    { prod: 'Crochet Gift Set', qty: 1, discount: 100 },
  ];

  // Distribute 42 transactions over the last 28 days
  for (let i = 28; i >= 0; i--) {
    const saleDate = new Date(now);
    saleDate.setDate(now.getDate() - i);
    const dateStr = saleDate.toISOString().split('T')[0];

    // 1 to 3 sales per day with some quiet days
    const salesCount = (i % 4 === 0) ? 0 : ((i % 3 === 0) ? 3 : ((i % 2 === 0) ? 2 : 1));

    for (let s = 0; s < salesCount; s++) {
      const template = saleTemplates[(i * 3 + s) % saleTemplates.length];
      const prod = createdProducts[template.prod];
      const cust = customers[(i + s) % customers.length];

      const unitPrice = prod.price;
      const unitCost = prod.cost;
      const qty = template.qty;
      const discount = template.discount;
      const totalAmount = Math.max(0, (qty * unitPrice) - discount);
      const estCost = qty * unitCost;
      const estProfit = totalAmount - estCost;

      insertSale.run(
        targetBusinessId,
        prod.id,
        prod.name,
        prod.category,
        qty,
        unitPrice,
        discount,
        totalAmount,
        estCost,
        estProfit,
        cust.name,
        cust.phone,
        dateStr
      );
    }
  }

  // Pre-seed a helpful greeting and insight in AI message history
  const insertAi = db.prepare(`
    INSERT INTO ai_messages (business_id, role, content, tags)
    VALUES (?, ?, ?, ?)
  `);

  insertAi.run(
    targetBusinessId,
    'assistant',
    'Welcome to Bloom & Knot! I have loaded your current sales, inventory, and product metrics. You can ask me questions like: "What is my best-selling product?", "Which products are low in stock?", or "How are my sales trending this month?"',
    JSON.stringify(['Welcome', 'Decision Support'])
  );

  return targetBusinessId;
}
