const fs = require('fs');
const path = require('path');
const User = require('../models/User');
const Officer = require('../models/Officer');
const OfficerAssignment = require('../models/OfficerAssignment');
const Artisan = require('../models/Artisan');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Wishlist = require('../models/Wishlist');
const Review = require('../models/Review');
const Payment = require('../models/Payment');
const District = require('../models/District');
const Mandal = require('../models/Mandal');
const Village = require('../models/Village');
const InspectionReport = require('../models/InspectionReport');
const MonitoringTask = require('../models/MonitoringTask');
const ReportApproval = require('../models/ReportApproval');
const Notification = require('../models/Notification');
const AuditLog = require('../models/AuditLog');
const Scheme = require('../models/Scheme');
const PlatformSetting = require('../models/PlatformSetting');
const { CRAFT_CATEGORIES, ROLES } = require('../config/constants');

function ensureDemoCraftSvgs() {
  const demoDir = path.join(__dirname, '..', 'uploads', 'demo');
  if (!fs.existsSync(demoDir)) {
    fs.mkdirSync(demoDir, { recursive: true });
  }

  const svgs = {
    'bamboo-basket.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FAF6EE"/><stop offset="100%" stop-color="#EDE3D2"/></linearGradient></defs><rect width="600" height="450" fill="url(#bg)"/><circle cx="300" cy="225" r="150" fill="#1F4D36" opacity="0.08"/><ellipse cx="300" cy="325" rx="135" ry="26" fill="#C99738" opacity="0.25"/><path d="M180 210 Q300 350 420 210 L400 310 Q300 345 200 310 Z" fill="#C99738" stroke="#8C5B1A" stroke-width="5"/><ellipse cx="300" cy="210" rx="120" ry="30" fill="#E6C27A" stroke="#8C5B1A" stroke-width="5"/><path d="M210 210 Q300 100 390 210" fill="none" stroke="#8C5B1A" stroke-width="10" stroke-linecap="round"/><path d="M200 245 Q300 285 400 245 M195 275 Q300 315 405 275" fill="none" stroke="#8C5B1A" stroke-width="4" stroke-dasharray="10 8"/><text x="300" y="410" font-family="Georgia, serif" font-size="20" fill="#1F4D36" text-anchor="middle">Handwoven Bamboo Craft (Demo)</text></svg>`,
    'etikoppaka-toy.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450"><rect width="600" height="450" fill="#FAF6EE"/><circle cx="300" cy="220" r="155" fill="#C85A32" opacity="0.1"/><ellipse cx="300" cy="340" rx="120" ry="20" fill="#000" opacity="0.08"/><rect x="245" y="185" width="110" height="140" rx="28" fill="#C85A32"/><rect x="245" y="235" width="110" height="26" fill="#C99738"/><circle cx="300" cy="145" r="46" fill="#F3C68F"/><path d="M254 135 Q300 85 346 135 Z" fill="#1F4D36"/><circle cx="284" cy="145" r="5" fill="#1F2937"/><circle cx="316" cy="145" r="5" fill="#1F2937"/><path d="M288 162 Q300 172 312 162" fill="none" stroke="#8C381A" stroke-width="4" stroke-linecap="round"/><text x="300" y="410" font-family="Georgia, serif" font-size="20" fill="#8C381A" text-anchor="middle">Etikoppaka Lacquerware Wood (Demo)</text></svg>`,
    'terracotta-pot.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450"><rect width="600" height="450" fill="#EDE3D2"/><circle cx="300" cy="220" r="150" fill="#C85A32" opacity="0.12"/><ellipse cx="300" cy="342" rx="100" ry="18" fill="#6D3219" opacity="0.2"/><path d="M255 120 L345 120 L330 155 C395 190 400 295 340 335 L260 335 C200 295 205 190 270 155 Z" fill="#C85A32" stroke="#8C381A" stroke-width="5"/><ellipse cx="300" cy="120" rx="46" ry="12" fill="#8C381A"/><path d="M225 225 Q300 265 375 225" fill="none" stroke="#FAF6EE" stroke-width="4" stroke-dasharray="6 8"/><path d="M220 250 Q300 290 380 250" fill="none" stroke="#C99738" stroke-width="4"/><text x="300" y="410" font-family="Georgia, serif" font-size="20" fill="#8C381A" text-anchor="middle">Terracotta &amp; Clay Pottery (Demo)</text></svg>`,
    'handloom-saree.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450"><rect width="600" height="450" fill="#FAF6EE"/><rect x="135" y="95" width="330" height="255" rx="16" fill="#1F4D36"/><rect x="135" y="290" width="330" height="60" rx="8" fill="#C85A32"/><rect x="135" y="274" width="330" height="16" fill="#C99738"/><path d="M165 130 L435 130 M165 165 L435 165 M165 200 L435 200 M165 235 L435 235" stroke="#FAF6EE" stroke-width="2" stroke-dasharray="8 8" opacity="0.55"/><circle cx="300" cy="185" r="38" fill="none" stroke="#C99738" stroke-width="4"/><circle cx="300" cy="185" r="18" fill="#C99738"/><text x="300" y="410" font-family="Georgia, serif" font-size="20" fill="#1F4D36" text-anchor="middle">Ponduru Khadi Handloom (Demo)</text></svg>`,
    'tribal-dokra.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450"><rect width="600" height="450" fill="#FAF6EE"/><circle cx="300" cy="215" r="145" fill="#C99738" opacity="0.16"/><circle cx="300" cy="175" r="55" fill="none" stroke="#7A5617" stroke-width="10"/><path d="M245 240 L355 240 L375 325 L225 325 Z" fill="#C99738" stroke="#7A5617" stroke-width="5"/><circle cx="300" cy="175" r="22" fill="#C85A32"/><path d="M260 275 L340 275 M250 300 L350 300" stroke="#7A5617" stroke-width="4"/><text x="300" y="410" font-family="Georgia, serif" font-size="20" fill="#7A5617" text-anchor="middle">Tribal Metal Dokra Craft (Demo)</text></svg>`,
    'palm-leaf-box.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450"><rect width="600" height="450" fill="#EDE3D2"/><rect x="175" y="160" width="250" height="165" rx="18" fill="#D5B26E" stroke="#1F4D36" stroke-width="5"/><rect x="165" y="135" width="270" height="42" rx="12" fill="#1F4D36"/><path d="M200 205 L400 205 M200 245 L400 245 M200 285 L400 285" stroke="#8C6B2A" stroke-width="3" stroke-dasharray="14 6"/><circle cx="300" cy="156" r="10" fill="#C99738"/><text x="300" y="410" font-family="Georgia, serif" font-size="20" fill="#1F4D36" text-anchor="middle">Palm Leaf Woven Basketry (Demo)</text></svg>`,
    'jewellery-set.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450"><rect width="600" height="450" fill="#FAF6EE"/><circle cx="300" cy="215" r="150" fill="#C99738" opacity="0.13"/><path d="M190 130 Q300 315 410 130" fill="none" stroke="#C99738" stroke-width="10" stroke-linecap="round"/><circle cx="300" cy="235" r="26" fill="#C85A32" stroke="#C99738" stroke-width="6"/><circle cx="245" cy="205" r="12" fill="#1F4D36" stroke="#C99738" stroke-width="4"/><circle cx="355" cy="205" r="12" fill="#1F4D36" stroke="#C99738" stroke-width="4"/><text x="300" y="410" font-family="Georgia, serif" font-size="20" fill="#8C5B1A" text-anchor="middle">Traditional Heritage Jewellery (Demo)</text></svg>`,
    'stone-carving.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450"><rect width="600" height="450" fill="#EDE3D2"/><rect x="210" y="295" width="180" height="42" rx="6" fill="#57534E"/><path d="M235 295 L255 150 Q300 95 345 150 L365 295 Z" fill="#78716C" stroke="#44403C" stroke-width="4"/><circle cx="300" cy="180" r="28" fill="#A8A29E"/><path d="M265 245 Q300 220 335 245" fill="none" stroke="#D6D3D1" stroke-width="4"/><text x="300" y="410" font-family="Georgia, serif" font-size="20" fill="#44403C" text-anchor="middle">Handcrafted Stone Sculpture (Demo)</text></svg>`,
    'workshop-scene.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400"><rect width="600" height="400" fill="#FAF6EE"/><rect x="60" y="90" width="480" height="240" rx="18" fill="#EDE3D2" stroke="#C85A32" stroke-width="4"/><path d="M60 150 L300 65 L540 150 Z" fill="#1F4D36"/><rect x="130" y="200" width="110" height="130" fill="#C99738" opacity="0.5"/><rect x="290" y="200" width="170" height="90" rx="8" fill="#FFFFFF" stroke="#8C5B1A" stroke-width="3"/><text x="300" y="368" font-family="Georgia, serif" font-size="18" fill="#1F4D36" text-anchor="middle">Rural Artisan Cooperative Workshop (Demo)</text></svg>`,
    'artisan-avatar.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><rect width="300" height="300" rx="150" fill="#EDE3D2"/><circle cx="150" cy="115" r="52" fill="#C85A32" opacity="0.85"/><path d="M65 265 C75 200 225 200 235 265" fill="#1F4D36"/></svg>`,
  };

  Object.entries(svgs).forEach(([filename, content]) => {
    fs.writeFileSync(path.join(demoDir, filename), content, 'utf8');
  });
}

