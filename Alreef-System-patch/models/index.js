/**
 * models/index.js
 * Al Reef Car Rental – Firebase Firestore Initializer + Auto-Seed
 *
 * Exports:
 *   db           – Firestore instance (use db.collection('vehicles') etc.)
 *   seedIfEmpty  – called by server.js on startup; populates fleet if empty
 */

const admin = require('firebase-admin');
let db;

if (!admin.apps.length) {
  let credential;
  let projectId;

  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    // Production (Render): key is stored as an env variable
    const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
    credential = admin.credential.cert(serviceAccount);
    projectId = serviceAccount.project_id;
  } else if (
    process.env.FIREBASE_PRIVATE_KEY &&
    process.env.FIREBASE_CLIENT_EMAIL &&
    process.env.FIREBASE_PROJECT_ID
  ) {
    credential = admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n')
    });
    projectId = process.env.FIREBASE_PROJECT_ID;
  } else if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    try {
      const saData = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
      credential = admin.credential.cert(saData);
      projectId = saData.project_id;
    } catch (e) {
      console.error("❌ Error parsing FIREBASE_SERVICE_ACCOUNT_JSON:", e.message);
    }
  } else {
    try {
      const path = require('path');
      const keyPath = process.env.FIREBASE_KEY_PATH || path.resolve(__dirname, '..', 'firebase-key.json');
      credential = admin.credential.cert(require(keyPath));
      projectId = "database-booking-c7e7e";
    } catch (err) {
      console.error("❌ Missing all Firebase configuration methods!");
      process.exit(1);
    }
  }

  // تهيئة التطبيق بناءً على الإعدادات المتوفرة
  admin.initializeApp({
    credential,
    projectId
  });
}

db = admin.firestore();
db.settings({
  ignoreUndefinedProperties: true,
  databaseId: process.env.FIRESTORE_DATABASE_ID || '(default)',
  preferRest: true
});

// ─── Seed Data ────────────────────────────────────────────────────────────────

const CDN = 'https://cdn.jsdelivr.net/gh/alreefcar/alreefcar.github.io@main/';

