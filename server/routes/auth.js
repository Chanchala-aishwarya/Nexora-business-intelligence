import express from 'express';
import bcrypt from 'bcryptjs';
import { getDb } from '../db.js';
import { authenticate, generateToken } from '../authMiddleware.js';
import { seedDemoData } from '../seed.js';

const router = express.Router();

// Register new user
router.post('/register', (req, res) => {
  try {
    const { email, password, fullName } = req.body;
    if (!email || !password || !fullName) {
      return res.status(400).json({ error: 'Please provide email, password, and your name.' });
    }

    const db = getDb();
    const existing = db.prepare(`SELECT id FROM users WHERE email = ?`).get(email.toLowerCase().trim());
    if (existing) {
      return res.status(400).json({ error: 'An account with this email already exists.' });
    }

    const salt = bcrypt.genSaltSync(10);
    const hash = bcrypt.hashSync(password, salt);

    const userInsert = db.prepare(`
      INSERT INTO users (email, password_hash, full_name)
      VALUES (?, ?, ?)
    `);
    const userResult = userInsert.run(email.toLowerCase().trim(), hash, fullName.trim());
    const userId = Number(userResult.lastInsertRowid);

    // Create initial business record pending onboarding
    const bizInsert = db.prepare(`
      INSERT INTO businesses (user_id, name, category, channel, currency, default_threshold, is_demo, onboarding_completed)
      VALUES (?, ?, 'Other', 'Other', '₹ INR', 5, 0, 0)
    `);
    const bizResult = bizInsert.run(userId, `${fullName.trim()}'s Business`);
    const businessId = Number(bizResult.lastInsertRowid);

    const business = db.prepare(`SELECT * FROM businesses WHERE id = ?`).get(businessId);
    const token = generateToken(userId, businessId);

    return res.status(201).json({
      token,
      user: { id: userId, email: email.toLowerCase().trim(), fullName: fullName.trim() },
      business
    });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ error: 'Internal server error during registration.' });
  }
});

// Login
router.post('/login', (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Please provide email and password.' });
    }

    const db = getDb();
    const user = db.prepare(`SELECT * FROM users WHERE email = ?`).get(email.toLowerCase().trim());
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const valid = bcrypt.compareSync(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const business = db.prepare(`SELECT * FROM businesses WHERE user_id = ? ORDER BY id ASC LIMIT 1`).get(user.id);
    const token = generateToken(user.id, business?.id);

    return res.json({
      token,
      user: { id: user.id, email: user.email, fullName: user.full_name },
      business
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Internal server error during login.' });
  }
});

// Demo Account Instant Access
router.post('/demo', (req, res) => {
  try {
    const db = getDb();
    const demoEmail = 'demo@nexora.app';
    let user = db.prepare(`SELECT * FROM users WHERE email = ?`).get(demoEmail);

    let userId;
    if (!user) {
      const salt = bcrypt.genSaltSync(10);
      const hash = bcrypt.hashSync('demo1234', salt);
      const userRes = db.prepare(`
        INSERT INTO users (email, password_hash, full_name)
        VALUES (?, ?, 'Bloom & Knot Demo Owner')
      `).run(demoEmail, hash);
      userId = Number(userRes.lastInsertRowid);
      user = { id: userId, email: demoEmail, full_name: 'Bloom & Knot Demo Owner' };
    } else {
      userId = user.id;
    }

    // Check if demo business exists or needs re-seed
    let business = db.prepare(`SELECT * FROM businesses WHERE user_id = ? AND is_demo = 1`).get(userId);
    let businessId;
    if (!business) {
      businessId = seedDemoData(userId);
      business = db.prepare(`SELECT * FROM businesses WHERE id = ?`).get(businessId);
    } else {
      businessId = business.id;
      // Check product count; if 0, seed
      const pCount = db.prepare(`SELECT COUNT(*) as count FROM products WHERE business_id = ?`).get(businessId);
      if (pCount.count === 0) {
        seedDemoData(userId, businessId);
        business = db.prepare(`SELECT * FROM businesses WHERE id = ?`).get(businessId);
      }
    }

    const token = generateToken(userId, businessId);
    return res.json({
      token,
      user: { id: user.id, email: user.email, fullName: user.full_name },
      business
    });
  } catch (err) {
    console.error('Demo login error:', err);
    return res.status(500).json({ error: 'Failed to initialize demo account.' });
  }
});

// Current User & Business Info
router.get('/me', authenticate, (req, res) => {
  return res.json({
    user: req.user,
    business: req.business
  });
});

// Password Reset Simulation
router.post('/reset-password', (req, res) => {
  try {
    const { email, newPassword } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'Email address is required.' });
    }

    const db = getDb();
    const user = db.prepare(`SELECT * FROM users WHERE email = ?`).get(email.toLowerCase().trim());
    if (!user) {
      // Return success for security obfuscation or friendly message
      return res.json({ message: 'If an account exists with this email, password update instructions have been processed.' });
    }

    if (newPassword) {
      const salt = bcrypt.genSaltSync(10);
      const hash = bcrypt.hashSync(newPassword, salt);
      db.prepare(`UPDATE users SET password_hash = ? WHERE id = ?`).run(hash, user.id);
      return res.json({ message: 'Password has been successfully updated. You can now login.' });
    }

    return res.json({ message: 'Password reset link sent to your email.' });
  } catch (err) {
    console.error('Password reset error:', err);
    return res.status(500).json({ error: 'Failed to reset password.' });
  }
});

export default router;
