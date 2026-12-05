const mongoose = require('mongoose');
const { REPORT_STATUSES } = require('../config/constants');

const reportApprovalSchema = new mongoose.Schema(
  {
    report: { type: mongoose.Schema.Types.ObjectId, ref: 'InspectionReport', required: true, index: true },
    reportId: { type: String, required: true, index: true },
    actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    actorName: { type: String, required: true },
    actorRole: { type: String, required: true },
    action: {
      type: String,
      enum: ['created', 'submitted', 'marked_under_review', 'forwarded_to_dd', 'returned_for_correction', 'resubmitted', 'approved'],
      required: true,
    },
    fromStatus: { type: String, enum: [...REPORT_STATUSES, 'none'], default: 'none' },
    toStatus: { type: String, enum: REPORT_STATUSES, required: true },
    remarks: { type: String, default: '' },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true, collection: 'ReportApprovals' }
);

module.exports = mongoose.model('ReportApproval', reportApprovalSchema);
