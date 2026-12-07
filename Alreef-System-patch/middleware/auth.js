/**
 * middleware/auth.js
 * JWT authentication middleware for admin routes
 */

const jwt = require('jsonwebtoken');

const SECRET = require('../config/jwtSecret');

/**
 * requireAuth – verifies Bearer token in Authorization header
 * Attaches decoded payload to req.admin
 */
function requireAuth(req, res, next) {
  const header = req.headers['authorization'] || '';
  const token  = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ success: false, error: 'Authentication required' });
  }

  try {
    const payload = jwt.verify(token, SECRET);
    req.admin = payload;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, error: 'Token expired, please login again' });
    }
    return res.status(401).json({ success: false, error: 'Invalid token' });
  }
}

/**
 * requireRole – factory that restricts to specific roles
 */
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.admin || !roles.includes(req.admin.role)) {
      return res.status(403).json({ success: false, error: 'Insufficient permissions' });
    }
    next();
  };
}

/**
 * otaAuth – مصادقة واجهة المنصات (/api/v1) بمفتاح API في الـ header فقط.
 *
 * - المفتاح يُرسل في:  X-API-Key: <key>   أو   Authorization: Bearer <key>
 *   (لم يعد مقبولًا في الرابط ?apikey= لأن الروابط تُسجَّل في اللوجز).
 * - يدعم مفتاحًا لكل منصة عبر OTA_API_KEYS="discovercars:KEY1,rentalcars:KEY2"
 *   فيُعرف مصدر كل حجز ويمكن إلغاء مفتاح منصة واحدة دون غيرها.
 *   ويبقى OTA_API_KEY (مفتاح واحد) مدعومًا باسم قناة "partner".
 * - آمن افتراضيًا: إذا لم يُضبط أي مفتاح، تُرفض الطلبات (503) ولا يُفتح الوصول للجميع.
 *   الوصول المفتوح فقط عند NODE_ENV=development للتجربة المحلية.
 */
const crypto = require('crypto');

function parseOtaKeys() {
  const keys = []; // [{ key, channel }]
  const multi = process.env.OTA_API_KEYS || '';
  for (const part of multi.split(',')) {
    const i = part.indexOf(':');
    if (i <= 0) continue;
    const channel = part.slice(0, i).trim().toLowerCase();
    const key     = part.slice(i + 1).trim();
    if (channel && key) keys.push({ key, channel });
  }
  const single = process.env.OTA_API_KEY;
  if (single && single !== 'your_ota_partner_api_key_here') {
    keys.push({ key: single, channel: 'partner' });
  }
  return keys;
}

function safeEqual(a, b) {
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

function otaAuth(req, res, next) {
  const keys = parseOtaKeys();

  if (keys.length === 0) {
    if (process.env.NODE_ENV === 'development') {
      req.otaChannel = 'dev';
      return next();
    }
    return res.status(503).json({
      success: false,
      code:    'OTA_NOT_CONFIGURED',
      error:   'OTA API is not configured'
    });
  }

  const authz    = req.headers['authorization'] || '';
  const bearer   = authz.startsWith('Bearer ') ? authz.slice(7) : '';
  const provided = String(req.headers['x-api-key'] || bearer || '');

  const match = provided ? keys.find(k => safeEqual(provided, k.key)) : null;
  if (!match) {
    return res.status(401).json({
      success: false,
      code:    'INVALID_API_KEY',
      error:   'Invalid or missing API key'
    });
  }

  req.otaChannel = match.channel;
  next();
}

// الاسم القديم محفوظ للتوافق
const optionalOtaKey = otaAuth;

/**
 * verifyAdminToken – يتحقق فعليًا من صلاحية JWT دون رفض الطلب إن لم يوجد.
 * يُستخدم في مسارات عامة (مثل POST /api/bookings) لمعرفة هل الطلب فعليًا
 * صادر من أدمن موثّق (وليس فقط وجود هيدر Authorization مزيف).
 * يرجع true فقط إذا كان التوكن موجودًا وصالحًا فعليًا.
 */
function verifyAdminToken(req) {
  const header = req.headers['authorization'] || '';
  const token  = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return false;
  try {
    jwt.verify(token, SECRET);
    return true;
  } catch {
    return false;
  }
}

module.exports = { requireAuth, requireRole, optionalOtaKey, otaAuth, verifyAdminToken };
