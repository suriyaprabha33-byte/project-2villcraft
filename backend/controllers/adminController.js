const User = require('../models/User');
const Officer = require('../models/Officer');
const OfficerAssignment = require('../models/OfficerAssignment');
const Artisan = require('../models/Artisan');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Order = require('../models/Order');
const InspectionReport = require('../models/InspectionReport');
const AuditLog = require('../models/AuditLog');
const PlatformSetting = require('../models/PlatformSetting');
const { OFFICER_ROLES, ROLES } = require('../config/constants');
const { asyncHandler } = require('../middleware/errorHandler');
const { logAudit } = require('../services/auditService');

const getOverviewStats = asyncHandler(async (_req, res) => {
  const [
    totalUsers,
    totalArtisans,
    approvedArtisans,
    pendingArtisans,
    totalCustomers,
    totalOfficers,
    totalProducts,
    totalOrders,
    totalReports,
    approvedReports,
    districtStats,
  ] = await Promise.all([
    User.countDocuments(),
    Artisan.countDocuments(),
    Artisan.countDocuments({ verificationStatus: 'approved' }),
    Artisan.countDocuments({ verificationStatus: 'pending' }),
    User.countDocuments({ role: ROLES.CUSTOMER }),
    Officer.countDocuments(),
    Product.countDocuments(),
    Order.countDocuments(),
    InspectionReport.countDocuments(),
    InspectionReport.countDocuments({ status: 'approved' }),
    Artisan.aggregate([
      {
        $group: {
          _id: '$address.district',
          totalArtisans: { $sum: 1 },
          approvedArtisans: {
            $sum: { $cond: [{ $eq: ['$verificationStatus', 'approved'] }, 1, 0] },
          },
          totalWorkers: { $sum: '$craftInfo.workerCount' },
        },
      },
      { $sort: { totalArtisans: -1 } },
    ]),
  ]);

  res.json({
    success: true,
    stats: {
      totalUsers,
      totalArtisans,
      approvedArtisans,
      pendingArtisans,
      totalCustomers,
      totalOfficers,
      totalProducts,
      totalOrders,
      totalReports,
      approvedReports,
    },
    districtStats,
  });
});

const listOfficers = asyncHandler(async (req, res) => {
  const filter = {};
  if ([ROLES.DEPUTY_DIRECTOR, ROLES.ASSISTANT_DIRECTOR].includes(req.user.role)) {
    if (!req.assignment?.district) {
      return res.json({ success: true, officers: [] });
    }
    const districtAssignments = await OfficerAssignment.find({ district: req.assignment.district, isActive: true }).lean();
    const userIds = districtAssignments.map((a) => a.user);
    filter.user = { $in: userIds };
  }

  const officers = await Officer.find(filter)
    .populate('user', 'fullName email phone role isActive isDemo lastLoginAt')
    .lean();

  const assignments = await OfficerAssignment.find({ isActive: true }).lean();
  const assignMap = Object.fromEntries(assignments.map((a) => [a.officer.toString(), a]));

  const merged = officers.map((o) => ({
    ...o,
    assignment: assignMap[o._id.toString()] || null,
  }));

  res.json({ success: true, officers: merged });
});

const createOfficer = asyncHandler(async (req, res) => {
  const { fullName, email, phone, password, designation, district, mandals = [], villages = [] } = req.body;

  if (!OFFICER_ROLES.includes(designation)) {
    return res.status(400).json({ success: false, message: 'Invalid officer designation' });
  }

  const normalizedEmail = String(email).toLowerCase().trim();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    return res.status(409).json({ success: false, message: 'Email already registered' });
  }

  const passwordHash = await User.hashPassword(password);
  const user = await User.create({
    fullName,
    email: normalizedEmail,
    phone: phone || '',
    passwordHash,
    role: designation,
    isDemo: false,
  });

  const prefixMap = {
    deputy_director: 'DD',
    assistant_director: 'AD',
    field_officer: 'FMO',
  };
  const employeeCode = `VC-${prefixMap[designation]}-${Date.now().toString().slice(-4)}`;

  const officer = await Officer.create({
    user: user._id,
    employeeCode,
    designation,
    phone: phone || '',
    isDemo: false,
  });

  const assignment = await OfficerAssignment.create({
    officer: officer._id,
    user: user._id,
    role: designation,
    district,
    mandals: Array.isArray(mandals) ? mandals : [],
    villages: Array.isArray(villages) ? villages : [],
    assignedBy: req.user._id,
    isDemo: false,
  });

  await logAudit({
    req,
    action: 'OFFICER_CREATED',
    resourceType: 'Officer',
    resourceId: officer._id,
    district,
    details: { employeeCode, designation, mandals, villages },
  });

  res.status(201).json({
    success: true,
    officer: { ...officer.toObject(), user, assignment },
  });
});

