const express = require('express');
const {
  getArtisanDashboard,
  getMyArtisanProfile,
  updateMyArtisanProfile,
  listMyProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  listArtisanOrders,
  updateArtisanOrderStatus,
  listArtisansForMonitoring,
  reviewArtisanRegistration,
} = require('../controllers/artisanController');
const { authenticate, authorizeRoles } = require('../middleware/auth');
const { ROLES } = require('../config/constants');

const router = express.Router();

// Artisan Seller routes
router.get('/dashboard', authenticate, authorizeRoles(ROLES.ARTISAN), getArtisanDashboard);
router.get('/profile', authenticate, authorizeRoles(ROLES.ARTISAN), getMyArtisanProfile);
router.put('/profile', authenticate, authorizeRoles(ROLES.ARTISAN), updateMyArtisanProfile);
router.get('/products', authenticate, authorizeRoles(ROLES.ARTISAN), listMyProducts);
router.post('/products', authenticate, authorizeRoles(ROLES.ARTISAN), createProduct);
router.put('/products/:id', authenticate, authorizeRoles(ROLES.ARTISAN), updateProduct);
router.delete('/products/:id', authenticate, authorizeRoles(ROLES.ARTISAN), deleteProduct);
router.get('/orders', authenticate, authorizeRoles(ROLES.ARTISAN), listArtisanOrders);
router.patch('/orders/:id/status', authenticate, authorizeRoles(ROLES.ARTISAN), updateArtisanOrderStatus);

// Officer & Admin Monitoring / Verification routes
router.get(
  '/monitoring/list',
  authenticate,
  authorizeRoles(ROLES.SUPER_ADMIN, ROLES.DEPUTY_DIRECTOR, ROLES.ASSISTANT_DIRECTOR, ROLES.FIELD_OFFICER),
  listArtisansForMonitoring
);
router.patch(
  '/monitoring/:id/verify',
  authenticate,
  authorizeRoles(ROLES.SUPER_ADMIN, ROLES.DEPUTY_DIRECTOR, ROLES.ASSISTANT_DIRECTOR, ROLES.FIELD_OFFICER),
  reviewArtisanRegistration
);

module.exports = router;