const FLEET_SEED = [
  // ── Toyota Corolla Blue (2024 Hybrid) ──────────────────────────────────────
  {
    slug: 'corolla-blue',
    nameAr: 'تويوتا كورولا (أزرق)',
    nameEn: 'Toyota Corolla (Blue)',
    descAr: 'أداء هجين ممتاز واستهلاك وقود منخفض جدًا.',
    descEn: 'Excellent hybrid performance and very low fuel consumption.',
    badgeAr: '2024 هايبرد',
    badgeEn: '2024 HYBRID',
    year: 2024,
    category: 'small-sedan',
    colorKey: 'blue',
    coverImage: CDN + 'cover/toyota-corolla-blue.webp',
    galleryImages: [
      { url: CDN + 'small/toyota-corolla-blue-side.webp',  altText: 'Toyota Corolla Blue Side',  viewEn: 'Side View',  viewAr: 'جانبي' },
      { url: CDN + 'small/toyota-corolla-blue-front.webp', altText: 'Toyota Corolla Blue Front', viewEn: 'Front View', viewAr: 'أمامي' },
      { url: CDN + 'small/toyota-corolla-blue-back.webp',  altText: 'Toyota Corolla Blue Rear',  viewEn: 'Rear View',  viewAr: 'خلفي' }
    ],
    isFamily: false, familyBadge: false,
    pricePerDay: 25, deposit: 100,
    available: true, fleetCount: 1, bookedCount: 0,
    specs: {
      make: 'Toyota', model: 'Corolla',
      transmission: 'hybrid-auto', fuelType: 'hybrid',
      seats: 5, doors: 4, luggageLarge: 1, luggageSmall: 1,
      ac: true, gps: false, bluetooth: true,
      cruiseControl: true, backupCamera: true, acrissCode: 'CDMR'
    },
    sortOrder: 1, isActive: true
  },

  // ── Toyota Corolla Black (2026 Hybrid) ─────────────────────────────────────
  {
    slug: 'corolla-black',
    nameAr: 'تويوتا كورولا (أسود)',
    nameEn: 'Toyota Corolla (Black)',
    descAr: 'اللون الملكي مع أحدث الإضافات التكنولوجية الحديثة.',
    descEn: 'Royal color with the latest modern technology features.',
    badgeAr: '2026 هايبرد',
    badgeEn: '2026 HYBRID',
    year: 2026,
    category: 'small-sedan',
    colorKey: 'black',
    coverImage: CDN + 'cover/toyota-corolla-black.webp',
    galleryImages: [
      { url: CDN + 'small/toyota-corolla-black-side.webp',  altText: 'Toyota Corolla Black Side',  viewEn: 'Side View',  viewAr: 'جانبي' },
      { url: CDN + 'small/toyota-corolla-black-front.webp', altText: 'Toyota Corolla Black Front', viewEn: 'Front View', viewAr: 'أمامي' },
      { url: CDN + 'small/toyota-corolla-black-back.webp',  altText: 'Toyota Corolla Black Rear',  viewEn: 'Rear View',  viewAr: 'خلفي' }
    ],
    isFamily: false, familyBadge: false,
    pricePerDay: 25, deposit: 100,
    available: true, fleetCount: 1, bookedCount: 0,
    specs: {
      make: 'Toyota', model: 'Corolla',
      transmission: 'hybrid-auto', fuelType: 'hybrid',
      seats: 5, doors: 4, luggageLarge: 1, luggageSmall: 1,
      ac: true, gps: false, bluetooth: true,
      cruiseControl: true, backupCamera: true, acrissCode: 'CDMR'
    },
    sortOrder: 2, isActive: true
  },

  // ── Toyota Corolla Grey (2026 Hybrid) ──────────────────────────────────────
  {
    slug: 'corolla-grey',
    nameAr: 'تويوتا كورولا (رمادي)',
    nameEn: 'Toyota Corolla (Grey)',
    descAr: 'موديل 2026 باللون الرمادي الأنيق، مناسب للعمل والتنقل اليومي.',
    descEn: 'Elegant 2026 model, ideal for commuting and business use.',
    badgeAr: '2026 هايبرد',
    badgeEn: '2026 HYBRID',
    year: 2026,
    category: 'small-sedan',
    colorKey: 'grey',
    coverImage: CDN + 'cover/toyota-corolla-grey.webp',
    galleryImages: [
      { url: CDN + 'small/toyota-corolla-grey-side.webp',  altText: 'Toyota Corolla Grey Side',  viewEn: 'Side View',  viewAr: 'جانبي' },
      { url: CDN + 'small/toyota-corolla-grey-front.webp', altText: 'Toyota Corolla Grey Front', viewEn: 'Front View', viewAr: 'أمامي' },
      { url: CDN + 'small/toyota-corolla-grey-back.webp',  altText: 'Toyota Corolla Grey Rear',  viewEn: 'Rear View',  viewAr: 'خلفي' }
    ],
    isFamily: false, familyBadge: false,
    pricePerDay: 25, deposit: 100,
    available: true, fleetCount: 1, bookedCount: 0,
    specs: {
      make: 'Toyota', model: 'Corolla',
      transmission: 'hybrid-auto', fuelType: 'hybrid',
      seats: 5, doors: 4, luggageLarge: 1, luggageSmall: 1,
      ac: true, gps: false, bluetooth: true,
      cruiseControl: true, backupCamera: true, acrissCode: 'CDMR'
    },
    sortOrder: 3, isActive: true
  },

  // ── Toyota Corolla Red (2026 Hybrid) ───────────────────────────────────────
  {
    slug: 'corolla-red',
    nameAr: 'تويوتا كورولا (أحمر)',
    nameEn: 'Toyota Corolla (Red)',
    descAr: 'إطلالة جذابة مع راحة وأمان على الطريق.',
    descEn: 'Attractive look with comfort and safety on the road.',
    badgeAr: '2026 هايبرد',
    badgeEn: '2026 HYBRID',
    year: 2026,
    category: 'small-sedan',
    colorKey: 'red',
    coverImage: CDN + 'cover/toyota-corolla-red.webp',
    galleryImages: [
      { url: CDN + 'small/toyota-corolla-red-side.webp',  altText: 'Toyota Corolla Red Side',  viewEn: 'Side View',  viewAr: 'جانبي' },
      { url: CDN + 'small/toyota-corolla-red-front.webp', altText: 'Toyota Corolla Red Front', viewEn: 'Front View', viewAr: 'أمامي' },
      { url: CDN + 'small/toyota-corolla-red-back.webp',  altText: 'Toyota Corolla Red Rear',  viewEn: 'Rear View',  viewAr: 'خلفي' }
    ],
    isFamily: false, familyBadge: false,
    pricePerDay: 25, deposit: 100,
    available: true, fleetCount: 1, bookedCount: 0,
    specs: {
      make: 'Toyota', model: 'Corolla',
      transmission: 'hybrid-auto', fuelType: 'hybrid',
      seats: 5, doors: 4, luggageLarge: 1, luggageSmall: 1,
      ac: true, gps: false, bluetooth: true,
      cruiseControl: true, backupCamera: true, acrissCode: 'CDMR'
    },
    sortOrder: 4, isActive: true
  },

  // ── Toyota Camry Black (2024 Premium) ──────────────────────────────────────
  {
    slug: 'camry-black',
    nameAr: 'تويوتا كامري (أسود)',
    nameEn: 'Toyota Camry (Black)',
    descAr: 'فخامة ومساحة داخلية واسعة جدًا.',
    descEn: 'Luxury and spacious interior.',
    badgeAr: 'بريميوم',
    badgeEn: 'PREMIUM',
    year: 2024,
    category: 'large-sedan',
    colorKey: 'camry-black',
    coverImage: CDN + 'cover/toyota-camry-black.webp',
    galleryImages: [
      { url: CDN + 'small/toyota-camry-black-side.webp',  altText: 'Toyota Camry Black Side',  viewEn: 'Side View',  viewAr: 'جانبي' },
      { url: CDN + 'small/toyota-camry-black-front.webp', altText: 'Toyota Camry Black Front', viewEn: 'Front View', viewAr: 'أمامي' },
      { url: CDN + 'small/toyota-camry-black-back.webp',  altText: 'Toyota Camry Black Rear',  viewEn: 'Rear View',  viewAr: 'خلفي' }
    ],
    isFamily: false, familyBadge: false,
    pricePerDay: 35, deposit: 150,
    available: true, fleetCount: 1, bookedCount: 0,
    specs: {
      make: 'Toyota', model: 'Camry',
      transmission: 'automatic', fuelType: 'petrol',
      seats: 5, doors: 4, luggageLarge: 2, luggageSmall: 1,
      ac: true, gps: false, bluetooth: true,
      cruiseControl: true, backupCamera: true, acrissCode: 'FDAR'
    },
    sortOrder: 5, isActive: true
  },

  // ── Toyota Camry Grey (2024 Premium) ───────────────────────────────────────
  {
    slug: 'camry-grey',
    nameAr: 'تويوتا كامري (رمادي)',
    nameEn: 'Toyota Camry (Grey)',
    descAr: 'إطلالة عصرية وراحة ممتازة أثناء القيادة.',
    descEn: 'Modern look with excellent comfort while driving.',
    badgeAr: 'بريميوم',
    badgeEn: 'PREMIUM',
    year: 2024,
    category: 'large-sedan',
    colorKey: 'camry-grey',
    coverImage: CDN + 'cover/toyota-camry-grey.webp',
    galleryImages: [
      { url: CDN + 'small/toyota-camry-grey-side.webp',  altText: 'Toyota Camry Grey Side',  viewEn: 'Side View',  viewAr: 'جانبي' },
      { url: CDN + 'small/toyota-camry-grey-front.webp', altText: 'Toyota Camry Grey Front', viewEn: 'Front View', viewAr: 'أمامي' },
      { url: CDN + 'small/toyota-camry-grey-back.webp',  altText: 'Toyota Camry Grey Rear',  viewEn: 'Rear View',  viewAr: 'خلفي' }
    ],
    isFamily: false, familyBadge: false,
    pricePerDay: 35, deposit: 150,
    available: true, fleetCount: 1, bookedCount: 0,
    specs: {
      make: 'Toyota', model: 'Camry',
      transmission: 'automatic', fuelType: 'petrol',
      seats: 5, doors: 4, luggageLarge: 2, luggageSmall: 1,
      ac: true, gps: false, bluetooth: true,
      cruiseControl: true, backupCamera: true, acrissCode: 'FDAR'
    },
    sortOrder: 6, isActive: true
  },

  // ── Chevrolet Trax Black (2024 Premium) ────────────────────────────────────
  {
    slug: 'trax-black',
    nameAr: 'شيفروليه تراكس (أسود)',
    nameEn: 'Chevrolet Trax (Black)',
    descAr: 'ميني SUV بحجم ممتاز للمدينة وقوة عملية.',
    descEn: 'Compact SUV with ideal size for city driving.',
    badgeAr: 'بريميوم',
    badgeEn: 'PREMIUM',
    year: 2024,
    category: 'mini-jeep',
    colorKey: 'trax-black',
    coverImage: CDN + 'cover/chevrolet-trax-black.webp',
    galleryImages: [
      { url: CDN + 'small/chevrolet-trax-black-side.webp',  altText: 'Chevrolet Trax Black Side',  viewEn: 'Side View',  viewAr: 'جانبي' },
      { url: CDN + 'small/chevrolet-trax-black-front.webp', altText: 'Chevrolet Trax Black Front', viewEn: 'Front View', viewAr: 'أمامي' },
      { url: CDN + 'small/chevrolet-trax-black-back.webp',  altText: 'Chevrolet Trax Black Rear',  viewEn: 'Rear View',  viewAr: 'خلفي' }
    ],
    isFamily: false, familyBadge: false,
    pricePerDay: 35, deposit: 150,
    available: true, fleetCount: 1, bookedCount: 0,
    specs: {
      make: 'Chevrolet', model: 'Trax',
      transmission: 'automatic', fuelType: 'petrol',
      seats: 5, doors: 4, luggageLarge: 1, luggageSmall: 2,
      ac: true, gps: false, bluetooth: true,
      cruiseControl: false, backupCamera: true, acrissCode: 'IFAR'
    },
    sortOrder: 7, isActive: true
  },

  // ── Chevrolet Trax Grey (2024 Premium) ─────────────────────────────────────
  {
    slug: 'trax-grey',
    nameAr: 'شيفروليه تراكس (رمادي)',
    nameEn: 'Chevrolet Trax (Grey)',
    descAr: 'تصميم أنيق وراحة جيدة وارتفاع ممتاز عن الأرض.',
    descEn: 'Stylish compact SUV with comfort and good ground clearance.',
    badgeAr: 'بريميوم',
    badgeEn: 'PREMIUM',
    year: 2024,
    category: 'mini-jeep',
    colorKey: 'trax-grey',
    coverImage: CDN + 'cover/chevrolet-trax-grey.webp',
    galleryImages: [
      { url: CDN + 'small/chevrolet-trax-grey-side.webp',  altText: 'Chevrolet Trax Grey Side',  viewEn: 'Side View',  viewAr: 'جانبي' },
      { url: CDN + 'small/chevrolet-trax-grey-front.webp', altText: 'Chevrolet Trax Grey Front', viewEn: 'Front View', viewAr: 'أمامي' },
      { url: CDN + 'small/chevrolet-trax-grey-back.webp',  altText: 'Chevrolet Trax Grey Rear',  viewEn: 'Rear View',  viewAr: 'خلفي' }
    ],
    isFamily: false, familyBadge: false,
    pricePerDay: 35, deposit: 150,
    available: true, fleetCount: 1, bookedCount: 0,
    specs: {
      make: 'Chevrolet', model: 'Trax',
      transmission: 'automatic', fuelType: 'petrol',
      seats: 5, doors: 4, luggageLarge: 1, luggageSmall: 2,
      ac: true, gps: false, bluetooth: true,
      cruiseControl: false, backupCamera: true, acrissCode: 'IFAR'
    },
    sortOrder: 8, isActive: true
  },

  // ── Chevrolet Captiva (2024 – 7 Seater Family) ─────────────────────────────
  {
    slug: 'captiva',
    nameAr: 'شيفروليه كابتيفا',
    nameEn: 'Chevrolet Captiva',
    descAr: 'تتسع لـ7 ركاب، مثالية للعائلات والرحلات الطويلة.',
    descEn: 'Seats 7 passengers comfortably, perfect for families.',
    badgeAr: 'عائلي',
    badgeEn: '7 SEATER',
    year: 2024,
    category: 'family-jeep',
    colorKey: 'captiva',
    isFamily: true, familyBadge: true,
    coverImage: CDN + 'cover/chevrolet-captiva.webp',
    galleryImages: [
      { url: CDN + 'small/chevrolet-captiva-red-side.webp',  altText: 'Chevrolet Captiva Side',  viewEn: 'Side View',  viewAr: 'جانبي' },
      { url: CDN + 'small/chevrolet-captiva-red-front.webp', altText: 'Chevrolet Captiva Front', viewEn: 'Front View', viewAr: 'أمامي' },
      { url: CDN + 'small/chevrolet-captiva-red-back.webp',  altText: 'Chevrolet Captiva Rear',  viewEn: 'Rear View',  viewAr: 'خلفي' }
    ],
    pricePerDay: 45, deposit: 200,
    available: true, fleetCount: 1, bookedCount: 0,
    specs: {
      make: 'Chevrolet', model: 'Captiva',
      transmission: 'automatic', fuelType: 'petrol',
      seats: 7, doors: 5, luggageLarge: 2, luggageSmall: 2,
      ac: true, gps: false, bluetooth: true,
      cruiseControl: false, backupCamera: true, acrissCode: 'SFAR'
    },
    sortOrder: 9, isActive: true
  }
];

