const mongoose = require('mongoose');
const { REPORT_STATUSES } = require('../config/constants');

const inspectionReportSchema = new mongoose.Schema(
  {
    reportId: { type: String, required: true, unique: true, index: true },
    submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    officerName: { type: String, required: true },
    designation: {
      type: String,
      enum: ['field_officer', 'assistant_director', 'deputy_director'],
      required: true,
    },
    currentReviewerRole: {
      type: String,
      enum: ['assistant_director', 'deputy_director', 'completed'],
      default: 'assistant_director',
      index: true,
    },
    assignedAssistantDirector: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    assignedDeputyDirector: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },

    artisan: { type: mongoose.Schema.Types.ObjectId, ref: 'Artisan', required: true, index: true },
    artisanName: { type: String, required: true },
    artisanRegistrationId: { type: String, required: true },

    location: {
      village: { type: String, required: true, index: true },
      mandal: { type: String, required: true, index: true },
      district: { type: String, required: true, index: true },
      gpsCoordinates: {
        lat: { type: Number, default: null },
        lng: { type: Number, default: null },
        capturedAt: { type: Date, default: null },
      },
    },

    craftCategory: { type: String, required: true, index: true },
    productionStatus: {
      type: String,
      enum: ['active_growing', 'stable', 'seasonal_slowdown', 'stalled', 'needs_support'],
      required: true,
    },
    numberOfWorkers: { type: Number, required: true, min: 1 },
    machineryAndInfrastructure: { type: String, required: true },
    marketingChallenges: { type: String, default: '' },
    financialChallenges: { type: String, default: '' },
    trainingRequirements: { type: String, default: '' },
    schemeAwarenessStatus: { type: String, default: 'Aware' },
    schemesRecommended: [{ type: String }],
    artisanFeedback: { type: String, default: '' },
    checklist: {
      rawMaterialAvailable: { type: Boolean, default: true },
      workshopSafetyVerified: { type: Boolean, default: true },
      qualityStandardsMet: { type: Boolean, default: true },
      digitalOnboardingReady: { type: Boolean, default: true },
    },

    photographs: [{ type: String }],
    inspectionDate: { type: Date, required: true, index: true },
    observations: { type: String, required: true },
    officerRemarks: { type: String, default: '' },
    recommendations: { type: String, required: true },

    status: {
      type: String,
      enum: REPORT_STATUSES,
      default: 'draft',
      index: true,
    },
    latestReviewRemarks: { type: String, default: '' },
    isDistrictReportIncluded: { type: Boolean, default: false },
    isDemo: { type: Boolean, default: false, index: true },
  },
  { timestamps: true, collection: 'InspectionReports' }
);

inspectionReportSchema.index({ 'location.district': 1, status: 1, inspectionDate: -1 });

module.exports = mongoose.model('InspectionReport', inspectionReportSchema);
