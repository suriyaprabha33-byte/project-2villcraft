const mongoose = require('mongoose');

const officerAssignmentSchema = new mongoose.Schema(
  {
    officer: { type: mongoose.Schema.Types.ObjectId, ref: 'Officer', required: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    role: {
      type: String,
      enum: ['deputy_director', 'assistant_director', 'field_officer'],
      required: true,
    },
    district: { type: String, required: true, trim: true, index: true },
    mandals: [{ type: String, trim: true }],
    villages: [{ type: String, trim: true }],
    assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    isActive: { type: Boolean, default: true, index: true },
    isDemo: { type: Boolean, default: false, index: true },
  },
  { timestamps: true, collection: 'OfficerAssignments' }
);

officerAssignmentSchema.index({ district: 1, role: 1, isActive: 1 });

module.exports = mongoose.model('OfficerAssignment', officerAssignmentSchema);
