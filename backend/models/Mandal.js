const mongoose = require('mongoose');

const mandalSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, uppercase: true, trim: true },
    district: { type: mongoose.Schema.Types.ObjectId, ref: 'District', required: true, index: true },
    districtName: { type: String, required: true, trim: true, index: true },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true, collection: 'Mandals' }
);

mandalSchema.index({ districtName: 1, name: 1 }, { unique: true });

module.exports = mongoose.model('Mandal', mandalSchema);
