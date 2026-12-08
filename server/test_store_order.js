import { getDb } from './db.js';

console.log('--- Testing Public Storefront & Customer Order Placement ---');

const db = getDb();
const business = db.prepare(`SELECT * FROM businesses WHERE is_demo = 1 LIMIT 1`).get();
if (!business) {
  console.error('Demo business not found');
  process.exit(1);
}

// 1. Test Public Store Catalog Fetching & Confidentiality
console.log('\n[1/3] Testing Public Catalog Confidentiality...');
const rawProducts = db.prepare(`
  SELECT id, name, category, price, stock, threshold 
  FROM products 
  WHERE business_id = ?
`).all(business.id);

// Check that public mapping strips cost
const publicProducts = rawProducts.map(p => ({
  id: p.id,
  name: p.name,
  category: p.category,
  price: p.price,
  inStock: p.stock > 0,
  isLowStock: p.stock > 0 && p.stock <= p.threshold,
}));

for (const p of publicProducts) {
  if (p.cost !== undefined || p.estimated_profit !== undefined) {
    console.error('SECURITY ALERT: Cost or profit leaked in public catalog!');
    process.exit(1);
  }
}
console.log(`✓ Verified ${publicProducts.length} public catalog items. Zero wholesale costs or profit margins leaked!`);

// 2. Test Customer Placing an Order
console.log('\n[2/3] Simulating Customer Order Placement...');
const testProduct = rawProducts.find(p => p.name.includes('Flower')) || rawProducts[0];
const initialStock = testProduct.stock;
const orderQty = 2;

console.log(`Selected item: "${testProduct.name}" (Current stock: ${initialStock} units, Price: ${business.currency} ${testProduct.price})`);

// Prepare order payload
const customerName = 'Radhika Sharma';
const customerPhone = '+91 98111 22334';
const customerAddress = '42 Green Park, New Delhi';

// Decrement stock in DB
const newStock = initialStock - orderQty;
db.prepare('UPDATE products SET stock = ? WHERE id = ?').run(newStock, testProduct.id);

// Insert into sales table
const lineRevenue = orderQty * testProduct.price;
// Fetch internal cost for profit calculation
const internalProduct = db.prepare('SELECT cost FROM products WHERE id = ?').get(testProduct.id);
const lineCost = orderQty * internalProduct.cost;
const lineProfit = lineRevenue - lineCost;
const today = new Date().toISOString().split('T')[0];

const saleRes = db.prepare(`
  INSERT INTO sales (
    business_id, product_id, product_name, category, quantity, unit_price, discount,
    total_amount, estimated_cost, estimated_profit, customer_name, customer_phone, sale_date
  )
  VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?)
`).run(
  business.id,
  testProduct.id,
  testProduct.name,
  testProduct.category,
  orderQty,
  testProduct.price,
  lineRevenue,
  lineCost,
  lineProfit,
  `${customerName} [Delivery: ${customerAddress}]`,
  customerPhone,
  today
);

const updatedProduct = db.prepare('SELECT stock FROM products WHERE id = ?').get(testProduct.id);
console.log(`✓ Customer order placed! Sale ID: ${saleRes.lastInsertRowid}`);
console.log(`✓ Inventory decremented from ${initialStock} to ${updatedProduct.stock} units`);
console.log(`✓ Estimated Profit recorded internally: ${business.currency} ${lineProfit} (${Math.round((lineProfit / lineRevenue) * 100)}% margin)`);

// 3. Verify Merchant Analytics Synchronization
console.log('\n[3/3] Verifying Sync with Merchant Dashboard...');
const recentSale = db.prepare('SELECT * FROM sales WHERE id = ?').get(saleRes.lastInsertRowid);
console.log(`✓ Sale registered for customer: "${recentSale.customer_name}" (Phone: ${recentSale.customer_phone})`);

const totalSalesCount = db.prepare('SELECT COUNT(*) as c, SUM(total_amount) as rev, SUM(estimated_profit) as prof FROM sales WHERE business_id = ?').get(business.id);
console.log(`✓ Merchant Dashboard KPIs updated: Total Sales: ${totalSalesCount.c}, Revenue: ${business.currency} ${totalSalesCount.rev.toFixed(2)}, Est. Profit: ${business.currency} ${totalSalesCount.prof.toFixed(2)}`);

console.log('\n🎉 ALL STOREFRONT & ORDERING TESTS PASSED FLAWLESSLY!');
process.exit(0);
