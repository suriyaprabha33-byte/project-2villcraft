const crypto = require('crypto');
const InspectionReport = require('../models/InspectionReport');
const ReportApproval = require('../models/ReportApproval');
const MonitoringTask = require('../models/MonitoringTask');
const Artisan = require('../models/Artisan');
const OfficerAssignment = require('../models/OfficerAssignment');
const District = require('../models/District');
const Mandal = require('../models/Mandal');
const Village = require('../models/Village');
const Scheme = require('../models/Scheme');
const { ROLES } = require('../config/constants');
const { asyncHandler } = require('../middleware/errorHandler');
const { buildAreaScopeFilter } = require('../middleware/auth');
const { logAudit, createNotification } = require('../services/auditService');
const { generateInspectionReportPDF } = require('../services/exportService');

const listInspectionReports = asyncHandler(async (req, res) => {
  const scopeFilter = buildAreaScopeFilter(req, {
    district: 'location.district',
    mandal: 'location.mandal',
    village: 'location.village',
  });

  const filter = { ...scopeFilter };
  if (req.user.role === ROLES.FIELD_OFFICER) {
    filter.$or = [
      { submittedBy: req.user._id },
      ...(scopeFilter['location.village'] ? [{ 'location.village': scopeFilter['location.village'] }] : []),
    ];
  }

  const { status, district, mandal, village, search } = req.query;
  if (status) filter.status = status;
  if (district && req.user.role === ROLES.SUPER_ADMIN) filter['location.district'] = district;
  if (mandal) filter['location.mandal'] = mandal;
  if (village) filter['location.village'] = village;
  if (search) {
    const regex = new RegExp(search.trim(), 'i');
    filter.$and = [
      ...(filter.$and || []),
      {
        $or: [
          { reportId: regex },
          { artisanName: regex },
          { officerName: regex },
          { craftCategory: regex },
          { 'location.village': regex },
        ],
      },
    ];
  }

  const reports = await InspectionReport.find(filter).sort({ createdAt: -1 }).lean();
  res.json({ success: true, reports });
});

const getInspectionReportById = asyncHandler(async (req, res) => {
  const scopeFilter = buildAreaScopeFilter(req, {
    district: 'location.district',
    mandal: 'location.mandal',
    village: 'location.village',
  });

  const report = await InspectionReport.findOne({ _id: req.params.id, ...scopeFilter })
    .populate('artisan', 'fullName registrationCode address craftInfo verificationStatus')
    .lean();

  if (!report) {
    return res.status(404).json({
      success: false,
      message: 'Inspection report not found or outside your jurisdiction',
    });
  }

  const approvals = await ReportApproval.find({ report: report._id }).sort({ createdAt: 1 }).lean();
  res.json({ success: true, report, approvals });
});

