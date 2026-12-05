const mongoose = require('mongoose');

const villageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    mandal: { type: mongoose.Schema.Types.ObjectId, ref: 'Mandal', required: true, index: true },
    mandalName: { type: String, required: true, trim: true },
    district: { type: mongoose.Schema.Types.ObjectId, ref: 'District', required: true, index: true },
    districtName: { type: String, required: true, trim: true, index: true },
    primaryCrafts: [{ type: String }],
    coordinates: {
      lat: { type: Number, default: null },
      lng: { type: Number, default: null },
    },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true, collection: 'Villages' }
);

villageSchema.index({ districtName: 1, mandalName: 1, name: 1 }, { unique: true });

module.exports = mongoose.model('Village', villageSchema);
