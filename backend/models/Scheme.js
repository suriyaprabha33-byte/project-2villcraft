const mongoose = require('mongoose');

const schemeSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true },
    name: { type: String, required: true, trim: true },
    department: { type: String, default: 'Handicrafts & Rural Artisan Development' },
    description: { type: String, required: true },
    benefits: { type: String, required: true },
    eligibility: { type: String, required: true },
    subsidyPercent: { type: Number, default: 0, min: 0, max: 100 },
    maxAssistanceAmount: { type: Number, default: 0 },
    targetCategories: [{ type: String }],
    isActive: { type: Boolean, default: true, index: true },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true, collection: 'Schemes' }
);

module.exports = mongoose.model('Scheme', schemeSchema);
