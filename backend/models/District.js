const mongoose = require('mongoose');

const districtSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    state: { type: String, required: true, default: 'Andhra Pradesh' },
    centerCoordinates: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true, collection: 'Districts' }
);

module.exports = mongoose.model('District', districtSchema);