const createInspectionReport = asyncHandler(async (req, res) => {
  const {
    artisanId,
    productionStatus,
    numberOfWorkers,
    machineryAndInfrastructure,
    marketingChallenges,
    financialChallenges,
    trainingRequirements,
    schemeAwarenessStatus,
    schemesRecommended,
    artisanFeedback,
    checklist,
    photographs,
    inspectionDate,
    observations,
    officerRemarks,
    recommendations,
    gpsLat,
    gpsLng,
    submitImmediately = true,
  } = req.body;

  const artisan = await Artisan.findById(artisanId).lean();
  if (!artisan) {
    return res.status(404).json({ success: false, message: 'Artisan not found' });
  }

  // Enforce officer jurisdiction on creation (district, mandal, village)
  if (req.user.role !== ROLES.SUPER_ADMIN) {
    const assign = req.assignment;
    const inDistrict = assign && assign.district === artisan.address.district;
    const inMandal =
      req.user.role !== ROLES.ASSISTANT_DIRECTOR ||
      !assign?.mandals?.length ||
      assign.mandals.includes(artisan.address.mandal);
    const inVillage =
      req.user.role !== ROLES.FIELD_OFFICER ||
      !assign?.villages?.length ||
      assign.villages.includes(artisan.address.village);

    if (!inDistrict || !inMandal || !inVillage) {
      return res.status(403).json({
        success: false,
        message: 'Cannot submit report for an artisan outside your assigned jurisdiction',
      });
    }
  }

  // Resolve AD and DD for the artisan's area
  const [adAssign, ddAssign] = await Promise.all([
    OfficerAssignment.findOne({
      district: artisan.address.district,
      role: ROLES.ASSISTANT_DIRECTOR,
      isActive: true,
    }).lean(),
    OfficerAssignment.findOne({
      district: artisan.address.district,
      role: ROLES.DEPUTY_DIRECTOR,
      isActive: true,
    }).lean(),
  ]);

  const isADCreator = req.user.role === ROLES.ASSISTANT_DIRECTOR;
  const initialStatus = submitImmediately ? (isADCreator ? 'under_review' : 'submitted') : 'draft';
  const currentReviewerRole = isADCreator ? 'deputy_director' : 'assistant_director';

  const randSuffix = crypto.randomBytes(2).toString('hex').toUpperCase();
  const reportId = `VC-REP-${new Date().getFullYear()}-${Date.now().toString().slice(-5)}-${randSuffix}`;

  const report = await InspectionReport.create({
    reportId,
    submittedBy: req.user._id,
    officerName: req.user.fullName,
    designation: req.user.role,
    currentReviewerRole,
    assignedAssistantDirector: adAssign?.user || (isADCreator ? req.user._id : null),
    assignedDeputyDirector: ddAssign?.user || null,
    artisan: artisan._id,
    artisanName: artisan.fullName,
    artisanRegistrationId: artisan.registrationCode,
    location: {
      village: artisan.address.village,
      mandal: artisan.address.mandal,
      district: artisan.address.district,
      gpsCoordinates: {
        lat: gpsLat ? Number(gpsLat) : artisan.address.coordinates?.lat || null,
        lng: gpsLng ? Number(gpsLng) : artisan.address.coordinates?.lng || null,
        capturedAt: gpsLat ? new Date() : null,
      },
    },
    craftCategory: artisan.craftInfo.categoryName,
    productionStatus,
    numberOfWorkers: Number(numberOfWorkers),
    machineryAndInfrastructure,
    marketingChallenges: marketingChallenges || '',
    financialChallenges: financialChallenges || '',
    trainingRequirements: trainingRequirements || '',
    schemeAwarenessStatus: schemeAwarenessStatus || 'Aware',
    schemesRecommended: Array.isArray(schemesRecommended) ? schemesRecommended : [],
    artisanFeedback: artisanFeedback || '',
    checklist: checklist || {},
    photographs: Array.isArray(photographs) ? photographs : [],
    inspectionDate: inspectionDate ? new Date(inspectionDate) : new Date(),
    observations,
    officerRemarks: officerRemarks || '',
    recommendations,
    status: initialStatus,
    latestReviewRemarks: submitImmediately ? 'Submitted for officer review' : 'Saved as draft',
  });

  await ReportApproval.create({
    report: report._id,
    reportId: report.reportId,
    actor: req.user._id,
    actorName: req.user.fullName,
    actorRole: req.user.role,
    action: submitImmediately ? (isADCreator ? 'forwarded_to_dd' : 'submitted') : 'created',
    fromStatus: 'none',
    toStatus: initialStatus,
    remarks: officerRemarks || (submitImmediately ? 'Report submitted' : 'Draft saved'),
  });

  if (submitImmediately) {
    const targetUser = isADCreator ? ddAssign?.user : adAssign?.user;
    if (targetUser) {
      await createNotification({
        recipient: targetUser,
        title: `Inspection Report ${reportId} Submitted`,
        message: `${req.user.fullName} submitted report for ${artisan.fullName} (${artisan.address.village}).`,
        type: 'report',
        link: `/dashboard/${isADCreator ? 'deputy-director' : 'assistant-director'}/reports`,
      });
    }
  }

  await logAudit({
    req,
    action: 'INSPECTION_REPORT_CREATED',
    resourceType: 'InspectionReport',
    resourceId: report._id,
    district: artisan.address.district,
    details: { reportId, status: initialStatus },
  });

  res.status(201).json({ success: true, report });
});

