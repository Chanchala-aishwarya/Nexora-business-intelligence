import express from 'express';
import { getDb } from '../db.js';
import { authenticate } from '../authMiddleware.js';

const router = express.Router();

// Helper to format currency
function fmtCurr(amount, currency = '₹ INR') {
  const sym = currency.includes('₹') ? '₹' : (currency.includes('$') ? '$' : (currency.includes('€') ? '€' : (currency.includes('£') ? '£' : '₹')));
  return `${sym}${Number(amount || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
}

// Deterministic grounding answer generator
function generateGroundedAnswer(question, stats, currency, isDemo) {
  const q = question.toLowerCase().trim();
  const demoPrefix = isDemo ? '[DEMO DATA NOTE: Answers reflect sample data for Bloom & Knot]\n\n' : '';

  // Check if there is any data at all
  if (stats.products.length === 0) {
    return {
      content: `${demoPrefix}I don't have enough data to answer that reliably. Please add your products and sales information first.`,
      tags: ['Insufficient Data']
    };
  }

  // 1. Best-selling product
  if (q.includes('best-selling') || q.includes('best seller') || q.includes('most sold') || q.includes('highest selling')) {
    if (stats.sales.length === 0 || stats.topByUnits.length === 0 || stats.topByUnits[0].unitsSold === 0) {
      return {
        content: `${demoPrefix}I don't have enough data to answer that reliably. Please add more sales information to determine your best-selling product.`,
        tags: ['Insufficient Data']
      };
    }
    const top = stats.topByUnits[0];
    const second = stats.topByUnits[1];
    let resp = `${demoPrefix}**[Recorded Data]**\nYour highest-selling product is **${top.name}** with **${top.unitsSold} units sold** across ${stats.sales.length} total transactions in the past 30 days.\n\n`;
    resp += `**[Calculated Metric]**\nIt generated ${fmtCurr(top.revenue, currency)} in revenue and an estimated profit of ${fmtCurr(top.profit, currency)} (unit margin: ~${top.margin}%).\n\n`;
    if (second && second.unitsSold > 0) {
      resp += `The second most popular product is **${second.name}** with ${second.unitsSold} units sold.\n\n`;
    }
    resp += `**[Decision Support]**\nEnsure ${top.name} maintains adequate stock levels so you don't miss customer demand during peak selling days.`;

    return {
      content: resp,
      tags: ['Recorded Data', 'Calculated Metric', 'Decision Support']
    };
  }

  // 2. Slow-moving products
  if (q.includes('slow-moving') || q.includes('slow moving') || q.includes('least sold') || q.includes('low sales') || q.includes('dead stock')) {
    if (stats.sales.length === 0) {
      return {
        content: `${demoPrefix}I don't have enough data to answer that reliably. Please add more sales information.`,
        tags: ['Insufficient Data']
      };
    }
    const slow = stats.slowMoving.filter(p => p.unitsSold <= 5);
    if (slow.length === 0) {
      return {
        content: `${demoPrefix}**[Recorded Data]**\nAll of your catalog products have had steady transaction activity in the last 30 days. Your lowest-velocity item was **${stats.slowMoving[0]?.name}** with ${stats.slowMoving[0]?.unitsSold} units sold.\n\n**[Recommendation]**\nContinue monitoring weekly run-rates in the Demand Forecasting tab.`,
        tags: ['Recorded Data', 'Decision Support']
      };
    }

    let resp = `${demoPrefix}**[Recorded Data]**\nThe following products had the lowest sales volume in the past 30 days:\n\n`;
    slow.forEach((p, idx) => {
      resp += `${idx + 1}. **${p.name}** — ${p.unitsSold} units sold (Current stock: ${p.stock} units)\n`;
    });
    resp += `\n**[Decision Support]**\nConsider bundling slower-moving items with popular items (like ${stats.topByUnits[0]?.name || 'accessories'}), or featuring them in a promotional showcase to free up working capital.`;

    return {
      content: resp,
      tags: ['Recorded Data', 'Decision Support', 'Recommendation']
    };
  }

  // 3. Low stock / stockout
  if (q.includes('low') && q.includes('stock') || q.includes('inventory alert') || q.includes('out of stock') || q.includes('reorder')) {
    const lowItems = stats.products.filter(p => p.stock <= p.threshold);
    if (lowItems.length === 0) {
      return {
        content: `${demoPrefix}**[Recorded Data]**\nGreat news! All ${stats.products.length} products currently maintain stock levels above their configured reorder thresholds.\n\n**[Calculated Metric]**\nTotal catalog inventory stands at ${stats.totalStockUnits} units across all categories.`,
        tags: ['Recorded Data', 'Calculated Metric']
      };
    }

    let resp = `${demoPrefix}**[Recorded Data]**\nThere ${lowItems.length === 1 ? 'is' : 'are'} **${lowItems.length} product${lowItems.length === 1 ? '' : 's'}** at or below their low-stock threshold:\n\n`;
    lowItems.forEach(item => {
      const isOut = item.stock === 0;
      resp += `• **${item.name}**: **${item.stock} in stock** (Threshold: ${item.threshold}) — *${isOut ? 'OUT OF STOCK' : 'LOW STOCK'}*\n`;
    });
    resp += `\n**[Decision Support]**\nPrioritize reordering or producing units for these items to avoid lost sales, particularly if they are regular sellers.`;

    return {
      content: resp,
      tags: ['Recorded Data', 'Decision Support']
    };
  }

  // 4. Estimated profit this month / profit inquiries
  if (q.includes('profit') || q.includes('margin') || q.includes('earnings') || q.includes('make money')) {
    if (stats.sales.length === 0) {
      return {
        content: `${demoPrefix}I don't have enough data to answer that reliably. Please add more sales information to calculate estimated profit.`,
        tags: ['Insufficient Data']
      };
    }

    let resp = `${demoPrefix}**[Recorded Data]**\nOver the last 30 days, your business recorded **${stats.sales.length} transactions** representing **${stats.totalUnitsSold} units sold**.\n\n`;
    resp += `**[Calculated Metric]**\n`;
    resp += `• **Total Revenue:** ${fmtCurr(stats.totalRevenue, currency)}\n`;
    resp += `• **Estimated Cost of Goods Sold:** ${fmtCurr(stats.totalCost, currency)}\n`;
    resp += `• **Estimated Profit:** **${fmtCurr(stats.totalProfit, currency)}**\n`;
    resp += `• **Overall Profit Margin:** **${stats.overallMargin}%**\n\n`;
    resp += `**[Decision Support]**\nYour estimated profit is calculated by deducting recorded product unit costs from the final selling prices.`;

    return {
      content: resp,
      tags: ['Recorded Data', 'Calculated Metric', 'Decision Support']
    };
  }

  // 5. Sales trending
  if (q.includes('trend') || q.includes('growth') || q.includes('pace') || q.includes('performance') || q.includes('how are my sales')) {
    if (stats.sales.length === 0) {
      return {
        content: `${demoPrefix}I don't have enough data to answer that reliably. Please add more sales information.`,
        tags: ['Insufficient Data']
      };
    }

    const growth = stats.growth;
    let resp = `${demoPrefix}**[Calculated Metric]**\n`;
    resp += `• **Current 30-Day Revenue:** ${fmtCurr(stats.totalRevenue, currency)} (${stats.sales.length} orders)\n`;
    if (growth !== null) {
      const sign = growth >= 0 ? '+' : '';
      resp += `• **Revenue Trend vs Previous Period:** **${sign}${growth}%**\n`;
    }
    resp += `• **Average Order Value (AOV):** ${fmtCurr(stats.aov, currency)}\n\n`;
    resp += `**[Decision Support]**\n`;
    if (growth >= 0) {
      resp += `Your business is maintaining a steady or upward sales cadence. Continue tracking top-performing categories to allocate marketing and production resources effectively.`;
    } else {
      resp += `Sales revenue contracted slightly compared with the preceding window. Review pricing, test bundles, or run re-engagement messages on your primary channels.`;
    }

    return {
      content: resp,
      tags: ['Calculated Metric', 'Decision Support']
    };
  }

  // 6. Review for promotion
  if (q.includes('promotion') || q.includes('discount') || q.includes('promote') || q.includes('offer') || q.includes('marketing')) {
    if (stats.products.length === 0) {
      return {
        content: `${demoPrefix}I don't have enough data to answer that reliably. Please add more sales information.`,
        tags: ['Insufficient Data']
      };
    }

    // High margin items with healthy stock make the best promotional candidates
    const promoCandidates = stats.products.filter(p => p.stock > p.threshold && p.margin >= 40);
    let resp = `${demoPrefix}**[Recommendation]**\n`;
    if (promoCandidates.length > 0) {
      resp += `The best candidates for upcoming promotions are products that offer **healthy profit margins** AND have **sufficient available inventory**:\n\n`;
      promoCandidates.slice(0, 3).forEach(p => {
        resp += `• **${p.name}**: ${p.margin}% margin (${fmtCurr(p.price - p.cost, currency)} profit/unit), ${p.stock} units currently in stock.\n`;
      });
      resp += `\n**[Decision Support]**\nBecause these items have strong gross margin buffers, a modest 10–15% promotional discount or bundle offer can stimulate transaction volume without eroding your overall profitability.`;
    } else {
      resp += `Consider promoting **${stats.topByUnits[0]?.name || 'core items'}**, but verify stock levels first to prevent backorders.`;
    }

    return {
      content: resp,
      tags: ['Recommendation', 'Decision Support', 'Calculated Metric']
    };
  }

  // 7. Most revenue
  if (q.includes('most revenue') || q.includes('highest revenue') || q.includes('top revenue') || q.includes('revenue by product')) {
    if (stats.topByRevenue.length === 0 || stats.topByRevenue[0].revenue === 0) {
      return {
        content: `${demoPrefix}I don't have enough data to answer that reliably. Please add more sales information.`,
        tags: ['Insufficient Data']
      };
    }

    const topRev = stats.topByRevenue[0];
    let resp = `${demoPrefix}**[Recorded Data]**\nThe product that generated the most revenue in the past 30 days is **${topRev.name}**.\n\n`;
    resp += `**[Calculated Metric]**\n`;
    resp += `• **Total Revenue Generated:** **${fmtCurr(topRev.revenue, currency)}**\n`;
    resp += `• **Units Sold:** ${topRev.unitsSold}\n`;
    resp += `• **Estimated Profit Contribution:** ${fmtCurr(topRev.profit, currency)}\n\n`;
    resp += `**[Decision Support]**\nHigh-revenue products are the core financial pillars of your business. Ensure quality control and reliable supplier lead times for these key items.`;

    return {
      content: resp,
      tags: ['Recorded Data', 'Calculated Metric', 'Decision Support']
    };
  }

  // Fallback for general questions with grounded summary
  let resp = `${demoPrefix}Here is a snapshot of your recorded business data:\n\n`;
  resp += `**[Recorded Data]**\n`;
  resp += `• **Active Catalog:** ${stats.products.length} products (${stats.totalStockUnits} units in stock)\n`;
  resp += `• **30-Day Transactions:** ${stats.sales.length} sales (${stats.totalUnitsSold} units sold)\n\n`;
  resp += `**[Calculated Metric]**\n`;
  resp += `• **30-Day Revenue:** ${fmtCurr(stats.totalRevenue, currency)}\n`;
  resp += `• **Estimated Profit:** ${fmtCurr(stats.totalProfit, currency)} (Margin: ${stats.overallMargin}%)\n`;
  resp += `• **Top Seller:** ${stats.topByUnits[0]?.name || 'N/A'}\n\n`;
  resp += `**[Decision Support]**\nYou can ask specific questions like: "What is my best-selling product?", "Which products are low in stock?", "What was my estimated profit?", or "Which products should I review for promotion?"`;

  return {
    content: resp,
    tags: ['Recorded Data', 'Calculated Metric', 'Decision Support']
  };
}