async function seedDemoData() {
  ensureDemoCraftSvgs();

  const existingUsers = await User.countDocuments({ isDemo: true });
  if (existingUsers > 0) {
    console.log('[Seed] Demo data already exists; skipping duplicate seed.');
    return;
  }

  console.log('[Seed] Seeding clearly labelled VillCraft demo dataset...');
  const demoPasswordHash = await User.hashPassword('VillCraft@2026');

  // 1. Platform Settings
  await PlatformSetting.findOneAndUpdate(
    { key: 'default' },
    {
      key: 'default',
      platformName: 'VILLCRAFT',
      tagline: 'Connecting Rural Artisans to the Digital World.',
      commissionPercent: 5,
      shippingFlatFee: 60,
      freeShippingThreshold: 1500,
      allowNewArtisanRegistrations: true,
      maintenanceMode: false,
      supportEmail: 'support@villcraft.org',
      supportPhone: '+91-800-120-4545',
    },
    { upsert: true, new: true }
  );

  // 2. Districts, Mandals, Villages
  const [vizag, eastGodavari, chittoor] = await District.insertMany([
    {
      name: 'Visakhapatnam',
      code: 'VSP',
      state: 'Andhra Pradesh',
      centerCoordinates: { lat: 17.6868, lng: 83.2185 },
      isDemo: true,
    },
    {
      name: 'East Godavari',
      code: 'EGD',
      state: 'Andhra Pradesh',
      centerCoordinates: { lat: 17.0005, lng: 81.804 },
      isDemo: true,
    },
    {
      name: 'Chittoor',
      code: 'CTR',
      state: 'Andhra Pradesh',
      centerCoordinates: { lat: 13.2172, lng: 79.1003 },
      isDemo: true,
    },
  ]);

  const mandals = await Mandal.insertMany([
    { name: 'Araku Valley', code: 'ARK', district: vizag._id, districtName: 'Visakhapatnam', isDemo: true },
    { name: 'Yelamanchili', code: 'YLM', district: vizag._id, districtName: 'Visakhapatnam', isDemo: true },
    { name: 'Paderu', code: 'PDR', district: vizag._id, districtName: 'Visakhapatnam', isDemo: true },
    { name: 'Kadiam', code: 'KDM', district: eastGodavari._id, districtName: 'East Godavari', isDemo: true },
    { name: 'Peddapuram', code: 'PDP', district: eastGodavari._id, districtName: 'East Godavari', isDemo: true },
    { name: 'Srikalahasti', code: 'SKH', district: chittoor._id, districtName: 'Chittoor', isDemo: true },
  ]);

  await Village.insertMany([
    {
      name: 'Etikoppaka',
      mandal: mandals[1]._id,
      mandalName: 'Yelamanchili',
      district: vizag._id,
      districtName: 'Visakhapatnam',
      primaryCrafts: ['Wooden handicrafts', 'Handmade decorative products'],
      coordinates: { lat: 17.4882, lng: 82.7429 },
      isDemo: true,
    },
    {
      name: 'Padmapuram',
      mandal: mandals[0]._id,
      mandalName: 'Araku Valley',
      district: vizag._id,
      districtName: 'Visakhapatnam',
      primaryCrafts: ['Bamboo and cane crafts', 'Tribal handicrafts'],
      coordinates: { lat: 18.3273, lng: 82.8775 },
      isDemo: true,
    },
    {
      name: 'Chintapalli',
      mandal: mandals[2]._id,
      mandalName: 'Paderu',
      district: vizag._id,
      districtName: 'Visakhapatnam',
      primaryCrafts: ['Tribal handicrafts', 'Palm leaf crafts'],
      coordinates: { lat: 17.8705, lng: 82.3492 },
      isDemo: true,
    },
    {
      name: 'Burugupudi',
      mandal: mandals[3]._id,
      mandalName: 'Kadiam',
      district: eastGodavari._id,
      districtName: 'East Godavari',
      primaryCrafts: ['Terracotta', 'Pottery and clay products'],
      coordinates: { lat: 16.9255, lng: 81.8254 },
      isDemo: true,
    },
    {
      name: 'Uppada',
      mandal: mandals[4]._id,
      mandalName: 'Peddapuram',
      district: eastGodavari._id,
      districtName: 'East Godavari',
      primaryCrafts: ['Handloom and textiles', 'Traditional jewellery'],
      coordinates: { lat: 17.0785, lng: 82.3338 },
      isDemo: true,
    },
    {
      name: 'Panagal',
      mandal: mandals[5]._id,
      mandalName: 'Srikalahasti',
      district: chittoor._id,
      districtName: 'Chittoor',
      primaryCrafts: ['Handloom and textiles', 'Stone crafts'],
      coordinates: { lat: 13.7538, lng: 79.7037 },
      isDemo: true,
    },
  ]);

  // 3. Categories (all 12 craft categories)
  let categoryDocs = await Category.find({ name: { $in: CRAFT_CATEGORIES } });
  if (categoryDocs.length === 0) {
    categoryDocs = await Category.insertMany(
      CRAFT_CATEGORIES.map((name, idx) => ({
        name,
        slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        description: `Authentic rural ${name.toLowerCase()} crafted by verified village artisans.`,
        displayOrder: idx + 1,
        isActive: true,
        isDemo: true,
      }))
    );
  }
  const categoryMap = Object.fromEntries(categoryDocs.map((c) => [c.name, c]));

  // 4. Schemes
  const schemes = await Scheme.insertMany([
    {
      code: 'VC-SCH-01',
      name: 'Rural Craft Toolkits & Modernisation Grant (Demo)',
      description: 'Supports village workshops with eco-friendly lathes, kilns, and bamboo splitting tools.',
      benefits: 'Up to 75% subsidy on approved artisan workshop machinery.',
      eligibility: 'Verified artisans with minimum 2 years craft experience.',
      subsidyPercent: 75,
      maxAssistanceAmount: 50000,
      targetCategories: ['Wooden handicrafts', 'Bamboo and cane crafts', 'Pottery and clay products'],
      isDemo: true,
    },
    {
      code: 'VC-SCH-02',
      name: 'Handloom Weaver Credit & Loom Upgrade (Demo)',
      description: 'Working capital and jacquard loom enhancement for rural weaving clusters.',
      benefits: 'Interest subvention and up to Rs. 40,000 loom modernisation support.',
      eligibility: 'Registered handloom artisans in cluster villages.',
      subsidyPercent: 60,
      maxAssistanceAmount: 40000,
      targetCategories: ['Handloom and textiles'],
      isDemo: true,
    },
    {
      code: 'VC-SCH-03',
      name: 'Tribal Heritage Design & Marketing Fellowship (Demo)',
      description: 'Design workshops and packaging assistance for tribal dokra and natural-fibre crafts.',
      benefits: 'Free packaging kit + exhibition travel stipend.',
      eligibility: 'Tribal craft cooperatives and individual practitioners.',
      subsidyPercent: 90,
      maxAssistanceAmount: 25000,
      targetCategories: ['Tribal handicrafts', 'Metal crafts', 'Palm leaf crafts'],
      isDemo: true,
    },
  ]);

  // 5. Users across all 6 roles
  const [
    superAdminUser,
    ddVizagUser,
    ddGodavariUser,
    adVizagUser,
    adGodavariUser,
    fmoEtikoppakaUser,
    fmoArakuUser,
    artisanUser1,
    artisanUser2,
    artisanUser3,
    artisanUser4,
    artisanUser5,
    customerUser1,
    customerUser2,
  ] = await User.insertMany([
    {
      fullName: 'Raghavendra Rao (Demo Super Admin)',
      email: 'admin@villcraft.demo',
      phone: '9848000001',
      passwordHash: demoPasswordHash,
      role: ROLES.SUPER_ADMIN,
      isDemo: true,
    },
    {
      fullName: 'Smt. Padmavathi Devi (Demo DD - Vizag)',
      email: 'dd.vizag@villcraft.demo',
      phone: '9848000002',
      passwordHash: demoPasswordHash,
      role: ROLES.DEPUTY_DIRECTOR,
      isDemo: true,
    },
    {
      fullName: 'Sri Venkata Subbaiah (Demo DD - East Godavari)',
      email: 'dd.godavari@villcraft.demo',
      phone: '9848000003',
      passwordHash: demoPasswordHash,
      role: ROLES.DEPUTY_DIRECTOR,
      isDemo: true,
    },
    {
      fullName: 'Kiran Kumar Varma (Demo AD - Vizag)',
      email: 'ad.vizag@villcraft.demo',
      phone: '9848000004',
      passwordHash: demoPasswordHash,
      role: ROLES.ASSISTANT_DIRECTOR,
      isDemo: true,
    },
    {
      fullName: 'Anitha Reddy (Demo AD - East Godavari)',
      email: 'ad.godavari@villcraft.demo',
      phone: '9848000005',
      passwordHash: demoPasswordHash,
      role: ROLES.ASSISTANT_DIRECTOR,
      isDemo: true,
    },
    {
      fullName: 'Suresh Babu (Demo Field Officer - Etikoppaka)',
      email: 'fmo.etikoppaka@villcraft.demo',
      phone: '9848000006',
      passwordHash: demoPasswordHash,
      role: ROLES.FIELD_OFFICER,
      isDemo: true,
    },
    {
      fullName: 'Lakshmi Narayana (Demo Field Officer - Araku)',
      email: 'fmo.araku@villcraft.demo',
      phone: '9848000007',
      passwordHash: demoPasswordHash,
      role: ROLES.FIELD_OFFICER,
      isDemo: true,
    },
    {
      fullName: 'Chinnayya Achari (Demo Artisan)',
      email: 'artisan.etikoppaka@villcraft.demo',
      phone: '9848000101',
      passwordHash: demoPasswordHash,
      role: ROLES.ARTISAN,
      isDemo: true,
    },
    {
      fullName: 'Gowri Shankar (Demo Artisan)',
      email: 'artisan.araku@villcraft.demo',
      phone: '9848000102',
      passwordHash: demoPasswordHash,
      role: ROLES.ARTISAN,
      isDemo: true,
    },
    {
      fullName: 'Satyavati Kummari (Demo Artisan)',
      email: 'artisan.terracotta@villcraft.demo',
      phone: '9848000103',
      passwordHash: demoPasswordHash,
      role: ROLES.ARTISAN,
      isDemo: true,
    },
    {
      fullName: 'Venkataramana Weaver (Demo Artisan)',
      email: 'artisan.handloom@villcraft.demo',
      phone: '9848000104',
      passwordHash: demoPasswordHash,
      role: ROLES.ARTISAN,
      isDemo: true,
    },
    {
      fullName: 'Malleswari Korra (Demo Pending Artisan)',
      email: 'artisan.pending@villcraft.demo',
      phone: '9848000105',
      passwordHash: demoPasswordHash,
      role: ROLES.ARTISAN,
      isDemo: true,
    },
    {
      fullName: 'Meera Krishnan (Demo Customer)',
      email: 'customer@villcraft.demo',
      phone: '9848000201',
      passwordHash: demoPasswordHash,
      role: ROLES.CUSTOMER,
      isDemo: true,
    },
    {
      fullName: 'Arjun Deshmukh (Demo Customer)',
      email: 'customer2@villcraft.demo',
      phone: '9848000202',
      passwordHash: demoPasswordHash,
      role: ROLES.CUSTOMER,
      isDemo: true,
    },
  ]);

  // 6. Officers & Assignments
  const [ddVizagOff, ddGodavariOff, adVizagOff, adGodavariOff, fmoEtikoppakaOff, fmoArakuOff] =
    await Officer.insertMany([
      { user: ddVizagUser._id, employeeCode: 'VC-DD-VSP-01', designation: ROLES.DEPUTY_DIRECTOR, phone: '9848000002', isDemo: true },
      { user: ddGodavariUser._id, employeeCode: 'VC-DD-EGD-01', designation: ROLES.DEPUTY_DIRECTOR, phone: '9848000003', isDemo: true },
      { user: adVizagUser._id, employeeCode: 'VC-AD-VSP-01', designation: ROLES.ASSISTANT_DIRECTOR, phone: '9848000004', isDemo: true },
      { user: adGodavariUser._id, employeeCode: 'VC-AD-EGD-01', designation: ROLES.ASSISTANT_DIRECTOR, phone: '9848000005', isDemo: true },
      { user: fmoEtikoppakaUser._id, employeeCode: 'VC-FMO-VSP-01', designation: ROLES.FIELD_OFFICER, phone: '9848000006', isDemo: true },
      { user: fmoArakuUser._id, employeeCode: 'VC-FMO-VSP-02', designation: ROLES.FIELD_OFFICER, phone: '9848000007', isDemo: true },
    ]);

  await OfficerAssignment.insertMany([
    {
      officer: ddVizagOff._id,
      user: ddVizagUser._id,
      role: ROLES.DEPUTY_DIRECTOR,
      district: 'Visakhapatnam',
      mandals: ['Araku Valley', 'Yelamanchili', 'Paderu'],
      villages: [],
      assignedBy: superAdminUser._id,
      isDemo: true,
    },
    {
      officer: ddGodavariOff._id,
      user: ddGodavariUser._id,
      role: ROLES.DEPUTY_DIRECTOR,
      district: 'East Godavari',
      mandals: ['Kadiam', 'Peddapuram'],
      villages: [],
      assignedBy: superAdminUser._id,
      isDemo: true,
    },
    {
      officer: adVizagOff._id,
      user: adVizagUser._id,
      role: ROLES.ASSISTANT_DIRECTOR,
      district: 'Visakhapatnam',
      mandals: ['Araku Valley', 'Yelamanchili', 'Paderu'],
      villages: [],
      assignedBy: ddVizagUser._id,
      isDemo: true,
    },
    {
      officer: adGodavariOff._id,
      user: adGodavariUser._id,
      role: ROLES.ASSISTANT_DIRECTOR,
      district: 'East Godavari',
      mandals: ['Kadiam', 'Peddapuram'],
      villages: [],
      assignedBy: ddGodavariUser._id,
      isDemo: true,
    },
    {
      officer: fmoEtikoppakaOff._id,
      user: fmoEtikoppakaUser._id,
      role: ROLES.FIELD_OFFICER,
      district: 'Visakhapatnam',
      mandals: ['Yelamanchili'],
      villages: ['Etikoppaka'],
      assignedBy: adVizagUser._id,
      isDemo: true,
    },
    {
      officer: fmoArakuOff._id,
      user: fmoArakuUser._id,
      role: ROLES.FIELD_OFFICER,
      district: 'Visakhapatnam',
      mandals: ['Araku Valley', 'Paderu'],
      villages: ['Padmapuram', 'Chintapalli'],
      assignedBy: adVizagUser._id,
      isDemo: true,
    },
  ]);

  // 7. Artisans
  const [artisan1, artisan2, artisan3, artisan4, artisan5] = await Artisan.insertMany([
    {
      user: artisanUser1._id,
      registrationCode: 'VC-ART-2026-001',
      fullName: 'Chinnayya Achari',
      phone: '9848000101',
      email: 'artisan.etikoppaka@villcraft.demo',
      profilePhotoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=85',
      address: {
        village: 'Etikoppaka',
        mandal: 'Yelamanchili',
        district: 'Visakhapatnam',
        state: 'Andhra Pradesh',
        pinCode: '531082',
        coordinates: { lat: 17.4882, lng: 82.7429 },
      },
      craftInfo: {
        category: categoryMap['Wooden handicrafts']._id,
        categoryName: 'Wooden handicrafts',
        specialization: 'Etikoppaka Natural Lacquerware Wooden Toys',
        yearsOfExperience: 24,
        description: 'Third-generation Ankudu wood carver using natural vegetable dyes and lac on turning lathes.',
        productionCapacity: '180 handcrafted sets / month',
        workerCount: 6,
      },
      documents: {
        craftPhotoUrls: ['https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=1200&q=85'],
        workshopPhotoUrls: ['https://images.unsplash.com/photo-1452860606245-08befc0ff44b?auto=format&fit=crop&w=1200&q=85'],
      },
      verificationStatus: 'approved',
      verificationRemarks: 'Verified workshop & natural dye process during field inspection (Demo).',
      verifiedBy: adVizagUser._id,
      verifiedAt: new Date(Date.now() - 15 * 86400000),
      schemesEnrolled: [schemes[0]._id],
      infrastructureNeeds: ['Solar-powered lathe backup'],
      isDemo: true,
    },
    {
      user: artisanUser2._id,
      registrationCode: 'VC-ART-2026-002',
      fullName: 'Gowri Shankar Korra',
      phone: '9848000102',
      email: 'artisan.araku@villcraft.demo',
      profilePhotoUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=600&q=85',
      address: {
        village: 'Padmapuram',
        mandal: 'Araku Valley',
        district: 'Visakhapatnam',
        state: 'Andhra Pradesh',
        pinCode: '531149',
        coordinates: { lat: 18.3273, lng: 82.8775 },
      },
      craftInfo: {
        category: categoryMap['Bamboo and cane crafts']._id,
        categoryName: 'Bamboo and cane crafts',
        specialization: 'Araku Hill Bamboo Basketry & Tribal Dokra Accents',
        yearsOfExperience: 16,
        description: 'Crafts durable woven bamboo lampshades, spice baskets, and traditional tribal utility ware.',
        productionCapacity: '120 pieces / month',
        workerCount: 8,
      },
      documents: {
        craftPhotoUrls: [
          'https://images.unsplash.com/photo-1590736969955-71cc94901144?auto=format&fit=crop&w=1200&q=85',
          'https://images.unsplash.com/photo-1582582621959-48d27397dc69?auto=format&fit=crop&w=1200&q=85',
        ],
        workshopPhotoUrls: ['https://images.unsplash.com/photo-1452860606245-08befc0ff44b?auto=format&fit=crop&w=1200&q=85'],
      },
      verificationStatus: 'approved',
      verificationRemarks: 'Verified bamboo cooperative unit (Demo).',
      verifiedBy: adVizagUser._id,
      verifiedAt: new Date(Date.now() - 12 * 86400000),
      schemesEnrolled: [schemes[0]._id, schemes[2]._id],
      infrastructureNeeds: ['Bamboo seasoning & treatment tank'],
      isDemo: true,
    },
    {
      user: artisanUser3._id,
      registrationCode: 'VC-ART-2026-003',
      fullName: 'Satyavati Kummari',
      phone: '9848000103',
      email: 'artisan.terracotta@villcraft.demo',
      profilePhotoUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=85',
      address: {
        village: 'Burugupudi',
        mandal: 'Kadiam',
        district: 'East Godavari',
        state: 'Andhra Pradesh',
        pinCode: '533126',
        coordinates: { lat: 16.9255, lng: 81.8254 },
      },
      craftInfo: {
        category: categoryMap['Terracotta']._id,
        categoryName: 'Terracotta',
        specialization: 'Godavari River Clay Terracotta Planters & Culinary Pots',
        yearsOfExperience: 19,
        description: 'Hand-thrown earthenware pots, water coolers, and carved garden lamps fired in eco-kilns.',
        productionCapacity: '240 units / month',
        workerCount: 5,
      },
      documents: {
        craftPhotoUrls: ['https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1200&q=85'],
        workshopPhotoUrls: ['https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1200&q=85'],
      },
      verificationStatus: 'approved',
      verificationRemarks: 'Verified terracotta pottery unit in Kadiam mandal (Demo).',
      verifiedBy: adGodavariUser._id,
      verifiedAt: new Date(Date.now() - 10 * 86400000),
      schemesEnrolled: [schemes[0]._id],
      infrastructureNeeds: ['Smokeless clay kiln'],
      isDemo: true,
    },
    {
      user: artisanUser4._id,
      registrationCode: 'VC-ART-2026-004',
      fullName: 'Venkataramana Weaver',
      phone: '9848000104',
      email: 'artisan.handloom@villcraft.demo',
      profilePhotoUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=85',
      address: {
        village: 'Uppada',
        mandal: 'Peddapuram',
        district: 'East Godavari',
        state: 'Andhra Pradesh',
        pinCode: '533448',
        coordinates: { lat: 17.0785, lng: 82.3338 },
      },
      craftInfo: {
        category: categoryMap['Handloom and textiles']._id,
        categoryName: 'Handloom and textiles',
        specialization: 'Uppada Jamdani Handloom Sarees & Cotton Stoles',
        yearsOfExperience: 28,
        description: 'Fine cotton-silk jamdani weaving using two-shuttle pit looms and natural zari motifs.',
        productionCapacity: '35 sarees / month',
        workerCount: 4,
      },
      documents: {
        craftPhotoUrls: ['https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1200&q=85'],
        workshopPhotoUrls: ['https://images.unsplash.com/photo-1452860606245-08befc0ff44b?auto=format&fit=crop&w=1200&q=85'],
      },
      verificationStatus: 'approved',
      verificationRemarks: 'Verified pit-loom cluster workshop (Demo).',
      verifiedBy: adGodavariUser._id,
      verifiedAt: new Date(Date.now() - 8 * 86400000),
      schemesEnrolled: [schemes[1]._id],
      infrastructureNeeds: ['Solar loom lighting'],
      isDemo: true,
    },
    {
      user: artisanUser5._id,
      registrationCode: 'VC-ART-2026-005',
      fullName: 'Malleswari Korra',
      phone: '9848000105',
      email: 'artisan.pending@villcraft.demo',
      profilePhotoUrl: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=600&q=85',
      address: {
        village: 'Chintapalli',
        mandal: 'Paderu',
        district: 'Visakhapatnam',
        state: 'Andhra Pradesh',
        pinCode: '531111',
        coordinates: { lat: 17.8705, lng: 82.3492 },
      },
      craftInfo: {
        category: categoryMap['Palm leaf crafts']._id,
        categoryName: 'Palm leaf crafts',
        specialization: 'Palmyra Palm Leaf Utility Trays & Storage Boxes',
        yearsOfExperience: 9,
        description: 'Sun-dried palmyra leaf weaving dyed with turmeric and indigo.',
        productionCapacity: '90 boxes / month',
        workerCount: 3,
      },
      documents: {
        craftPhotoUrls: ['https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=1200&q=85'],
        workshopPhotoUrls: ['https://images.unsplash.com/photo-1452860606245-08befc0ff44b?auto=format&fit=crop&w=1200&q=85'],
      },
      verificationStatus: 'pending',
      verificationRemarks: 'Awaiting field verification visit (Demo).',
      schemesEnrolled: [],
      infrastructureNeeds: ['Raw leaf storage shed'],
      isDemo: true,
    },
  ]);

  // 8. Products
  const products = await Product.insertMany([
    {
      artisan: artisan1._id,
      user: artisanUser1._id,
      name: 'Etikoppaka Lacquer Wooden Doll Set (Set of 3)',
      slug: 'etikoppaka-lacquer-wooden-doll-set-demo',
      description: 'Hand-turned soft Ankudu wood figurines finished with natural lac and turmeric/kumkum plant dyes. Safe, smooth, and timeless heritage decor.',
      category: categoryMap['Wooden handicrafts']._id,
      categoryName: 'Wooden handicrafts',
      price: 1250,
      stock: 24,
      images: ['/products/etikoppaka-dolls.jpg'],
      handmadeDetails: 'Turned on traditional wooden lathe and polished with screw-pine leaf.',
      dimensions: '18 cm x 8 cm x 8 cm',
      shippingInfo: 'Packed in biodegradable honeycomb wrap; ships within 3 days.',
      location: { village: 'Etikoppaka', mandal: 'Yelamanchili', district: 'Visakhapatnam', state: 'Andhra Pradesh' },
      ratingAverage: 4.8,
      ratingCount: 2,
      totalSold: 18,
      isDemo: true,
    },
    {
      artisan: artisan1._id,
      user: artisanUser1._id,
      name: 'Traditional Wooden Spice Box & Spoon',
      slug: 'traditional-wooden-spice-box-demo',
      description: 'Seven-compartment handcrafted wooden masala box with natural beeswax finish.',
      category: categoryMap['Handmade decorative products']._id,
      categoryName: 'Handmade decorative products',
      price: 980,
      stock: 15,
      images: ['/products/wooden-spice-box.jpg'],
      handmadeDetails: 'Seasoned Wrightia tinctoria wood with natural oil polish.',
      dimensions: '22 cm diameter x 7 cm height',
      location: { village: 'Etikoppaka', mandal: 'Yelamanchili', district: 'Visakhapatnam', state: 'Andhra Pradesh' },
      ratingAverage: 4.5,
      ratingCount: 1,
      totalSold: 11,
      isDemo: true,
    },
    {
      artisan: artisan2._id,
      user: artisanUser2._id,
      name: 'Araku Woven Bamboo Pendant Lampshade',
      slug: 'araku-woven-bamboo-pendant-lampshade-demo',
      description: 'Hand-split hill bamboo strips woven into an airy geometric lampshade casting warm natural shadows.',
      category: categoryMap['Bamboo and cane crafts']._id,
      categoryName: 'Bamboo and cane crafts',
      price: 1490,
      stock: 18,
      images: ['/products/bamboo-lampshade.jpg'],
      handmadeDetails: '100% seasoned Eastern Ghats bamboo, smoke-treated against pests.',
      dimensions: '35 cm x 35 cm x 28 cm',
      location: { village: 'Padmapuram', mandal: 'Araku Valley', district: 'Visakhapatnam', state: 'Andhra Pradesh' },
      ratingAverage: 4.9,
      ratingCount: 1,
      totalSold: 22,
      isDemo: true,
    },
    {
      artisan: artisan2._id,
      user: artisanUser2._id,
      name: 'Tribal Dokra Brass & Bell-Metal Peacock Diya',
      slug: 'tribal-dokra-brass-peacock-diya-demo',
      description: 'Lost-wax cast brass lamp featuring intricate tribal coiled-wire detailing.',
      category: categoryMap['Tribal handicrafts']._id,
      categoryName: 'Tribal handicrafts',
      price: 1850,
      stock: 10,
      images: ['/products/dokra-peacock-diya.jpg'],
      handmadeDetails: 'Traditional beeswax lost-wax casting technique; each piece is one-of-a-kind.',
      dimensions: '16 cm x 12 cm x 22 cm',
      location: { village: 'Padmapuram', mandal: 'Araku Valley', district: 'Visakhapatnam', state: 'Andhra Pradesh' },
      ratingAverage: 5.0,
      ratingCount: 1,
      totalSold: 9,
      isDemo: true,
    },
    {
      artisan: artisan3._id,
      user: artisanUser3._id,
      name: 'Godavari Terracotta Cooling Clay Jug & Tumblers',
      slug: 'godavari-terracotta-cooling-clay-jug-demo',
      description: 'Porous unglazed terracotta water jug with two matching cups that naturally cools drinking water.',
      category: categoryMap['Terracotta']._id,
      categoryName: 'Terracotta',
      price: 760,
      stock: 30,
      images: ['https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1200&q=85'],
      handmadeDetails: 'Wheel-thrown fine alluvial clay, wood-fired in village kiln.',
      dimensions: '26 cm height, 2.5 L capacity',
      location: { village: 'Burugupudi', mandal: 'Kadiam', district: 'East Godavari', state: 'Andhra Pradesh' },
      ratingAverage: 4.7,
      ratingCount: 1,
      totalSold: 31,
      isDemo: true,
    },
    {
      artisan: artisan3._id,
      user: artisanUser3._id,
      name: 'Hand-Carved Clay Earthen Curd & Biryani Pot',
      slug: 'hand-carved-clay-earthen-pot-demo',
      description: 'Pre-seasoned rustic clay cooking handi ideal for slow cooking and setting thick curd.',
      category: categoryMap['Pottery and clay products']._id,
      categoryName: 'Pottery and clay products',
      price: 620,
      stock: 20,
      images: ['https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=1200&q=85'],
      handmadeDetails: 'Natural red clay burnished with river stone.',
      dimensions: '20 cm diameter x 15 cm height',
      location: { village: 'Burugupudi', mandal: 'Kadiam', district: 'East Godavari', state: 'Andhra Pradesh' },
      ratingAverage: 4.6,
      ratingCount: 1,
      totalSold: 14,
      isDemo: true,
    },
    {
      artisan: artisan4._id,
      user: artisanUser4._id,
      name: 'Uppada Jamdani Forest Green Handloom Saree',
      slug: 'uppada-jamdani-forest-green-saree-demo',
      description: 'Feather-light handwoven cotton-silk saree featuring gold zari floral jamdani motifs along the pallu.',
      category: categoryMap['Handloom and textiles']._id,
      categoryName: 'Handloom and textiles',
      price: 4850,
      stock: 7,
      images: ['/handloom-textiles.webp'],
      handmadeDetails: '12 days of two-artisan pit-loom weaving.',
      dimensions: '6.2 meters including blouse piece',
      location: { village: 'Uppada', mandal: 'Peddapuram', district: 'East Godavari', state: 'Andhra Pradesh' },
      ratingAverage: 4.9,
      ratingCount: 1,
      totalSold: 6,
      isDemo: true,
    },
    {
      artisan: artisan4._id,
      user: artisanUser4._id,
      name: 'Natural Indigo Palm Leaf Jewellery Organizer',
      slug: 'natural-indigo-palm-leaf-organizer-demo',
      description: 'Eco-friendly woven palmyra palm leaf box dyed in natural botanical tones.',
      category: categoryMap['Palm leaf crafts']._id,
      categoryName: 'Palm leaf crafts',
      price: 540,
      stock: 25,
      images: ['/palm-leaf-craft.jpg'],
      handmadeDetails: 'Hand-braided dried palm strips with fitted lid.',
      dimensions: '20 cm x 14 cm x 9 cm',
      location: { village: 'Uppada', mandal: 'Peddapuram', district: 'East Godavari', state: 'Andhra Pradesh' },
      ratingAverage: 4.4,
      ratingCount: 0,
      totalSold: 8,
      isDemo: true,
    },
    {
      artisan: artisan2._id,
      user: artisanUser2._id,
      name: 'Heritage Terracotta & Brass Beaded Necklace Set',
      slug: 'heritage-terracotta-brass-necklace-demo',
      description: 'Hand-painted baked clay beads paired with antique-finish dokra brass pendant and earrings.',
      category: categoryMap['Traditional jewellery']._id,
      categoryName: 'Traditional jewellery',
      price: 890,
      stock: 19,
      images: ['/products/terracotta-brass-necklace.jpg'],
      handmadeDetails: 'Lightweight kiln-fired clay beads with skin-safe brass.',
      dimensions: '44 cm adjustable cord',
      location: { village: 'Padmapuram', mandal: 'Araku Valley', district: 'Visakhapatnam', state: 'Andhra Pradesh' },
      ratingAverage: 4.7,
      ratingCount: 0,
      totalSold: 12,
      isDemo: true,
    },
    {
      artisan: artisan3._id,
      user: artisanUser3._id,
      name: 'Hand-Chiseled Soapstone Lotus Tea-Light Holder',
      slug: 'hand-chiseled-soapstone-lotus-demo',
      description: 'Soft grey-green soapstone carved with open-work lotus petals for ambient candlelight.',
      category: categoryMap['Stone crafts']._id,
      categoryName: 'Stone crafts',
      price: 1120,
      stock: 12,
      images: ['/products/soapstone-lotus-holder.jpg'],
      handmadeDetails: 'Hand-chiseled from single soapstone block and water-polished.',
      dimensions: '13 cm diameter x 11 cm height',
      location: { village: 'Burugupudi', mandal: 'Kadiam', district: 'East Godavari', state: 'Andhra Pradesh' },
      ratingAverage: 4.6,
      ratingCount: 0,
      totalSold: 5,
      isDemo: true,
    },
  ]);

  // 9. Orders & Payments (labelled demo)
  const order1 = await Order.create({
    orderNumber: 'VC-ORD-DEMO-1001',
    customer: customerUser1._id,
    items: [
      {
        product: products[0]._id,
        artisan: artisan1._id,
        productName: products[0].name,
        productImage: products[0].images[0],
        quantity: 2,
        unitPrice: 1250,
        lineTotal: 2500,
        itemStatus: 'delivered',
      },
      {
        product: products[2]._id,
        artisan: artisan2._id,
        productName: products[2].name,
        productImage: products[2].images[0],
        quantity: 1,
        unitPrice: 1490,
        lineTotal: 1490,
        itemStatus: 'shipped',
      },
    ],
    shippingAddress: {
      fullName: 'Meera Krishnan',
      phone: '9848000201',
      addressLine1: '42 Beach Road, MVP Colony',
      city: 'Visakhapatnam',
      district: 'Visakhapatnam',
      state: 'Andhra Pradesh',
      pinCode: '530017',
    },
    subtotal: 3990,
    shippingFee: 0,
    totalAmount: 3990,
    paymentMethod: 'cod',
    paymentStatus: 'paid',
    orderStatus: 'shipped',
    statusHistory: [
      { status: 'placed', note: 'Demo order placed', updatedBy: customerUser1._id },
      { status: 'confirmed', note: 'Artisan confirmed stock', updatedBy: artisanUser1._id },
      { status: 'shipped', note: 'Dispatched via India Post Parcel (Demo)', updatedBy: artisanUser1._id },
    ],
    isDemo: true,
  });

  const order2 = await Order.create({
    orderNumber: 'VC-ORD-DEMO-1002',
    customer: customerUser2._id,
    items: [
      {
        product: products[6]._id,
        artisan: artisan4._id,
        productName: products[6].name,
        productImage: products[6].images[0],
        quantity: 1,
        unitPrice: 4850,
        lineTotal: 4850,
        itemStatus: 'delivered',
      },
    ],
    shippingAddress: {
      fullName: 'Arjun Deshmukh',
      phone: '9848000202',
      addressLine1: '18 Danavaipeta Main Road',
      city: 'Rajahmundry',
      district: 'East Godavari',
      state: 'Andhra Pradesh',
      pinCode: '533103',
    },
    subtotal: 4850,
    shippingFee: 0,
    totalAmount: 4850,
    paymentMethod: 'cod',
    paymentStatus: 'paid',
    orderStatus: 'delivered',
    statusHistory: [
      { status: 'placed', note: 'Demo order placed', updatedBy: customerUser2._id },
      { status: 'delivered', note: 'Delivered to customer (Demo)', updatedBy: artisanUser4._id },
    ],
    isDemo: true,
  });

  await Payment.insertMany([
    {
      order: order1._id,
      customer: customerUser1._id,
      provider: 'cod',
      amount: 3990,
      status: 'pending_cod',
      isDemo: true,
    },
    {
      order: order2._id,
      customer: customerUser2._id,
      provider: 'cod',
      amount: 4850,
      status: 'captured',
      verifiedAt: new Date(),
      isDemo: true,
    },
  ]);

  await Cart.create({
    user: customerUser1._id,
    items: [{ product: products[4]._id, quantity: 1 }],
  });

  await Wishlist.create({
    user: customerUser1._id,
    products: [products[3]._id, products[6]._id],
  });

  await Review.insertMany([
    {
      product: products[0]._id,
      artisan: artisan1._id,
      customer: customerUser1._id,
      rating: 5,
      title: 'Vibrant natural colours and smooth finish',
      comment: 'Authentic Etikoppaka craftsmanship. Zero chemical smell and wonderful packaging.',
      isVerifiedPurchase: true,
      isDemo: true,
    },
    {
      product: products[6]._id,
      artisan: artisan4._id,
      customer: customerUser2._id,
      rating: 5,
      title: 'Exquisite handloom weave',
      comment: 'Gifted to my mother; the jamdani pallu detailing is remarkable.',
      isVerifiedPurchase: true,
      isDemo: true,
    },
  ]);

  // 10. Inspection Reports + Approval Audit Trail + Monitoring Tasks
  const rep1 = await InspectionReport.create({
    reportId: 'VC-REP-2026-001',
    submittedBy: fmoEtikoppakaUser._id,
    officerName: fmoEtikoppakaUser.fullName,
    designation: ROLES.FIELD_OFFICER,
    currentReviewerRole: 'completed',
    assignedAssistantDirector: adVizagUser._id,
    assignedDeputyDirector: ddVizagUser._id,
    artisan: artisan1._id,
    artisanName: artisan1.fullName,
    artisanRegistrationId: artisan1.registrationCode,
    location: {
      village: 'Etikoppaka',
      mandal: 'Yelamanchili',
      district: 'Visakhapatnam',
      gpsCoordinates: { lat: 17.4882, lng: 82.7429, capturedAt: new Date(Date.now() - 14 * 86400000) },
    },
    craftCategory: 'Wooden handicrafts',
    productionStatus: 'active_growing',
    numberOfWorkers: 6,
    machineryAndInfrastructure: '4 electric turning lathes in good condition; needs solar backup for frequent voltage drops.',
    marketingChallenges: 'Direct export packaging guidance needed.',
    financialChallenges: 'Raw Ankudu wood procurement prices rose 12% seasonally.',
    trainingRequirements: 'Digital product photography & e-commerce catalog training.',
    schemeAwarenessStatus: 'Enrolled in VC-SCH-01',
    schemesRecommended: ['Rural Craft Toolkits & Modernisation Grant (Demo)'],
    artisanFeedback: 'Online VillCraft marketplace inquiries have increased orders.',
    photographs: ['/uploads/demo/workshop-scene.svg'],
    inspectionDate: new Date(Date.now() - 14 * 86400000),
    observations: 'Workshop is clean, child-labour free, and actively using natural lac dyes.',
    officerRemarks: 'Recommended for solar lathe backup under annual district plan.',
    recommendations: 'Approve toolkit subsidy and include in District Export Expo.',
    status: 'approved',
    latestReviewRemarks: 'Approved by Deputy Director for District Monitoring Report.',
    isDistrictReportIncluded: true,
    isDemo: true,
  });

  const rep2 = await InspectionReport.create({
    reportId: 'VC-REP-2026-002',
    submittedBy: fmoArakuUser._id,
    officerName: fmoArakuUser.fullName,
    designation: ROLES.FIELD_OFFICER,
    currentReviewerRole: 'deputy_director',
    assignedAssistantDirector: adVizagUser._id,
    assignedDeputyDirector: ddVizagUser._id,
    artisan: artisan2._id,
    artisanName: artisan2.fullName,
    artisanRegistrationId: artisan2.registrationCode,
    location: {
      village: 'Padmapuram',
      mandal: 'Araku Valley',
      district: 'Visakhapatnam',
      gpsCoordinates: { lat: 18.3273, lng: 82.8775, capturedAt: new Date(Date.now() - 4 * 86400000) },
    },
    craftCategory: 'Bamboo and cane crafts',
    productionStatus: 'stable',
    numberOfWorkers: 8,
    machineryAndInfrastructure: 'Manual splitting knives and drying rack; lacks chemical-free bamboo treatment tank.',
    marketingChallenges: 'High freight cost from Araku Valley to Visakhapatnam hub.',
    financialChallenges: 'Working capital cycle takes 45 days.',
    trainingRequirements: 'Contemporary bamboo lighting design workshop.',
    schemeAwarenessStatus: 'Partially Aware',
    schemesRecommended: ['Tribal Heritage Design & Marketing Fellowship (Demo)'],
    artisanFeedback: 'Requests shared cluster transport every Tuesday.',
    photographs: ['/uploads/demo/bamboo-basket.svg'],
    inspectionDate: new Date(Date.now() - 4 * 86400000),
    observations: 'Cooperative of 8 tribal artisans producing uniform lampshade quality.',
    officerRemarks: 'Forwarded to Deputy Director for infrastructure sanction.',
    recommendations: 'Sanction common bamboo treatment tank at Padmapuram cluster.',
    status: 'under_review',
    latestReviewRemarks: 'Reviewed by Assistant Director; forwarded to Deputy Director.',
    isDemo: true,
  });

  const rep3 = await InspectionReport.create({
    reportId: 'VC-REP-2026-003',
    submittedBy: fmoArakuUser._id,
    officerName: fmoArakuUser.fullName,
    designation: ROLES.FIELD_OFFICER,
    currentReviewerRole: 'assistant_director',
    assignedAssistantDirector: adVizagUser._id,
    assignedDeputyDirector: ddVizagUser._id,
    artisan: artisan5._id,
    artisanName: artisan5.fullName,
    artisanRegistrationId: artisan5.registrationCode,
    location: {
      village: 'Chintapalli',
      mandal: 'Paderu',
      district: 'Visakhapatnam',
      gpsCoordinates: { lat: 17.8705, lng: 82.3492, capturedAt: new Date(Date.now() - 2 * 86400000) },
    },
    craftCategory: 'Palm leaf crafts',
    productionStatus: 'needs_support',
    numberOfWorkers: 3,
    machineryAndInfrastructure: 'Open veranda workspace; monsoon dampness affects dried palm leaves.',
    marketingChallenges: 'No local packaging cartons.',
    financialChallenges: 'Needs micro-credit Rs. 25,000 for raw material stocking.',
    trainingRequirements: 'Natural dye fastness training.',
    schemeAwarenessStatus: 'Needs Orientation',
    schemesRecommended: ['Tribal Heritage Design & Marketing Fellowship (Demo)'],
    artisanFeedback: 'Needs verification approval to start selling on VillCraft.',
    photographs: ['/uploads/demo/palm-leaf-box.svg'],
    inspectionDate: new Date(Date.now() - 2 * 86400000),
    observations: 'Initial field verification completed; worker count and workshop photos attached.',
    officerRemarks: 'Submitted to Assistant Director for verification decision.',
    recommendations: 'Approve artisan onboarding and schedule dye training.',
    status: 'submitted',
    latestReviewRemarks: 'Pending Assistant Director review.',
    isDemo: true,
  });

  const rep4 = await InspectionReport.create({
    reportId: 'VC-REP-2026-004',
    submittedBy: adGodavariUser._id,
    officerName: adGodavariUser.fullName,
    designation: ROLES.ASSISTANT_DIRECTOR,
    currentReviewerRole: 'deputy_director',
    assignedAssistantDirector: adGodavariUser._id,
    assignedDeputyDirector: ddGodavariUser._id,
    artisan: artisan3._id,
    artisanName: artisan3.fullName,
    artisanRegistrationId: artisan3.registrationCode,
    location: {
      village: 'Burugupudi',
      mandal: 'Kadiam',
      district: 'East Godavari',
      gpsCoordinates: { lat: 16.9255, lng: 81.8254, capturedAt: new Date(Date.now() - 6 * 86400000) },
    },
    craftCategory: 'Terracotta',
    productionStatus: 'active_growing',
    numberOfWorkers: 5,
    machineryAndInfrastructure: '2 electric potter wheels; traditional open kiln needs chimney upgrade.',
    marketingChallenges: 'Breakage during long-distance courier shipping.',
    financialChallenges: 'Kiln firewood cost rising.',
    trainingRequirements: 'Protective foam-free corrugated packaging training.',
    schemeAwarenessStatus: 'Aware',
    schemesRecommended: ['Rural Craft Toolkits & Modernisation Grant (Demo)'],
    artisanFeedback: 'High demand for terracotta water jugs.',
    photographs: ['/uploads/demo/terracotta-pot.svg'],
    inspectionDate: new Date(Date.now() - 6 * 86400000),
    observations: 'Strong production volume; packaging upgrade needed before monsoon.',
    officerRemarks: 'Please attach exact kiln quotation before final DD sign-off.',
    recommendations: 'Provide upgraded smokeless kiln grant.',
    status: 'returned_for_correction',
    latestReviewRemarks: 'Returned by Deputy Director: please attach estimated kiln upgrade cost.',
    isDemo: true,
  });

  await ReportApproval.insertMany([
    {
      report: rep1._id,
      reportId: rep1.reportId,
      actor: fmoEtikoppakaUser._id,
      actorName: fmoEtikoppakaUser.fullName,
      actorRole: ROLES.FIELD_OFFICER,
      action: 'submitted',
      fromStatus: 'draft',
      toStatus: 'submitted',
      remarks: 'Initial field inspection submitted (Demo).',
      isDemo: true,
    },
    {
      report: rep1._id,
      reportId: rep1.reportId,
      actor: adVizagUser._id,
      actorName: adVizagUser.fullName,
      actorRole: ROLES.ASSISTANT_DIRECTOR,
      action: 'forwarded_to_dd',
      fromStatus: 'submitted',
      toStatus: 'under_review',
      remarks: 'Verified field metrics and forwarded to Deputy Director (Demo).',
      isDemo: true,
    },
    {
      report: rep1._id,
      reportId: rep1.reportId,
      actor: ddVizagUser._id,
      actorName: ddVizagUser.fullName,
      actorRole: ROLES.DEPUTY_DIRECTOR,
      action: 'approved',
      fromStatus: 'under_review',
      toStatus: 'approved',
      remarks: 'Approved for District Monitoring Report (Demo).',
      isDemo: true,
    },
    {
      report: rep2._id,
      reportId: rep2.reportId,
      actor: fmoArakuUser._id,
      actorName: fmoArakuUser.fullName,
      actorRole: ROLES.FIELD_OFFICER,
      action: 'submitted',
      fromStatus: 'draft',
      toStatus: 'submitted',
      remarks: 'Submitted Padmapuram bamboo cluster report (Demo).',
      isDemo: true,
    },
    {
      report: rep2._id,
      reportId: rep2.reportId,
      actor: adVizagUser._id,
      actorName: adVizagUser.fullName,
      actorRole: ROLES.ASSISTANT_DIRECTOR,
      action: 'forwarded_to_dd',
      fromStatus: 'submitted',
      toStatus: 'under_review',
      remarks: 'Endorsed bamboo treatment tank proposal (Demo).',
      isDemo: true,
    },
    {
      report: rep4._id,
      reportId: rep4.reportId,
      actor: ddGodavariUser._id,
      actorName: ddGodavariUser.fullName,
      actorRole: ROLES.DEPUTY_DIRECTOR,
      action: 'returned_for_correction',
      fromStatus: 'under_review',
      toStatus: 'returned_for_correction',
      remarks: 'Please attach estimated smokeless kiln upgrade cost (Demo).',
      isDemo: true,
    },
  ]);

  await MonitoringTask.insertMany([
    {
      taskCode: 'VC-TSK-001',
      title: 'Verify Chintapalli Palm Leaf Artisan Onboarding (Demo)',
      description: 'Conduct workshop verification and confirm document authenticity for Malleswari Korra.',
      assignedTo: fmoArakuUser._id,
      assignedBy: adVizagUser._id,
      district: 'Visakhapatnam',
      mandal: 'Paderu',
      village: 'Chintapalli',
      artisan: artisan5._id,
      scheduledDate: new Date(Date.now() + 2 * 86400000),
      priority: 'high',
      status: 'in_progress',
      linkedReport: rep3._id,
      isDemo: true,
    },
    {
      taskCode: 'VC-TSK-002',
      title: 'Monthly Etikoppaka Cluster Production Audit (Demo)',
      description: 'Review natural lac stock and worker safety checklist.',
      assignedTo: fmoEtikoppakaUser._id,
      assignedBy: ddVizagUser._id,
      district: 'Visakhapatnam',
      mandal: 'Yelamanchili',
      village: 'Etikoppaka',
      artisan: artisan1._id,
      scheduledDate: new Date(Date.now() + 5 * 86400000),
      priority: 'medium',
      status: 'assigned',
      isDemo: true,
    },
  ]);

  await Notification.insertMany([
    {
      recipient: adVizagUser._id,
      title: 'New Field Report Submitted (Demo)',
      message: 'VC-REP-2026-003 from Chintapalli is awaiting your review.',
      type: 'report',
      link: '/dashboard/assistant-director/reports',
      isDemo: true,
    },
    {
      recipient: ddVizagUser._id,
      title: 'Report Forwarded for Approval (Demo)',
      message: 'VC-REP-2026-002 (Padmapuram Bamboo Cluster) is ready for Deputy Director review.',
      type: 'report',
      link: '/dashboard/deputy-director/reports',
      isDemo: true,
    },
    {
      recipient: artisanUser1._id,
      title: 'New Marketplace Order (Demo)',
      message: 'Order VC-ORD-DEMO-1001 includes 2x Etikoppaka Lacquer Wooden Doll Set.',
      type: 'order',
      link: '/dashboard/artisan/orders',
      isDemo: true,
    },
  ]);

  await AuditLog.create({
    actor: superAdminUser._id,
    actorName: superAdminUser.fullName,
    actorRole: ROLES.SUPER_ADMIN,
    action: 'DEMO_SEED_INITIALIZED',
    resourceType: 'System',
    details: { message: 'Demo dataset initialized (clearly marked isDemo: true)' },
    isDemo: true,
  });

  console.log('[Seed] VillCraft demo dataset created successfully.');
}

