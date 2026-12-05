const mongoose = require('mongoose');
const { OFFICER_ROLES } = require('../config/constants');

const officerSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    employeeCode: { type: String, required: true, unique: true, index: true },
    designation: {
      type: String,
      enum: OFFICER_ROLES,
      required: true,
      index: true,
    },
    departmentUnit: { type: String, default: 'Rural Handicrafts Development Wing' },
    reportingTo: { type: mongoose.Schema.Types.ObjectId, ref: 'Officer', default: null },
    phone: { type: String, default: '' },
    status: { type: String, enum: ['active', 'inactive'], default: 'active', index: true },
    isDemo: { type: Boolean, default: false, index: true },
  },
  { timestamps: true, collection: 'Officers' }
);

module.exports = mongoose.model('Officer', officerSchema);
