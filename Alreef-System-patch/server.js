/**
 * server.js
 * Al Reef Car Rental – Main Express Server (Firebase Firestore edition)
 *
 * Start:
 *   node server.js           (production)
 *   npm run dev              (development with nodemon)
 *
 * First-run setup:
 *   cp .env.example .env     (edit JWT_SECRET, PORT, etc.)
 *   ➜ The fleet, settings and admin user are seeded automatically on first run.
 *      No manual seed step needed.
 */

require('dotenv').config();

const express   = require('express');
const cors      = require('cors');
const helmet    = require('helmet');
const morgan    = require('morgan');
const rateLimit = require('express-rate-limit');
const path      = require('path');

// ─── Firestore initializer (also runs auto-seed) ─────────────────────────────
const { db, seedIfEmpty } = require('./models');

// ─── Route modules ────────────────────────────────────────────────────────────
const authRoutes     = require('./routes/auth');
const { requireAuth } = require('./middleware/auth');
const vehicleRoutes  = require('./routes/vehicles');
const bookingRoutes  = require('./routes/bookings');
const customerRoutes = require('./routes/customers');
const settingsRoutes = require('./routes/settings');
const otaRoutes      = require('./routes/ota');
const cronRoutes     = require('./routes/cron');
const maintenanceRoutes = require('./routes/maintenance');
const backupRoutes   = require('./routes/backup');
const contractRoutes = require('./routes/contracts');
const scanRoutes     = require('./routes/scan');

const app  = express();
const PORT = process.env.PORT || 3000;

// ─── Trust proxy (مطلوب على Render/أي استضافة تعمل خلف reverse proxy) ────────
// بدون هذا، express-rate-limit يرمي خطأ ERR_ERL_UNEXPECTED_X_FORWARDED_FOR
// لأن Render يضيف هيدر X-Forwarded-For ولا يثق به Express تلقائيًا.
// القيمة 1 تعني: الوثوق بأول بروكسي فقط (طبقة Render) — أأمن من true (الوثوق بالجميع).
app.set('trust proxy', 1);

// ─── Security headers ─────────────────────────────────────────────────────────
// ملاحظة: CSP مفعّل الآن (كان معطّلاً سابقاً). لا يزال يسمح بـ 'unsafe-inline'
// للسكربتات لأن admin.html يعتمد على onclick="" inline بكثرة — تعطيل هذا بالكامل
// يتطلب إعادة كتابة admin.html لاستخدام addEventListener بدل inline handlers
// (خارج نطاق هذا التعديل). لكن حتى مع 'unsafe-inline'، الـ CSP الحالي يمنع تحميل
// أي سكربت أو اتصال شبكة من نطاق غير مصرّح به — وهذا يقلل أثر أي XSS يحصل مستقبلاً
// (مثلاً يمنع exfiltration للتوكن عبر إرساله لدومين خارجي).
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc:     ["'self'", "'unsafe-inline'", "'wasm-unsafe-eval'"],   // wasm-unsafe-eval: محرك OCR المحلي (Tesseract)
      workerSrc:     ["'self'", 'blob:'],
      // ── script-src-attr / style-src-attr (CSP Level 3) ──────────────────
      // توجيهات منفصلة عن scriptSrc/styleSrc، تتحكم تحديدًا بسمات inline
      // مثل onclick="" و style="" المستخدمة بكثرة في admin.html.
      // بدونها، helmet يفرض الافتراضي 'none' ويحجب كل onclick بالصفحة
      // (هذا كان سبب فشل تسجيل الدخول باللوحة).
      scriptSrcAttr: ["'unsafe-inline'"],
      styleSrcAttr:  ["'unsafe-inline'"],
      styleSrc:   ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com', 'https://cdnjs.cloudflare.com'],
      fontSrc:    ["'self'", 'https://fonts.gstatic.com', 'https://cdnjs.cloudflare.com'],
      imgSrc:     ["'self'", 'data:', 'https://placehold.co', 'https://cdn.jsdelivr.net'],
      connectSrc: ["'self'"],
      objectSrc:  ["'none'"],
      baseUri:    ["'self'"],
      frameAncestors: ["'none'"]
    }
  },
  crossOriginEmbedderPolicy: false
}));