// GET AI chat history
router.get('/history', authenticate, (req, res) => {
  try {
    const db = getDb();
    const messages = db.prepare(`
      SELECT * FROM ai_messages 
      WHERE business_id = ? 
      ORDER BY id ASC
    `).all(req.business.id);

    const formatted = messages.map(m => ({
      ...m,
      tags: m.tags ? JSON.parse(m.tags) : []
    }));

    return res.json({ messages: formatted });
  } catch (err) {
    console.error('Fetch AI history error:', err);
    return res.status(500).json({ error: 'Failed to fetch message history.' });
  }
});

// POST Query Ask Nexora
router.post('/query', authenticate, (req, res) => {
  try {
    const { question } = req.body;
    if (!question || question.trim() === '') {
      return res.status(400).json({ error: 'Question is required.' });
    }

    const db = getDb();
    const businessId = req.business.id;
    const isDemo = Boolean(req.business.is_demo);
    const currency = req.business.currency || '₹ INR';

    // 1. Gather all recorded facts
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const dateStr = thirtyDaysAgo.toISOString().split('T')[0];

    const sales = db.prepare(`SELECT * FROM sales WHERE business_id = ? AND sale_date >= ?`).all(businessId, dateStr);
    const products = db.prepare(`SELECT * FROM products WHERE business_id = ?`).all(businessId);

    // Previous 30-60 days sales for trend comparison
    const sixtyDaysAgo = new Date();
    sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60);
    const prevDateStr = sixtyDaysAgo.toISOString().split('T')[0];
    const prevSales = db.prepare(`
      SELECT * FROM sales 
      WHERE business_id = ? AND sale_date >= ? AND sale_date < ?
    `).all(businessId, prevDateStr, dateStr);

    let totalRevenue = 0;
    let totalCost = 0;
    let totalProfit = 0;
    let totalUnitsSold = 0;

    for (const s of sales) {
      totalRevenue += Number(s.total_amount) || 0;
      totalCost += Number(s.estimated_cost) || 0;
      totalProfit += Number(s.estimated_profit) || 0;
      totalUnitsSold += Number(s.quantity) || 0;
    }

    let prevRevenue = 0;
    for (const s of prevSales) {
      prevRevenue += Number(s.total_amount) || 0;
    }

    const growth = prevRevenue > 0 ? Math.round(((totalRevenue - prevRevenue) / prevRevenue) * 1000) / 10 : null;

    // Per-product map
    const productStats = products.map(p => {
      const pSales = sales.filter(s => s.product_id === p.id);
      const units = pSales.reduce((a, b) => a + (Number(b.quantity) || 0), 0);
      const rev = pSales.reduce((a, b) => a + (Number(b.total_amount) || 0), 0);
      const prof = pSales.reduce((a, b) => a + (Number(b.estimated_profit) || 0), 0);
      const margin = p.price > 0 ? Math.round(((p.price - p.cost) / p.price) * 1000) / 10 : 0;
      return {
        ...p,
        unitsSold: units,
        revenue: Math.round(rev * 100) / 100,
        profit: Math.round(prof * 100) / 100,
        margin
      };
    });

    const topByUnits = [...productStats].sort((a, b) => b.unitsSold - a.unitsSold);
    const topByRevenue = [...productStats].sort((a, b) => b.revenue - a.revenue);
    const slowMoving = [...productStats].sort((a, b) => a.unitsSold - b.unitsSold);

    const stats = {
      sales,
      products: productStats,
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      totalCost: Math.round(totalCost * 100) / 100,
      totalProfit: Math.round(totalProfit * 100) / 100,
      totalUnitsSold,
      totalStockUnits: products.reduce((acc, p) => acc + (Number(p.stock) || 0), 0),
      overallMargin: totalRevenue > 0 ? Math.round((totalProfit / totalRevenue) * 1000) / 10 : 0,
      aov: sales.length > 0 ? Math.round((totalRevenue / sales.length) * 100) / 100 : 0,
      growth,
      topByUnits,
      topByRevenue,
      slowMoving
    };

    // Generate grounded answer
    const answer = generateGroundedAnswer(question, stats, currency, isDemo);

    // Save conversation to database
    const insertMsg = db.prepare(`
      INSERT INTO ai_messages (business_id, role, content, tags)
      VALUES (?, ?, ?, ?)
    `);

    insertMsg.run(businessId, 'user', question.trim(), JSON.stringify([]));
    insertMsg.run(businessId, 'assistant', answer.content, JSON.stringify(answer.tags));

    return res.json({
      question: question.trim(),
      answer: answer.content,
      tags: answer.tags
    });
  } catch (err) {
    console.error('Ask Nexora query error:', err);
    return res.status(500).json({ error: 'Failed to process business inquiry.' });
  }
});

// Clear AI Chat History
router.delete('/history', authenticate, (req, res) => {
  try {
    const db = getDb();
    db.prepare(`DELETE FROM ai_messages WHERE business_id = ?`).run(req.business.id);
    return res.json({ message: 'Conversation history cleared.' });
  } catch (err) {
    console.error('Clear AI history error:', err);
    return res.status(500).json({ error: 'Failed to clear history.' });
  }
});

export default router;