async function ensureBaseDefaults() {
  ensureDemoCraftSvgs();

  const existingSettings = await PlatformSetting.findOne({ key: 'default' });
  if (!existingSettings) {
    await PlatformSetting.create({
      key: 'default',
      platformName: 'VILLCRAFT',
      tagline: 'Connecting Rural Artisans to the Digital World.',
      commissionPercent: 5,
      shippingFlatFee: 60,
      freeShippingThreshold: 1500,
      allowNewArtisanRegistrations: true,
      maintenanceMode: false,
      supportEmail: 'support@villcraft.org',
      supportPhone: '+91-800-120-4545',
    });
  }

  const existingCatCount = await Category.countDocuments();
  if (existingCatCount === 0) {
    await Category.insertMany(
      CRAFT_CATEGORIES.map((name, idx) => ({
        name,
        slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        description: `Authentic rural ${name.toLowerCase()} crafted by verified village artisans.`,
        displayOrder: idx + 1,
        isActive: true,
        isDemo: false,
      }))
    );
  }
}

if (require.main === module) {
  require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });
  const { connectDB, disconnectDB } = require('../config/db');
  connectDB()
    .then(() => seedDemoData())
    .then(() => disconnectDB())
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}

module.exports = { seedDemoData, ensureDemoCraftSvgs, ensureBaseDefaults };
