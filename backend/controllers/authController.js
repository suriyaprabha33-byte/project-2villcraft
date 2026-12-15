const User = require('../models/User');
const Artisan = require('../models/Artisan');
const Category = require('../models/Category');
const Officer = require('../models/Officer');
const OfficerAssignment = require('../models/OfficerAssignment');
const { ROLES } = require('../config/constants');
const { signToken } = require('../utils/jwt');
const { asyncHandler } = require('../middleware/errorHandler');
const { logAudit, createNotification } = require('../services/auditService');

async function buildUserSessionPayload(user) {
  let officer = null;
  let assignment = null;
  let artisan = null;

  if ([ROLES.DEPUTY_DIRECTOR, ROLES.ASSISTANT_DIRECTOR, ROLES.FIELD_OFFICER].includes(user.role)) {
    [officer, assignment] = await Promise.all([
      Officer.findOne({ user: user._id }).lean(),
      OfficerAssignment.findOne({ user: user._id, isActive: true }).lean(),
    ]);
  } else if (user.role === ROLES.ARTISAN) {
    artisan = await Artisan.findOne({ user: user._id }).lean();
  }

  return {
    id: user._id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    role: user.role,
    avatarUrl: user.avatarUrl,
    isDemo: user.isDemo,
    officer,
    assignment,
    artisan,
  };
}

const registerCustomer = asyncHandler(async (req, res) => {
  const { fullName, email, phone, password } = req.body;
  const normalizedEmail = String(email).toLowerCase().trim();

  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    return res.status(409).json({ success: false, message: 'An account with this email already exists' });
  }

  const passwordHash = await User.hashPassword(password);
  const user = await User.create({
    fullName,
    email: normalizedEmail,
    phone: phone || '',
    passwordHash,
    role: ROLES.CUSTOMER,
    isDemo: false,
  });

  await logAudit({
    req,
    actor: user,
    action: 'USER_REGISTERED',
    resourceType: 'User',
    resourceId: user._id,
    details: { role: ROLES.CUSTOMER },
  });

  const token = signToken(user);
  const userPayload = await buildUserSessionPayload(user);
  res.status(201).json({ success: true, token, user: userPayload });
});

const registerArtisan = asyncHandler(async (req, res) => {
  const {
    fullName,
    phone,
    email,
    password,
    profilePhotoUrl,
    village,
    mandal,
    district,
    state,
    pinCode,
    lat,
    lng,
    categoryName,
    specialization,
    yearsOfExperience,
    description,
    productionCapacity,
    workerCount,
    identityDocUrl,
    craftPhotoUrls,
    workshopPhotoUrls,
  } = req.body;

  const normalizedEmail = String(email).toLowerCase().trim();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    return res.status(409).json({ success: false, message: 'An account with this email already exists' });
  }

  const category = await Category.findOne({ name: categoryName });
  const passwordHash = await User.hashPassword(password);

  const user = await User.create({
    fullName,
    email: normalizedEmail,
    phone,
    passwordHash,
    role: ROLES.ARTISAN,
    avatarUrl: profilePhotoUrl || '',
    isDemo: false,
  });

  const regSuffix = `${Date.now().toString().slice(-5)}${Math.floor(10 + Math.random() * 89)}`;
  const registrationCode = `VC-ART-${new Date().getFullYear()}-${regSuffix}`;

  const artisan = await Artisan.create({
    user: user._id,
    registrationCode,
    fullName,
    phone,
    email: normalizedEmail,
    profilePhotoUrl: profilePhotoUrl || '',
    address: {
      village,
      mandal,
      district,
      state: state || 'Andhra Pradesh',
      pinCode,
      coordinates: {
        lat: lat ? Number(lat) : null,
        lng: lng ? Number(lng) : null,
      },
    },
    craftInfo: {
      category: category?._id || null,
      categoryName,
      specialization,
      yearsOfExperience: Number(yearsOfExperience),
      description,
      productionCapacity,
      workerCount: Number(workerCount || 1),
    },
    documents: {
      identityDocUrl: identityDocUrl || '',
      craftPhotoUrls: Array.isArray(craftPhotoUrls) ? craftPhotoUrls : [],
      workshopPhotoUrls: Array.isArray(workshopPhotoUrls) ? workshopPhotoUrls : [],
    },
    verificationStatus: 'pending',
    isDemo: false,
  });

  // Notify district officers about new pending artisan registration
  const districtAssignments = await OfficerAssignment.find({
    district,
    isActive: true,
    role: { $in: [ROLES.DEPUTY_DIRECTOR, ROLES.ASSISTANT_DIRECTOR] },
  });

  await Promise.all(
    districtAssignments.map((assign) =>
      createNotification({
        recipient: assign.user,
        title: 'New Artisan Registration Pending',
        message: `${fullName} (${categoryName}) from ${village}, ${mandal} registered (${registrationCode}).`,
        type: 'verification',
        link: `/dashboard/${assign.role === ROLES.DEPUTY_DIRECTOR ? 'deputy-director' : 'assistant-director'}/verifications`,
      })
    )
  );

  await logAudit({
    req,
    actor: user,
    action: 'ARTISAN_REGISTERED',
    resourceType: 'Artisan',
    resourceId: artisan._id,
    district,
    details: { registrationCode, categoryName, village, mandal },
  });

  const token = signToken(user);
  const userPayload = await buildUserSessionPayload(user);
  res.status(201).json({
    success: true,
    message: 'Artisan registration submitted for verification',
    token,
    user: userPayload,
    artisan,
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const normalizedEmail = String(email).toLowerCase().trim();

  const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');
  if (!user) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }
  if (!user.isActive) {
    return res.status(403).json({ success: false, message: 'Account is deactivated. Contact administrator.' });
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }

  user.lastLoginAt = new Date();
  await user.save();

  await logAudit({
    req,
    actor: user,
    action: 'USER_LOGIN',
    resourceType: 'User',
    resourceId: user._id,
    isDemo: user.isDemo,
  });

  const token = signToken(user);
  const userPayload = await buildUserSessionPayload(user);
  res.json({ success: true, token, user: userPayload });
});

const getMe = asyncHandler(async (req, res) => {
  const userPayload = await buildUserSessionPayload(req.user);
  res.json({ success: true, user: userPayload });
});

const updateProfile = asyncHandler(async (req, res) => {
  const { fullName, phone, avatarUrl } = req.body;
  if (fullName !== undefined && !String(fullName).trim()) {
    return res.status(400).json({ success: false, message: 'Full name cannot be empty' });
  }
  if (fullName !== undefined && String(fullName).trim().length > 120) {
    return res.status(400).json({ success: false, message: 'Full name must be 120 characters or fewer' });
  }

  const updated = await User.findByIdAndUpdate(
    req.user._id,
    {
      ...(fullName !== undefined ? { fullName: String(fullName).trim() } : {}),
      ...(phone !== undefined ? { phone } : {}),
      ...(avatarUrl !== undefined ? { avatarUrl } : {}),
    },
    { new: true }
  ).select('-passwordHash');

  if (updated.role === ROLES.ARTISAN) {
    await Artisan.findOneAndUpdate(
      { user: updated._id },
      {
        ...(fullName !== undefined ? { fullName: updated.fullName } : {}),
        ...(phone !== undefined ? { phone: updated.phone } : {}),
        ...(avatarUrl !== undefined ? { profilePhotoUrl: updated.avatarUrl } : {}),
      }
    );
  }

  const userPayload = await buildUserSessionPayload(updated);
  res.json({ success: true, user: userPayload });
});

module.exports = {
  registerCustomer,
  registerArtisan,
  login,
  getMe,
  updateProfile,
};