const updateOfficerAssignment = asyncHandler(async (req, res) => {
  const { district, mandals = [], villages = [] } = req.body;
  const officer = await Officer.findById(req.params.id);
  if (!officer) {
    return res.status(404).json({ success: false, message: 'Officer not found' });
  }

  const assignment = await OfficerAssignment.findOneAndUpdate(
    { officer: officer._id, isActive: true },
    {
      officer: officer._id,
      user: officer.user,
      role: officer.designation,
      district,
      mandals,
      villages,
      assignedBy: req.user._id,
      isActive: true,
    },
    { upsert: true, new: true }
  );

  await logAudit({
    req,
    action: 'OFFICER_ASSIGNMENT_UPDATED',
    resourceType: 'OfficerAssignment',
    resourceId: assignment._id,
    district,
    details: { mandals, villages },
  });

  res.json({ success: true, assignment });
});

const listUsers = asyncHandler(async (req, res) => {
  const { role, search } = req.query;
  const filter = {};
  if (role) filter.role = role;
  if (search) {
    const regex = new RegExp(search.trim(), 'i');
    filter.$or = [{ fullName: regex }, { email: regex }];
  }
  const users = await User.find(filter).select('-passwordHash').sort({ createdAt: -1 }).lean();
  res.json({ success: true, users });
});

const toggleUserStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }
  if (user._id.toString() === req.user._id.toString()) {
    return res.status(400).json({ success: false, message: 'Cannot deactivate your own account' });
  }
  user.isActive = !user.isActive;
  await user.save();

  await logAudit({
    req,
    action: 'USER_STATUS_TOGGLED',
    resourceType: 'User',
    resourceId: user._id,
    details: { isActive: user.isActive },
  });

  res.json({ success: true, user });
});

const listAllCategoriesAdmin = asyncHandler(async (_req, res) => {
  const categories = await Category.find().sort({ displayOrder: 1, name: 1 }).lean();
  res.json({ success: true, categories });
});

const createCategory = asyncHandler(async (req, res) => {
  const { name, description } = req.body;
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const category = await Category.create({ name, slug, description: description || '' });
  res.status(201).json({ success: true, category });
});

const toggleCategoryStatus = asyncHandler(async (req, res) => {
  const cat = await Category.findById(req.params.id);
  if (!cat) return res.status(404).json({ success: false, message: 'Category not found' });
  cat.isActive = !cat.isActive;
  await cat.save();
  res.json({ success: true, category: cat });
});

const listAllProductsAdmin = asyncHandler(async (_req, res) => {
  const products = await Product.find()
    .populate('artisan', 'fullName registrationCode address')
    .sort({ createdAt: -1 })
    .lean();
  res.json({ success: true, products });
});

const toggleProductActiveAdmin = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
  product.isActive = !product.isActive;
  await product.save();
  res.json({ success: true, product });
});

const listAuditLogs = asyncHandler(async (req, res) => {
  const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(100).lean();
  res.json({ success: true, logs });
});

const getPlatformSettings = asyncHandler(async (_req, res) => {
  let settings = await PlatformSetting.findOne({ key: 'default' }).lean();
  if (!settings) {
    settings = await PlatformSetting.create({ key: 'default' });
  }
  res.json({ success: true, settings });
});

const updatePlatformSettings = asyncHandler(async (req, res) => {
  const settings = await PlatformSetting.findOneAndUpdate(
    { key: 'default' },
    { $set: req.body },
    { upsert: true, new: true }
  );

  await logAudit({
    req,
    action: 'PLATFORM_SETTINGS_UPDATED',
    resourceType: 'PlatformSetting',
    resourceId: settings._id,
    details: req.body,
  });

  res.json({ success: true, settings });
});

module.exports = {
  getOverviewStats,
  listOfficers,
  createOfficer,
  updateOfficerAssignment,
  listUsers,
  toggleUserStatus,
  listAllCategoriesAdmin,
  createCategory,
  toggleCategoryStatus,
  listAllProductsAdmin,
  toggleProductActiveAdmin,
  listAuditLogs,
  getPlatformSettings,
  updatePlatformSettings,
};
