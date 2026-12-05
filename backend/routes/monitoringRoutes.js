const express = require('express');
const {
  listInspectionReports,
  getInspectionReportById,
  createInspectionReport,
  updateAndResubmitReport,
  reviewInspectionReport,
  exportReportPdf,
  listMonitoringTasks,
  createMonitoringTask,
  updateTaskStatus,
  listLocations,
  listSchemes,
} = require('../controllers/monitoringController');
const { authenticate, authorizeRoles } = require('../middleware/auth');
const { ROLES } = require('../config/constants');

const router = express.Router();

const ALL_OFFICERS_AND_ADMIN = [
  ROLES.SUPER_ADMIN,
  ROLES.DEPUTY_DIRECTOR,
  ROLES.ASSISTANT_DIRECTOR,
  ROLES.FIELD_OFFICER,
];

router.get('/locations', listLocations);
router.get('/schemes', listSchemes);

router.get('/reports', authenticate, authorizeRoles(...ALL_OFFICERS_AND_ADMIN), listInspectionReports);
router.get('/reports/:id', authenticate, authorizeRoles(...ALL_OFFICERS_AND_ADMIN), getInspectionReportById);
router.get('/reports/:id/pdf', authenticate, authorizeRoles(...ALL_OFFICERS_AND_ADMIN), exportReportPdf);
router.post(
  '/reports',
  authenticate,
  authorizeRoles(ROLES.FIELD_OFFICER, ROLES.ASSISTANT_DIRECTOR, ROLES.SUPER_ADMIN),
  createInspectionReport
);
router.put(
  '/reports/:id/resubmit',
  authenticate,
  authorizeRoles(ROLES.FIELD_OFFICER, ROLES.ASSISTANT_DIRECTOR, ROLES.SUPER_ADMIN),
  updateAndResubmitReport
);
router.patch(
  '/reports/:id/review',
  authenticate,
  authorizeRoles(ROLES.ASSISTANT_DIRECTOR, ROLES.DEPUTY_DIRECTOR, ROLES.SUPER_ADMIN),
  reviewInspectionReport
);

router.get('/tasks', authenticate, authorizeRoles(...ALL_OFFICERS_AND_ADMIN), listMonitoringTasks);
router.post(
  '/tasks',
  authenticate,
  authorizeRoles(ROLES.DEPUTY_DIRECTOR, ROLES.ASSISTANT_DIRECTOR, ROLES.SUPER_ADMIN),
  createMonitoringTask
);
router.patch('/tasks/:id', authenticate, authorizeRoles(...ALL_OFFICERS_AND_ADMIN), updateTaskStatus);

module.exports = router;
