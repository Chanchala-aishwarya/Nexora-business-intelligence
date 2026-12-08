import express from 'express';
import { getDb } from '../db.js';
import { authenticate } from '../authMiddleware.js';
import { seedDemoData } from '../seed.js';

const router = express.Router();

// Get active business
router.get('/', authenticate, (req, res) => {
  if (!req.business) {
    return res.status(404).json({ error: 'No business found for this account.' });
  }
  return res.json({ business: req.business });
});

// Complete onboarding
router.put('/onboarding', authenticate, (req, res) => {
  try {
    const { name, category, channel, currency } = req.body;
    if (!name) {
      return res.status(400).json({ error: 'Business name is required.' });
    }

    const db = getDb();
    const validCategory = category || 'Other';
    const validChannel = channel || 'Other';
    const validCurrency = currency || '₹ INR';

    db.prepare(`
      UPDATE businesses
      SET name = ?, category = ?, channel = ?, currency = ?, onboarding_completed = 1, updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND user_id = ?
    `).run(name.trim(), validCategory, validChannel, validCurrency, req.business.id, req.user.id);

    const updated = db.prepare(`SELECT * FROM businesses WHERE id = ?`).get(req.business.id);
    return res.json({ business: updated, message: 'Onboarding completed successfully.' });
  } catch (err) {
    console.error('Onboarding error:', err);
    return res.status(500).json({ error: 'Failed to complete onboarding.' });
  }
});

// Update settings
router.put('/settings', authenticate, (req, res) => {
  try {
    const { name, category, channel, currency, default_threshold } = req.body;
    const db = getDb();

    db.prepare(`
      UPDATE businesses
      SET name = COALESCE(?, name),
          category = COALESCE(?, category),
          channel = COALESCE(?, channel),
          currency = COALESCE(?, currency),
          default_threshold = COALESCE(?, default_threshold),
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND user_id = ?
    `).run(
      name ? name.trim() : null,
      category || null,
      channel || null,
      currency || null,
      default_threshold !== undefined ? Number(default_threshold) : null,
      req.business.id,
      req.user.id
    );

    const updated = db.prepare(`SELECT * FROM businesses WHERE id = ?`).get(req.business.id);
    return res.json({ business: updated, message: 'Settings updated successfully.' });
  } catch (err) {
    console.error('Settings update error:', err);
    return res.status(500).json({ error: 'Failed to update settings.' });
  }
});

// Reset business data (clears products & sales)
router.post('/reset', authenticate, (req, res) => {
  try {
    const db = getDb();
    db.prepare(`DELETE FROM sales WHERE business_id = ?`).run(req.business.id);
    db.prepare(`DELETE FROM products WHERE business_id = ?`).run(req.business.id);
    db.prepare(`DELETE FROM ai_messages WHERE business_id = ?`).run(req.business.id);
    db.prepare(`UPDATE businesses SET is_demo = 0 WHERE id = ?`).run(req.business.id);

    const updated = db.prepare(`SELECT * FROM businesses WHERE id = ?`).get(req.business.id);
    return res.json({ business: updated, message: 'All business data has been reset to an empty state.' });
  } catch (err) {
    console.error('Reset business error:', err);
    return res.status(500).json({ error: 'Failed to reset business data.' });
  }
});

// Reload Demo Data (Bloom & Knot)
router.post('/seed-demo', authenticate, (req, res) => {
  try {
    seedDemoData(req.user.id, req.business.id);
    const db = getDb();
    const updated = db.prepare(`SELECT * FROM businesses WHERE id = ?`).get(req.business.id);
    return res.json({ business: updated, message: 'Loaded Bloom & Knot demo dataset successfully.' });
  } catch (err) {
    console.error('Seed demo error:', err);
    return res.status(500).json({ error: 'Failed to seed demo data.' });
  }
});

export default router;