const SETTINGS_SEED = {
  minRentalDays: 2, // أقل عدد أيام مسموح للحجز عبر الموقع العام (لا يقيّد حجوزات لوحة التحكم للأدمن)
  minRentalNoteAr: '', // ملاحظة اختيارية تُعرض للعميل توضّح سبب الحد الأدنى (مثلاً بسبب ضغط الطلب)
  minRentalNoteEn: '',
  siteTitle:    'Car Rental in Amman | Al Reef Car Rental | مكتب الريف لتأجير السيارات',
  siteDesc:     'تأجير سيارات في عمّان مع مكتب الريف. سيارات سيدان وSUV متوفرة للحجز السريع عبر واتساب، مع إمكانية توفير موديلات إضافية حسب الطلب داخل الأردن.',
  canonicalUrl: 'https://alreefcar.github.io/',
  siteLogo:     CDN + 'logo/logo.webp',
  ogImage:      CDN + 'logo/logomedia.webp',
  servicesUrl:  'https://alreefcar.github.io/services.html',
  heroTitle1Ar: 'تأجير سيارات في عمّان',
  heroTitle1En: 'Car Rental in Amman',
  heroTitle2Ar: 'مع مكتب الريف',
  heroTitle2En: 'With Al Reef',
  heroDescAr:   'نوفر سيارات متاحة للحجز في عمّان بأحدث الموديلات وأسعار تنافسية، مع إمكانية توفير خيارات إضافية حسب الطلب وحجز سريع عبر واتساب.',
  heroDescEn:   'We provide available cars for booking in Amman with the latest models, competitive prices, fast WhatsApp booking, and additional options on request.',
  heroSlides:   [ CDN + 'indexbackground/BG1.avif', CDN + 'indexbackground/BG2.avif', CDN + 'indexbackground/BG3.avif' ],
  colorPrimary: '#f97316',
  colorDark:    '#000000',
  colorLight:   '#f8fafc',
  phone1:     '+962799819828',
  phone2:     '+962788886897',
  email:      'alreefcars@outlook.com',
  locationAr: 'الأردن - عمّان - الشميساني',
  locationEn: 'Jordan - Amman - Al Shmeisani',
  mapsUrl:    'https://maps.app.goo.gl/wurxkst2kX9NvVn19',
  mapsEmbed:  'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d721.6704364484178!2d35.90061182896498!3d31.967868814797235!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x151ca18f13468a6b%3A0x218233b80eb0ce22!2z2KfZhNix2YrZgSDZhNiq2KPYrNmK2LEg2KfZhNiz2YnYp9ix2KfYqg!5e0!3m2!1sar!2sjo!4v1770577573202!5m2!1sar!2sjo',
  facebook:   'https://web.facebook.com/profile.php?id=100024924920062',
  instagram:  'https://www.instagram.com/alreefcars.jo/',
  reviews: [
    { nameAr: 'محمد الخطيب',  nameEn: 'Mohammad Al-Khatib', textAr: 'تعامل ممتاز وسيارة نظيفة جدًا، والإجراءات كانت سريعة وواضحة.',           textEn: 'Excellent service and a very clean car. The process was quick and clear.',               stars: 5 },
    { nameAr: 'سارة النجار',   nameEn: 'Sara Al-Najjar',     textAr: 'أفضل مكتب تعاملت معه في عمّان، الالتزام بالمواعيد والأسعار ممتاز.',     textEn: 'Best office I dealt with in Amman. Great punctuality and pricing.',                   stars: 5 },
    { nameAr: 'أحمد العواملة', nameEn: 'Ahmad Al-Awamleh',   textAr: 'تجربة موفقة وخدمة عملاء راقية، أنصح بالتجربة خصوصًا للعائلات.',        textEn: 'Great experience and classy customer support. Highly recommended for families.',     stars: 4 }
  ],
  faqs: [
    { qAr: 'ما هي المستندات المطلوبة للتأجير؟',         qEn: 'What documents are required for rental?',              aAr: 'رخصة قيادة سارية، وهوية شخصية أو جواز سفر، ووسيلة تواصل فعالة.',              aEn: 'A valid driving license, ID or passport, and an active contact method.' },
    { qAr: 'هل يمكن الحجز والاستلام في نفس اليوم؟',     qEn: 'Can I book and receive the car on the same day?',       aAr: 'نعم، حسب توفر السيارات. تواصل معنا مبكرًا لضمان أفضل الخيارات.',               aEn: 'Yes, depending on availability. Contact us early for the best options.' },
    { qAr: 'هل يوجد دعم أثناء فترة التأجير؟',            qEn: 'Do you provide support during the rental period?',      aAr: 'بالتأكيد، فريقنا متاح لمساعدتك ومتابعة أي استفسار طوال فترة العقد.',           aEn: 'Absolutely. Our team is available to assist you throughout the contract period.' }
  ]
};

