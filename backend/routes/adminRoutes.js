const express = require('express');
const {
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
} = require('../controllers/adminController');
const { authenticate, authorizeRoles } = require('../middleware/auth');
const { ROLES } = require('../config/constants');

const router = express.Router();

router.get('/overview', authenticate, authorizeRoles(ROLES.SUPER_ADMIN), getOverviewStats);
router.get(
  '/officers',
  authenticate,
  authorizeRoles(ROLES.SUPER_ADMIN, ROLES.DEPUTY_DIRECTOR, ROLES.ASSISTANT_DIRECTOR),
  listOfficers
);
router.post('/officers', authenticate, authorizeRoles(ROLES.SUPER_ADMIN), createOfficer);
router.put('/officers/:id/assignment', authenticate, authorizeRoles(ROLES.SUPER_ADMIN), updateOfficerAssignment);

router.get('/users', authenticate, authorizeRoles(ROLES.SUPER_ADMIN), listUsers);
router.patch('/users/:id/toggle', authenticate, authorizeRoles(ROLES.SUPER_ADMIN), toggleUserStatus);

router.get('/categories', authenticate, authorizeRoles(ROLES.SUPER_ADMIN), listAllCategoriesAdmin);
router.post('/categories', authenticate, authorizeRoles(ROLES.SUPER_ADMIN), createCategory);
router.patch('/categories/:id/toggle', authenticate, authorizeRoles(ROLES.SUPER_ADMIN), toggleCategoryStatus);

router.get('/products', authenticate, authorizeRoles(ROLES.SUPER_ADMIN), listAllProductsAdmin);
router.patch('/products/:id/toggle', authenticate, authorizeRoles(ROLES.SUPER_ADMIN), toggleProductActiveAdmin);

router.get('/audit-logs', authenticate, authorizeRoles(ROLES.SUPER_ADMIN, ROLES.DEPUTY_DIRECTOR), listAuditLogs);
router.get('/settings', authenticate, authorizeRoles(ROLES.SUPER_ADMIN), getPlatformSettings);
router.put('/settings', authenticate, authorizeRoles(ROLES.SUPER_ADMIN), updatePlatformSettings);

module.exports = router;
