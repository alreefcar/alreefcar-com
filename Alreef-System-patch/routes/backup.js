/**
 * routes/backup.js
 * Al Reef Car Rental – Full Data Export (Backup)
 *
 * GET /api/backup   (الهيدر: X-Backup-Key: BACKUP_SECRET)
 *   يصدّر كل الـ collections الأساسية بقاعدة البيانات كملف JSON واحد.
 *   محمي بمفتاح سري (نفس فكرة CRON_SECRET) بدل JWT، لأن GitHub Actions
 *   يستدعيه دورياً بدون تسجيل دخول تفاعلي.
 *
 * ملاحظة أمان: passwordHash يُستبعد دائماً من نسخة الـ admins — حتى لو تسرّب
 * ملف الباك-أب، لا يمكن استخدامه لتسجيل الدخول.
 *
 * متغير البيئة المطلوب على Render:
 *   BACKUP_SECRET – مفتاح سري عشوائي (لا تستخدم نفس CRON_SECRET، أفضل مفتاح منفصل)
 */

'use strict';

const router = require('express').Router();
const crypto = require('crypto');
const { db }  = require('../models');

const COLLECTIONS = ['vehicles', 'bookings', 'settings', 'maintenanceRecords', 'admins'];

router.get('/', async (req, res) => {
  try {
    const expectedKey = process.env.BACKUP_SECRET;
    if (!expectedKey) {
      return res.status(500).json({ success: false, error: 'BACKUP_SECRET غير مضبوط على السيرفر' });
    }
    // المفتاح عبر الهيدر X-Backup-Key (الأفضل). ?key= ما زال مدعوماً مؤقتاً للـ workflow القديم.
    const provided = String(req.get('x-backup-key') || req.query.key || '');
    const a = Buffer.from(provided), b = Buffer.from(expectedKey);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return res.status(401).json({ success: false, error: 'مفتاح غير صحيح' });
    }

    const exportData = { exportedAt: new Date().toISOString(), collections: {} };

    for (const colName of COLLECTIONS) {
      const snap = await db.collection(colName).get();
      let docs = snap.docs.map(d => ({ id: d.id, ...d.data() }));

      // ── استبعاد الحقول الحساسة من admins قبل التصدير ──
      if (colName === 'admins') {
        docs = docs.map(({ passwordHash, ...safe }) => safe);
      }

      exportData.collections[colName] = docs;
    }

    exportData.counts = Object.fromEntries(
      Object.entries(exportData.collections).map(([k, v]) => [k, v.length])
    );

    res.json({ success: true, data: exportData });
  } catch (err) {
    console.error('[BACKUP] export error:', err);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

module.exports = router;
