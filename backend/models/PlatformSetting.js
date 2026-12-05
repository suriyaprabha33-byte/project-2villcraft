const mongoose = require('mongoose');

const platformSettingSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true },
    platformName: { type: String, default: 'VILLCRAFT' },
    tagline: { type: String, default: 'Connecting Rural Artisans to the Digital World.' },
    commissionPercent: { type: Number, default: 5, min: 0, max: 30 },
    shippingFlatFee: { type: Number, default: 60, min: 0 },
    freeShippingThreshold: { type: Number, default: 1500, min: 0 },
    allowNewArtisanRegistrations: { type: Boolean, default: true },
    maintenanceMode: { type: Boolean, default: false },
    supportEmail: { type: String, default: 'support@villcraft.org' },
    supportPhone: { type: String, default: '+91-800-120-4545' },
  },
  { timestamps: true, collection: 'PlatformSettings' }
);

module.exports = mongoose.model('PlatformSetting', platformSettingSchema);