const updateAndResubmitReport = asyncHandler(async (req, res) => {
  const report = await InspectionReport.findById(req.params.id);
  if (!report) {
    return res.status(404).json({ success: false, message: 'Report not found' });
  }

  if (report.submittedBy.toString() !== req.user._id.toString() && req.user.role !== ROLES.SUPER_ADMIN) {
    return res.status(403).json({ success: false, message: 'Only the authoring officer can edit this report' });
  }

  if (!['draft', 'returned_for_correction'].includes(report.status)) {
    return res.status(400).json({
      success: false,
      message: 'Only draft or returned reports can be edited and resubmitted',
    });
  }

  const editable = [
    'productionStatus',
    'numberOfWorkers',
    'machineryAndInfrastructure',
    'marketingChallenges',
    'financialChallenges',
    'trainingRequirements',
    'schemeAwarenessStatus',
    'schemesRecommended',
    'artisanFeedback',
    'checklist',
    'photographs',
    'observations',
    'officerRemarks',
    'recommendations',
  ];
  editable.forEach((key) => {
    if (req.body[key] !== undefined) report[key] = req.body[key];
  });

  const previousStatus = report.status;
  const resubmit = req.body.resubmit !== false;
  if (resubmit) {
    const isAD = req.user.role === ROLES.ASSISTANT_DIRECTOR;
    report.status = isAD ? 'under_review' : 'submitted';
    report.currentReviewerRole = isAD ? 'deputy_director' : 'assistant_director';
    report.latestReviewRemarks = req.body.correctionNote || 'Corrected and resubmitted for review';
  }

  await report.save();

  await ReportApproval.create({
    report: report._id,
    reportId: report.reportId,
    actor: req.user._id,
    actorName: req.user.fullName,
    actorRole: req.user.role,
    action: resubmit ? 'resubmitted' : 'created',
    fromStatus: previousStatus,
    toStatus: report.status,
    remarks: req.body.correctionNote || 'Updated and resubmitted',
  });

  await logAudit({
    req,
    action: 'INSPECTION_REPORT_RESUBMITTED',
    resourceType: 'InspectionReport',
    resourceId: report._id,
    district: report.location.district,
    details: { reportId: report.reportId, fromStatus: previousStatus, toStatus: report.status },
  });

  res.json({ success: true, report });
});

const reviewInspectionReport = asyncHandler(async (req, res) => {
  const { decision, remarks = '' } = req.body;
  // decision: 'mark_under_review' | 'forward_to_dd' | 'return_for_correction' | 'approve'
  const scopeFilter = buildAreaScopeFilter(req, {
    district: 'location.district',
    mandal: 'location.mandal',
    village: 'location.village',
  });

  const report = await InspectionReport.findOne({ _id: req.params.id, ...scopeFilter });
  if (!report) {
    return res.status(404).json({
      success: false,
      message: 'Inspection report not found or outside your jurisdiction',
    });
  }

  const fromStatus = report.status;
  let action = 'marked_under_review';

  if (decision === 'return_for_correction') {
    report.status = 'returned_for_correction';
    action = 'returned_for_correction';
  } else if (decision === 'forward_to_dd') {
    if (![ROLES.ASSISTANT_DIRECTOR, ROLES.SUPER_ADMIN].includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Only Assistant Director can forward to Deputy Director' });
    }
    report.status = 'under_review';
    report.currentReviewerRole = 'deputy_director';
    action = 'forwarded_to_dd';
  } else if (decision === 'approve') {
    if (![ROLES.DEPUTY_DIRECTOR, ROLES.SUPER_ADMIN].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Only Deputy Director or Super Admin can issue final approval into District Monitoring Report',
      });
    }
    report.status = 'approved';
    report.currentReviewerRole = 'completed';
    report.isDistrictReportIncluded = true;
    action = 'approved';
  } else if (decision === 'mark_under_review') {
    report.status = 'under_review';
    action = 'marked_under_review';
  } else {
    return res.status(400).json({ success: false, message: 'Invalid review decision' });
  }

  report.latestReviewRemarks = remarks;
  await report.save();

  await ReportApproval.create({
    report: report._id,
    reportId: report.reportId,
    actor: req.user._id,
    actorName: req.user.fullName,
    actorRole: req.user.role,
    action,
    fromStatus,
    toStatus: report.status,
    remarks,
  });

  // Notify report author or DD
  if (decision === 'forward_to_dd' && report.assignedDeputyDirector) {
    await createNotification({
      recipient: report.assignedDeputyDirector,
      title: `Report ${report.reportId} Ready for District Review`,
      message: `${req.user.fullName} forwarded ${report.artisanName}'s inspection report.`,
      type: 'report',
      link: '/dashboard/deputy-director/reports',
    });
  } else {
    await createNotification({
      recipient: report.submittedBy,
      title: `Report ${report.reportId}: ${report.status.replace(/_/g, ' ').toUpperCase()}`,
      message: remarks || `Reviewed by ${req.user.fullName}.`,
      type: 'report',
    });
  }

  await logAudit({
    req,
    action: `REPORT_${action.toUpperCase()}`,
    resourceType: 'InspectionReport',
    resourceId: report._id,
    district: report.location.district,
    details: { reportId: report.reportId, fromStatus, toStatus: report.status, remarks },
  });

  res.json({ success: true, report });
});

