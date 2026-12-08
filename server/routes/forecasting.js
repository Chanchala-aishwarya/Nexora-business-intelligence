import express from 'express';
import { getDb } from '../db.js';
import { authenticate } from '../authMiddleware.js';

const router = express.Router();

router.get('/', authenticate, (req, res) => {
  try {
    const db = getDb();
    const businessId = req.business.id;

    const products = db.prepare(`
      SELECT * FROM products WHERE business_id = ? ORDER BY name ASC
    `).all(businessId);

    // Sales over the last 60 days
    const sixtyDaysAgo = new Date();
    sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60);
    const dateStr = sixtyDaysAgo.toISOString().split('T')[0];

    const sales = db.prepare(`
      SELECT * FROM sales 
      WHERE business_id = ? AND sale_date >= ?
      ORDER BY sale_date ASC
    `).all(businessId, dateStr);

    const forecasts = [];

    for (const p of products) {
      const productSales = sales.filter(s => s.product_id === p.id);
      const totalUnitsSold = productSales.reduce((acc, s) => acc + (Number(s.quantity) || 0), 0);
      const transactionCount = productSales.length;

      // Determine date range span of sales
      let daysSpan = 1;
      if (productSales.length > 0) {
        const firstDate = new Date(productSales[0].sale_date);
        const lastDate = new Date(productSales[productSales.length - 1].sale_date);
        daysSpan = Math.max(7, Math.round((lastDate - firstDate) / (1000 * 60 * 60 * 24)) + 1);
      }

      // Check threshold for meaningful forecast: at least 3 transactions
      if (transactionCount < 3 || totalUnitsSold < 3) {
        forecasts.push({
          productId: p.id,
          productName: p.name,
          category: p.category,
          currentStock: p.stock,
          threshold: p.threshold,
          status: 'insufficient_data',
          historicalSales: `${totalUnitsSold} unit${totalUnitsSold === 1 ? '' : 's'} (${transactionCount} transaction${transactionCount === 1 ? '' : 's'})`,
          forecastPeriod: 'Next 7 Days',
          estimatedDemand: 'Insufficient historical data',
          minEstimatedUnits: null,
          maxEstimatedUnits: null,
          daysOfStockRemaining: null,
          dataUsed: 'Requires at least 3 historical sales transactions across multiple days.',
          limitations: 'Statistical projections require a baseline transaction frequency to prevent misleading estimates.',
          message: 'More historical sales data is required to generate a meaningful forecast.'
        });
      } else {
        // Average weekly sales velocity
        const weeks = Math.max(1, daysSpan / 7);
        const weeklyVelocity = totalUnitsSold / weeks;
        const dailyVelocity = totalUnitsSold / daysSpan;

        // Estimated next 7 days demand range (with 15-25% variance corridor)
        const baseEstimate = Math.round(weeklyVelocity * 10) / 10;
        const minDemand = Math.max(1, Math.floor(weeklyVelocity * 0.85));
        const maxDemand = Math.max(minDemand + 1, Math.ceil(weeklyVelocity * 1.25));

        // Estimated days until stockout
        const daysRemaining = dailyVelocity > 0 ? Math.round((p.stock / dailyVelocity) * 10) / 10 : 999;

        forecasts.push({
          productId: p.id,
          productName: p.name,
          category: p.category,
          currentStock: p.stock,
          threshold: p.threshold,
          status: 'active',
          historicalSales: `Historical average: ${baseEstimate} units/week (${totalUnitsSold} units across ${daysSpan} days)`,
          forecastPeriod: 'Next 7 Days',
          estimatedDemand: `${minDemand}–${maxDemand} units`,
          minEstimatedUnits: minDemand,
          maxEstimatedUnits: maxDemand,
          daysOfStockRemaining: daysRemaining,
          stockoutRisk: daysRemaining <= 7 ? 'high' : (daysRemaining <= 14 ? 'medium' : 'low'),
          dataUsed: `Derived from ${transactionCount} recorded transactions over the past ${daysSpan} days.`,
          limitations: 'Estimated forecast based on recent sales velocity. External market factors, promotions, holidays, and competitor pricing are not included. Intended for decision support only.',
          message: null
        });
      }
    }

    return res.json({
      forecasts,
      overallSummary: {
        totalForecastableProducts: forecasts.filter(f => f.status === 'active').length,
        insufficientDataProducts: forecasts.filter(f => f.status === 'insufficient_data').length,
        atRiskCount: forecasts.filter(f => f.stockoutRisk === 'high').length
      },
      disclaimer: 'Nexora demand forecasting generates estimates based on historical sales run-rates. Forecasts are decision support tools, not guaranteed sales predictions.'
    });
  } catch (err) {
    console.error('Forecasting error:', err);
    return res.status(500).json({ error: 'Failed to generate demand forecasts.' });
  }
});

export default router;