// ─── Auto-Seed Function ───────────────────────────────────────────────────────
/**
 * seedIfEmpty()
 * Called once at server startup.
 * - If the "vehicles" collection is empty → writes all fleet documents.
 * - If the "settings" document does not exist → creates default settings.
 * - Vehicles use their slug as the Firestore document ID for easy lookup.
 */
async function seedIfEmpty() {
  try {
    // ── Vehicles ──────────────────────────────────────────────────────────────
    const snapshot = await db.collection('vehicles').limit(1).get();
    if (snapshot.empty) {
      console.log('🌱  vehicles collection is empty – seeding fleet...');
      const batch = db.batch();
      const now   = new Date().toISOString();
      for (const v of FLEET_SEED) {
        const ref = db.collection('vehicles').doc(v.slug);
        batch.set(ref, { ...v, createdAt: now, updatedAt: now });
      }
      await batch.commit();
      console.log(`✅  Seeded ${FLEET_SEED.length} vehicles into Firestore`);
    } else {
      console.log(`ℹ️   Fleet already seeded – skipping vehicle seed`);
    }

    // ── Site Settings ─────────────────────────────────────────────────────────
    const settingsRef = db.collection('settings').doc('singleton');
    const settingsDoc = await settingsRef.get();
    if (!settingsDoc.exists) {
      const now = new Date().toISOString();
      await settingsRef.set({ ...SETTINGS_SEED, createdAt: now, updatedAt: now });
      console.log('✅  Default site settings seeded into Firestore');
    } else {
      console.log('ℹ️   Site settings already exist – skipping settings seed');
    }

    // ── Admin User ────────────────────────────────────────────────────────────
    // Stored in Firestore "admins" collection; password is bcrypt-hashed.
    const bcrypt = require('bcryptjs');
    const adminUsername = process.env.ADMIN_USERNAME || 'admin';
    const adminPassword = process.env.ADMIN_PASSWORD;

    const adminRef  = db.collection('admins').doc(adminUsername);
    const adminSnap = await adminRef.get();
    if (!adminSnap.exists && !adminPassword) {
      console.warn('⚠️  ADMIN_PASSWORD غير مضبوط — لم يُنشأ مستخدم الأدمن. اضبطه ثم أعد التشغيل.');
    } else if (!adminSnap.exists) {
      const hash = await bcrypt.hash(adminPassword, 12);
      await adminRef.set({
        username:     adminUsername,
        passwordHash: hash,
        role:         'superadmin',
        createdAt:    new Date().toISOString()
      });
      console.log(`✅  Admin user "${adminUsername}" created`);
      console.log(`    ⚠️  CHANGE THE PASSWORD after first login!`);
    } else {
      console.log(`ℹ️   Admin user "${adminUsername}" already exists – skipping`);
    }

} catch (err) {
    // Non-fatal – server still starts; log the warning clearly.
    console.error('⚠️  seedIfEmpty error (non-fatal):', err.message);
    console.error('   code:', err.code);
    console.error('   details:', err.details);
    console.error('   stack:', err.stack);
}
}

module.exports = { db, seedIfEmpty };