// ─── CORS ─────────────────────────────────────────────────────────────────────
// تنبيه أمني (تم إصلاحه): النسخة السابقة كانت تستخدم origin.startsWith(o)،
// وهذا يسمح بتمرير origin مزوّر مثل "https://alreefcar.github.io.evil.com"
// لأنه يبدأ فعلاً بنفس نص الـ origin المسموح. الإصلاح: مطابقة تامة (===) فقط.
// المواقع المسموح لها دائماً (تطابق تام). يمكن إضافة المزيد عبر ALLOWED_ORIGINS (مفصولة بفاصلة).
const DEFAULT_ORIGINS = [
  'https://alreefcar.github.io',   // الموقع القديم
  'https://alreefcar.com',         // الموقع الجديد
  'https://www.alreefcar.com'
];
const envOrigins = (process.env.ALLOWED_ORIGINS || '')
  .split(',').map(o => o.trim().replace(/\/$/, '')).filter(Boolean);
const allowedOrigins = [...new Set([...DEFAULT_ORIGINS, ...envOrigins])];

app.use(cors({
  origin: (origin, cb) => {
    // لا origin (مثل curl/Postman أو نفس الأصل) → يُسمح دائماً
    if (!origin) return cb(null, true);

    if (allowedOrigins.includes(origin)) return cb(null, true);

    // التطوير المحلي فقط
    if (process.env.NODE_ENV !== 'production' && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
      return cb(null, true);
    }
    cb(new Error(`CORS policy: origin ${origin} not allowed`));
  },
  methods:        ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-API-Key'],
  credentials:    true
}));

// ─── Body parsing ─────────────────────────────────────────────────────────────
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

// ─── Logging ──────────────────────────────────────────────────────────────────
// الروابط تُسجَّل في اللوجز، وبعض المسارات (cron/backup) تستقبل مفتاحًا في الرابط.
// نخفي قيم المفاتيح من اللوج حتى لا تظهر في Cloud Run / Render logs.
morgan.token('safe-url', (req) =>
  String(req.originalUrl || req.url).replace(
    /([?&](?:key|apikey|api_key|token|secret)=)[^&]*/gi,
    '$1[REDACTED]'
  )
);
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('[:date[clf]] :method :safe-url :status :response-time ms'));
}

// ─── Rate limiting ────────────────────────────────────────────────────────────
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, max: 20,
  message: { success: false, error: 'Too many login attempts, try again later.' }
});
const apiLimiter = rateLimit({
  windowMs: 60 * 1000, max: 120,
  message: { success: false, error: 'Rate limit exceeded.' }
});
const otaLimiter = rateLimit({
  windowMs: 60 * 1000, max: 300,
  message: { success: false, error: 'OTA rate limit exceeded.' }
});

// ─── Static files (admin dashboard & frontend) ────────────────────────────────
app.use('/vendor', express.static(path.join(__dirname, 'public', 'vendor'), { maxAge: '30d', immutable: true }));
app.use(express.static(path.join(__dirname, 'public')));

// ─── API Routes ───────────────────────────────────────────────────────────────
app.use('/api/auth',     authLimiter, authRoutes);
app.use('/api/vehicles', apiLimiter,  vehicleRoutes);
app.use('/api/bookings', apiLimiter,  bookingRoutes);
app.use('/api/customers', apiLimiter, customerRoutes);
app.use('/api/settings', apiLimiter,  settingsRoutes);
app.use('/api/v1',       otaLimiter,  otaRoutes);
app.use('/api/cron',      apiLimiter,  cronRoutes);
app.use('/api/maintenance', apiLimiter, maintenanceRoutes);
app.use('/api/backup',    apiLimiter,  backupRoutes);
app.use('/api/contracts', apiLimiter,  contractRoutes);
app.use('/api/scan',      apiLimiter,  scanRoutes);

// ─── Health check ─────────────────────────────────────────────────────────────
app.get('/health', async (req, res) => {
  let dbStatus = 'unknown';
  try {
    await db.collection('settings').doc('singleton').get();
    dbStatus = 'connected';
  } catch {
    dbStatus = 'error';
  }

  res.json({
    status:  'ok',
    service: 'Al Reef Car Rental API',
    version: '2.0.0',
    db:      dbStatus,
    uptime:  Math.floor(process.uptime()) + 's',
    time:    new Date().toISOString()
  });
});


// ── DEBUG (محمي بصلاحية أدمن فقط): تشخيص إعدادات Firebase دون كشف بيانات حساسة كاملة ──
app.get('/debug-firebase', requireAuth, (req, res) => {
  try {
    const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON || '';
    if (!raw) return res.json({ error: 'FIREBASE_SERVICE_ACCOUNT_JSON is empty' });
    const parsed = JSON.parse(raw);
    res.json({
      key_id:   parsed.private_key_id || 'NOT FOUND',
      email:    parsed.client_email   || 'NOT FOUND',
      project:  parsed.project_id     || 'NOT FOUND',
      json_length: raw.length
      // ملاحظة: تم حذف عرض أي جزء من private_key نهائياً، حتى للأدمن، تجنباً لأي تسريب عرضي (لقطة شاشة، لوج، إلخ)
    });
  } catch (e) {
    res.json({ parse_error: e.message });
  }
});

