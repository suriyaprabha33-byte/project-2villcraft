const express = require('express');
const {
  getAnalyticsOverview,
  exportAnalyticsPdf,
  exportAnalyticsExcel,
} = require('../controllers/analyticsController');
const { authenticate, authorizeRoles } = require('../middleware/auth');
const { ROLES } = require('../config/constants');

const router = express.Router();

const MONITORING_ROLES = [
  ROLES.SUPER_ADMIN,
  ROLES.DEPUTY_DIRECTOR,
  ROLES.ASSISTANT_DIRECTOR,
  ROLES.FIELD_OFFICER,
];

router.get('/overview', authenticate, authorizeRoles(...MONITORING_ROLES), getAnalyticsOverview);
router.get('/export/pdf', authenticate, authorizeRoles(...MONITORING_ROLES), exportAnalyticsPdf);
router.get('/export/excel', authenticate, authorizeRoles(...MONITORING_ROLES), exportAnalyticsExcel);

module.exports = router;