const exportReportPdf = asyncHandler(async (req, res) => {
  const scopeFilter = buildAreaScopeFilter(req, {
    district: 'location.district',
    mandal: 'location.mandal',
    village: 'location.village',
  });
  const report = await InspectionReport.findOne({ _id: req.params.id, ...scopeFilter }).lean();
  if (!report) {
    return res.status(404).json({ success: false, message: 'Report not found or unauthorized' });
  }
  const approvals = await ReportApproval.find({ report: report._id }).sort({ createdAt: 1 }).lean();
  const pdfBuffer = await generateInspectionReportPDF(report, approvals);

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${report.reportId}.pdf"`);
  res.send(pdfBuffer);
});

// Tasks
const listMonitoringTasks = asyncHandler(async (req, res) => {
  let filter = {};
  if (req.user.role === ROLES.FIELD_OFFICER) {
    filter = { assignedTo: req.user._id };
  } else if (req.user.role === ROLES.ASSISTANT_DIRECTOR) {
    filter = {
      $or: [
        { assignedTo: req.user._id },
        { assignedBy: req.user._id },
        ...(req.assignment?.district ? [{ district: req.assignment.district }] : []),
      ],
    };
  } else if (req.user.role === ROLES.DEPUTY_DIRECTOR && req.assignment?.district) {
    filter = { district: req.assignment.district };
  }

  const tasks = await MonitoringTask.find(filter)
    .populate('assignedTo', 'fullName email role')
    .populate('assignedBy', 'fullName role')
    .populate('artisan', 'fullName registrationCode address')
    .sort({ scheduledDate: 1 })
    .lean();

  res.json({ success: true, tasks });
});

const createMonitoringTask = asyncHandler(async (req, res) => {
  const { title, description, assignedTo, district, mandal, village, artisanId, scheduledDate, priority } = req.body;
  const effectiveDistrict = req.user.role === ROLES.SUPER_ADMIN ? district : req.assignment?.district || district;

  const taskCode = `VC-TSK-${Date.now().toString().slice(-5)}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
  const task = await MonitoringTask.create({
    taskCode,
    title,
    description,
    assignedTo,
    assignedBy: req.user._id,
    district: effectiveDistrict,
    mandal: mandal || '',
    village: village || '',
    artisan: artisanId || null,
    scheduledDate: scheduledDate ? new Date(scheduledDate) : new Date(),
    priority: priority || 'medium',
  });

  await createNotification({
    recipient: assignedTo,
    title: `New Inspection Task Assigned (${taskCode})`,
    message: title,
    type: 'task',
    link: '/dashboard/field-officer',
  });

  res.status(201).json({ success: true, task });
});

const updateTaskStatus = asyncHandler(async (req, res) => {
  const { status, linkedReport } = req.body;
  const task = await MonitoringTask.findById(req.params.id);
  if (!task) {
    return res.status(404).json({ success: false, message: 'Task not found' });
  }
  if (status) task.status = status;
  if (linkedReport) task.linkedReport = linkedReport;
  await task.save();
  res.json({ success: true, task });
});

const listLocations = asyncHandler(async (_req, res) => {
  const [districts, mandals, villages] = await Promise.all([
    District.find().sort({ name: 1 }).lean(),
    Mandal.find().sort({ name: 1 }).lean(),
    Village.find().sort({ name: 1 }).lean(),
  ]);
  res.json({ success: true, districts, mandals, villages });
});

const listSchemes = asyncHandler(async (_req, res) => {
  const schemes = await Scheme.find({ isActive: true }).lean();
  res.json({ success: true, schemes });
});

module.exports = {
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
};
