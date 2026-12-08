import jwt from 'jsonwebtoken';
import { getDb } from './db.js';

const JWT_SECRET = process.env.JWT_SECRET || 'nexora-super-secret-key-2025';

export function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const db = getDb();
    const user = db.prepare(`SELECT id, email, full_name FROM users WHERE id = ?`).get(decoded.userId);
    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }

    // Get active business
    let business = null;
    if (decoded.businessId) {
      business = db.prepare(`SELECT * FROM businesses WHERE id = ? AND user_id = ?`).get(decoded.businessId, user.id);
    }
    if (!business) {
      // Find default business
      business = db.prepare(`SELECT * FROM businesses WHERE user_id = ? ORDER BY id ASC LIMIT 1`).get(user.id);
    }

    req.user = user;
    req.business = business;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

export function generateToken(userId, businessId) {
  return jwt.sign({ userId, businessId }, JWT_SECRET, { expiresIn: '7d' });
}
