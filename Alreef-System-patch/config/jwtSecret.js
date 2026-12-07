/**
 * config/jwtSecret.js
 * مصدر واحد لسر JWT. لا توجد قيمة افتراضية معروفة: إذا لم يُضبط JWT_SECRET
 * يُولَّد سر عشوائي عند كل تشغيل (لا يمكن تزوير التوكنات، لكن الجلسات تنتهي
 * عند إعادة التشغيل). اضبط JWT_SECRET على Cloud Run دائماً.
 */
'use strict';
const crypto = require('crypto');

let secret = process.env.JWT_SECRET;
if (!secret) {
  secret = crypto.randomBytes(48).toString('hex');
  console.warn('[SECURITY] JWT_SECRET غير مضبوط — تم توليد سر مؤقت. اضبط JWT_SECRET على Cloud Run.');
}
module.exports = secret;
