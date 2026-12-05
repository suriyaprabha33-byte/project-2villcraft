const User = require('../models/User');
const Officer = require('../models/Officer');
const OfficerAssignment = require('../models/OfficerAssignment');
const Artisan = require('../models/Artisan');
const { OFFICER_ROLES, ROLES } = require('../config/constants');
const { verifyToken } = require('../utils/jwt');

async function attachUserContext(user) {
  const ctx = {
    user,
    officer: null,
    assignment: null,
    artisan: null,
  };

  if (OFFICER_ROLES.includes(user.role)) {
    const [officer, assignment] = await Promise.all([
      Officer.findOne({ user: user._id }).lean(),
      OfficerAssignment.findOne({ user: user._id, isActive: true }).lean(),
    ]);
    ctx.officer = officer;
    ctx.assignment = assignment;
  } else if (user.role === ROLES.ARTISAN) {
    ctx.artisan = await Artisan.findOne({ user: user._id }).lean();
  }

  return ctx;
}

async function authenticate(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    if (!header.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Authentication token required' });
    }
    const token = header.slice(7).trim();
    const decoded = verifyToken(token);
    const user = await User.findById(decoded.sub).select('-passwordHash');
    if (!user || !user.isActive) {
      return res.status(401).json({ success: false, message: 'Invalid or deactivated account' });
    }

    const ctx = await attachUserContext(user);
    req.user = ctx.user;
    req.officer = ctx.officer;
    req.assignment = ctx.assignment;
    req.artisan = ctx.artisan;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired session token' });
  }
}

async function optionalAuth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    if (header.startsWith('Bearer ')) {
      const token = header.slice(7).trim();
      const decoded = verifyToken(token);
      const user = await User.findById(decoded.sub).select('-passwordHash');
      if (user && user.isActive) {
        const ctx = await attachUserContext(user);
        req.user = ctx.user;
        req.officer = ctx.officer;
        req.assignment = ctx.assignment;
        req.artisan = ctx.artisan;
      }
    }
  } catch (_err) {
    // Ignore invalid optional token
  }
  next();
}

function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied for role '${req.user.role}'`,
      });
    }
    next();
  };
}

/**
 * Builds a MongoDB filter restricting records by the logged-in officer's geographic assignment.
 * Super Admin sees all districts; officers only see their assigned district/mandals/villages.
 */
function buildAreaScopeFilter(req, fieldPaths = { district: 'address.district', mandal: 'address.mandal', village: 'address.village' }) {
  if (!req.user || req.user.role === ROLES.SUPER_ADMIN) {
    return {};
  }

  if (!OFFICER_ROLES.includes(req.user.role)) {
    return { _id: null };
  }

  const assignment = req.assignment;
  if (!assignment || !assignment.district) {
    return { _id: null };
  }

  const filter = { [fieldPaths.district]: assignment.district };

  if (req.user.role === ROLES.ASSISTANT_DIRECTOR && assignment.mandals?.length) {
    filter[fieldPaths.mandal] = { $in: assignment.mandals };
  }

  if (req.user.role === ROLES.FIELD_OFFICER) {
    if (assignment.villages?.length) {
      filter[fieldPaths.village] = { $in: assignment.villages };
    } else if (assignment.mandals?.length) {
      filter[fieldPaths.mandal] = { $in: assignment.mandals };
    }
  }

  return filter;
}

module.exports = {
  authenticate,
  optionalAuth,
  authorizeRoles,
  buildAreaScopeFilter,
};
