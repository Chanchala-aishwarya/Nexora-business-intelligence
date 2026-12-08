import express from 'express';
import { getDb } from '../db.js';
import { authenticate } from '../authMiddleware.js';

const router = express.Router();

router.get('/overview', authenticate, (req, res) => {
  try {
    const period = req.query.period || '30d'; // '7d', '30d', '90d', 'all'
    const db = getDb();
    const businessId = req.business.id;

    // Date range calculation
    const now = new Date();
    let days = 30;
    if (period === '7d') days = 7;
    else if (period === '90d') days = 90;
    else if (period === 'all') days = 3650;

    const startDate = new Date(now);
    startDate.setDate(now.getDate() - days);
    const startDateStr = startDate.toISOString().split('T')[0];

    // Previous period for comparison
    const prevStartDate = new Date(startDate);
    prevStartDate.setDate(startDate.getDate() - days);
    const prevStartDateStr = prevStartDate.toISOString().split('T')[0];
    const prevEndDateStr = startDateStr;

    // Current period sales
    const currentSales = db.prepare(`
      SELECT * FROM sales 
      WHERE business_id = ? AND sale_date >= ?
      ORDER BY sale_date ASC
    `).all(businessId, startDateStr);

    // Previous period sales for growth comparison
    const previousSales = db.prepare(`
      SELECT * FROM sales 
      WHERE business_id = ? AND sale_date >= ? AND sale_date < ?
    `).all(businessId, prevStartDateStr, prevEndDateStr);

    // Products list
    const products = db.prepare(`
      SELECT * FROM products WHERE business_id = ?
    `).all(businessId);

    // 1. Calculate KPI totals for current period
    let totalRevenue = 0;
    let totalCost = 0;
    let totalProfit = 0;
    let totalUnits = 0;
    const totalTransactions = currentSales.length;

    for (const s of currentSales) {
      totalRevenue += Number(s.total_amount) || 0;
      totalCost += Number(s.estimated_cost) || 0;
      totalProfit += Number(s.estimated_profit) || 0;
      totalUnits += Number(s.quantity) || 0;
    }

    // Previous period totals
    let prevRevenue = 0;
    let prevProfit = 0;
    let prevUnits = 0;
    let prevTransactions = previousSales.length;

    for (const s of previousSales) {
      prevRevenue += Number(s.total_amount) || 0;
      prevProfit += Number(s.estimated_profit) || 0;
      prevUnits += Number(s.quantity) || 0;
    }

    const revenueGrowth = prevRevenue > 0 ? Math.round(((totalRevenue - prevRevenue) / prevRevenue) * 1000) / 10 : 0;
    const profitGrowth = prevProfit > 0 ? Math.round(((totalProfit - prevProfit) / prevProfit) * 1000) / 10 : 0;
    const transactionsGrowth = prevTransactions > 0 ? Math.round(((totalTransactions - prevTransactions) / prevTransactions) * 1000) / 10 : 0;

    // 2. Inventory Health Counts
    let lowStockCount = 0;
    let outOfStockCount = 0;
    const lowStockItems = [];

    for (const p of products) {
      if (p.stock === 0) {
        outOfStockCount++;
        lowStockItems.push(p);
      } else if (p.stock <= p.threshold) {
        lowStockCount++;
        lowStockItems.push(p);
      }
    }

    // 3. Sales Over Time (Grouped by Date)
    const salesByDateMap = {};
    // Seed all dates in the range if <= 30 days
    if (days <= 30) {
      for (let i = days; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(now.getDate() - i);
        const ds = d.toISOString().split('T')[0];
        salesByDateMap[ds] = { date: ds, revenue: 0, profit: 0, units: 0, transactions: 0 };
      }
    }

    for (const s of currentSales) {
      const ds = s.sale_date;
      if (!salesByDateMap[ds]) {
        salesByDateMap[ds] = { date: ds, revenue: 0, profit: 0, units: 0, transactions: 0 };
      }
      salesByDateMap[ds].revenue += Number(s.total_amount) || 0;
      salesByDateMap[ds].profit += Number(s.estimated_profit) || 0;
      salesByDateMap[ds].units += Number(s.quantity) || 0;
      salesByDateMap[ds].transactions += 1;
    }

    const salesOverTime = Object.values(salesByDateMap)
      .sort((a, b) => a.date.localeCompare(b.date))
      .map(item => ({
        ...item,
        revenue: Math.round(item.revenue * 100) / 100,
        profit: Math.round(item.profit * 100) / 100
      }));

    // 4. Product Analytics: Sales by Product
    const productStatsMap = {};
    for (const p of products) {
      productStatsMap[p.id] = {
        id: p.id,
        name: p.name,
        category: p.category,
        price: p.price,
        cost: p.cost,
        stock: p.stock,
        threshold: p.threshold,
        unitsSold: 0,
        revenue: 0,
        profit: 0,
        margin: p.price > 0 ? Math.round(((p.price - p.cost) / p.price) * 1000) / 10 : 0
      };
    }

    for (const s of currentSales) {
      if (s.product_id && productStatsMap[s.product_id]) {
        productStatsMap[s.product_id].unitsSold += Number(s.quantity) || 0;
        productStatsMap[s.product_id].revenue += Number(s.total_amount) || 0;
        productStatsMap[s.product_id].profit += Number(s.estimated_profit) || 0;
      }
    }

    const allProductStats = Object.values(productStatsMap).map(p => ({
      ...p,
      revenue: Math.round(p.revenue * 100) / 100,
      profit: Math.round(p.profit * 100) / 100
    }));

    // Sort to find top-selling and slow-moving products
    const topSellingByUnits = [...allProductStats].sort((a, b) => b.unitsSold - a.unitsSold);
    const topSellingByRevenue = [...allProductStats].sort((a, b) => b.revenue - a.revenue);
    const topByProfit = [...allProductStats].sort((a, b) => b.profit - a.profit);
    const slowMovingProducts = [...allProductStats].sort((a, b) => a.unitsSold - b.unitsSold);

    // 5. Customer Analytics
    const customerOrderCounts = {};
    let totalCustomerRevenue = 0;
    let customerSalesCount = 0;

    for (const s of currentSales) {
      if (s.customer_name && s.customer_name.trim() !== '') {
        const cName = s.customer_name.trim();
        customerOrderCounts[cName] = (customerOrderCounts[cName] || 0) + 1;
        totalCustomerRevenue += Number(s.total_amount) || 0;
        customerSalesCount++;
      }
    }

    const uniqueCustomers = Object.keys(customerOrderCounts);
    const repeatCustomers = uniqueCustomers.filter(c => customerOrderCounts[c] > 1);
    const hasCustomerData = uniqueCustomers.length > 0;
    const repeatCustomerRate = uniqueCustomers.length > 0
      ? Math.round((repeatCustomers.length / uniqueCustomers.length) * 1000) / 10
      : 0;
    const averageOrderValue = totalTransactions > 0
      ? Math.round((totalRevenue / totalTransactions) * 100) / 100
      : 0;

    // 6. Automated Nexora Insights Engine
    const insights = [];

    // Top Selling Insight
    if (topSellingByUnits.length > 0 && topSellingByUnits[0].unitsSold > 0) {
      insights.push({
        type: 'sales',
        title: 'Top-Selling Product',
        text: `Your highest-selling product this period is "${topSellingByUnits[0].name}" with ${topSellingByUnits[0].unitsSold} units sold.`,
        priority: 'high',
        icon: 'trophy'
      });
    }

    // Low Stock Alert Insight
    if (lowStockCount > 0 || outOfStockCount > 0) {
      const totalAlerts = lowStockCount + outOfStockCount;
      const names = lowStockItems.slice(0, 2).map(i => i.name).join(', ');
      insights.push({
        type: 'inventory',
        title: 'Inventory Attention Needed',
        text: `${totalAlerts} ${totalAlerts === 1 ? 'product is' : 'products are'} currently below their stock threshold (${names}${lowStockItems.length > 2 ? '...' : ''}).`,
        priority: 'urgent',
        icon: 'alert-triangle'
      });
    }

    // Trend Insight
    if (prevRevenue > 0) {
      if (revenueGrowth >= 0) {
        insights.push({
          type: 'trend',
          title: 'Positive Sales Trajectory',
          text: `Sales revenue increased by ${revenueGrowth}% compared with the previous period.`,
          priority: 'medium',
          icon: 'trending-up'
        });
      } else {
        insights.push({
          type: 'trend',
          title: 'Sales Adjustment Notice',
          text: `Sales revenue changed by ${revenueGrowth}% compared with the previous period. Consider reviewing slow-moving inventory.`,
          priority: 'medium',
          icon: 'trending-down'
        });
      }
    }

    // Profit Margin Comparison Insight
    if (allProductStats.length >= 2) {
      const sortedByMargin = [...allProductStats].sort((a, b) => b.margin - a.margin);
      const highestMargin = sortedByMargin[0];
      const lowestMargin = sortedByMargin[sortedByMargin.length - 1];
      if (highestMargin && lowestMargin && highestMargin.id !== lowestMargin.id && highestMargin.margin > lowestMargin.margin + 10) {
        insights.push({
          type: 'product',
          title: 'High-Margin Opportunity',
          text: `"${highestMargin.name}" delivers an estimated ${highestMargin.margin}% profit margin per unit, compared to ${lowestMargin.margin}% on "${lowestMargin.name}".`,
          priority: 'medium',
          icon: 'pie-chart'
        });
      }
    }

    return res.json({
      period,
      currency: req.business.currency || '₹ INR',
      kpis: {
        totalSales: totalTransactions,
        revenue: Math.round(totalRevenue * 100) / 100,
        estimatedProfit: Math.round(totalProfit * 100) / 100,
        unitsSold: totalUnits,
        lowStockItemsCount: lowStockCount + outOfStockCount,
        profitMargin: totalRevenue > 0 ? Math.round((totalProfit / totalRevenue) * 1000) / 10 : 0,
        averageOrderValue,
        growth: {
          revenue: revenueGrowth,
          profit: profitGrowth,
          transactions: transactionsGrowth
        }
      },
      charts: {
        salesOverTime,
        topSellingByUnits: topSellingByUnits.slice(0, 5),
        topSellingByRevenue: topSellingByRevenue.slice(0, 5),
        topByProfit: topByProfit.slice(0, 5),
        slowMoving: slowMovingProducts.slice(0, 5)
      },
      customerAnalytics: {
        hasCustomerData,
        uniqueCustomersCount: uniqueCustomers.length,
        repeatCustomersCount: repeatCustomers.length,
        repeatCustomerRate,
        averageOrderValue
      },
      insights
    });
  } catch (err) {
    console.error('Analytics overview error:', err);
    return res.status(500).json({ error: 'Failed to generate analytics overview.' });
  }
});

export default router;