// ─── API root info ─────────────────────────────────────────────────────────────
app.get('/api', (req, res) => {
  const base = process.env.BASE_URL || `http://localhost:${PORT}`;
  res.json({
    service: 'Al Reef Car Rental – REST API (Firestore)',
    version: '2.0',
    endpoints: {
      health:   `${base}/health`,
      auth:     { login: `POST ${base}/api/auth/login`, me: `GET ${base}/api/auth/me` },
      vehicles: {
        list:         `GET    ${base}/api/vehicles`,
        single:       `GET    ${base}/api/vehicles/:slug`,
        create:       `POST   ${base}/api/vehicles     [admin]`,
        update:       `PUT    ${base}/api/vehicles/:slug [admin]`,
        delete:       `DELETE ${base}/api/vehicles/:slug [admin]`,
        availability: `PATCH  ${base}/api/vehicles/:slug/availability [admin]`
      },
      bookings: {
        submit: `POST   ${base}/api/bookings`,
        list:   `GET    ${base}/api/bookings     [admin]`,
        single: `GET    ${base}/api/bookings/:ref [admin]`,
        update: `PUT    ${base}/api/bookings/:ref [admin]`,
        cancel: `DELETE ${base}/api/bookings/:ref [admin]`
      },
      contracts: {
        report: `GET ${base}/api/contracts?from=&to=&dateField=pickup|dropoff|created&statuses=contracts|nocancel|all [admin]`,
        export: `GET ${base}/api/contracts/export?from=&to= [admin] (.xlsx)`
      },
      settings: { get: `GET ${base}/api/settings`, update: `PUT ${base}/api/settings [admin]` },
      maintenance: {
        oilStatus:    `GET    ${base}/api/maintenance/oil-status [admin]`,
        odometer:     `PATCH  ${base}/api/maintenance/vehicles/:slug/odometer [admin]`,
        oilChange:    `POST   ${base}/api/maintenance/oil-change [admin]`,
        records:      `GET    ${base}/api/maintenance/records [admin]`,
        createRecord: `POST   ${base}/api/maintenance/records [admin]`,
        updateRecord: `PUT    ${base}/api/maintenance/records/:id [admin]`,
        deleteRecord: `DELETE ${base}/api/maintenance/records/:id [admin]`
      },
      ota: {
        fleet:        `GET  ${base}/api/v1/fleet`,
        fleetSingle:  `GET  ${base}/api/v1/fleet/:slug`,
        availability: `GET  ${base}/api/v1/availability?check_in=YYYY-MM-DD&check_out=YYYY-MM-DD`,
        rates:        `GET  ${base}/api/v1/rates`,
        supplier:     `GET  ${base}/api/v1/supplier`,
        reservations: `POST ${base}/api/v1/reservations`
      }
    }
  });
});
// مسار آمن ونظيف لفتح الملف
app.get('/contract.html', (req, res) => {
    const path = require('path');
    res.sendFile(path.join(__dirname, 'contract.html'));
});
// ─── SPA fallback for /admin ──────────────────────────────────────────────────
app.get('/admin*', (req, res) => {
  res.sendFile(path.join(__dirname, 'admin.html'));
});

// ─── 404 ──────────────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, error: `Route not found: ${req.method} ${req.path}` });
});

// ─── Global error handler ─────────────────────────────────────────────────────
app.use((err, req, res, _next) => {
  if (err.message?.includes('CORS')) {
    return res.status(403).json({ success: false, error: err.message });
  }
  console.error('[SERVER ERROR]', err);
  res.status(500).json({ success: false, error: 'Internal server error' });
});

// ─── Start server ─────────────────────────────────────────────────────────────
function start() {
  app.listen(PORT, () => {
    console.log(`🚗 Al Reef Car Rental API  (Firestore)`);
    console.log(`    Running on: http://localhost:${PORT}`);
    console.log(`    API index:  http://localhost:${PORT}/api`);
    console.log(`    OTA fleet:  http://localhost:${PORT}/api/v1/fleet`);
    console.log(`    Admin UI:   http://localhost:${PORT}/admin\n`);
  });

  // شغلي seedIfEmpty بالخلفية بدون ما توقفي فتح البورت
  seedIfEmpty().catch(err => {
    console.error('⚠️  seedIfEmpty error (non-fatal):', err.message);
  });
}
start();
module.exports = app;
