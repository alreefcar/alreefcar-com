/**
 * routes/auth.js
 * POST /api/auth/login
 * GET  /api/auth/me
 */

const router  = require('express').Router();
const jwt     = require('jsonwebtoken');
const bcrypt  = require('bcryptjs');
const { db }  = require('../models');
const { requireAuth } = require('../middleware/auth');

const SECRET    = require('../config/jwtSecret');
const TOKEN_TTL = '24h';

// ── POST /api/auth/login ──────────────────────────────────────────────────────
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ success: false, error: 'Username and password are required' });
    }

    // Admin users stored in "admins" collection; doc ID = username
    const adminSnap = await db.collection('admins').doc(username.toLowerCase().trim()).get();

    if (!adminSnap.exists) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    const adminData = adminSnap.data();
    const valid     = await bcrypt.compare(password, adminData.passwordHash);

    if (!valid) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    // Update lastLogin timestamp
    await adminSnap.ref.update({ lastLogin: new Date().toISOString() });

    const token = jwt.sign(
      { id: adminSnap.id, username: adminData.username || adminSnap.id, role: adminData.role },
      SECRET,
      { expiresIn: TOKEN_TTL }
    );

    res.json({
      success: true,
      token,
      user: {
        id:       adminSnap.id,
        username: adminData.username || adminSnap.id,
        role:     adminData.role
      }
    });

  } catch (err) {
    console.error('[AUTH] Login error:', err);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// ── GET /api/auth/me ──────────────────────────────────────────────────────────
router.get('/me', requireAuth, async (req, res) => {
  try {
    const adminSnap = await db.collection('admins').doc(req.admin.id).get();

    if (!adminSnap.exists) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    const { passwordHash, ...safeData } = adminSnap.data();
    res.json({ success: true, user: { id: adminSnap.id, ...safeData } });
  } catch (err) {
    console.error('[AUTH] /me error:', err);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

module.exports = router;
