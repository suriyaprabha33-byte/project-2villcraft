const mongoose = require('mongoose');
const { ARTISAN_STATUSES } = require('../config/constants');

const artisanSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    registrationCode: { type: String, required: true, unique: true, index: true },
    fullName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    profilePhotoUrl: { type: String, default: '' },

    address: {
      village: { type: String, required: true, trim: true, index: true },
      mandal: { type: String, required: true, trim: true, index: true },
      district: { type: String, required: true, trim: true, index: true },
      state: { type: String, required: true, trim: true, default: 'Andhra Pradesh' },
      pinCode: { type: String, required: true, trim: true },
      coordinates: {
        lat: { type: Number, default: null },
        lng: { type: Number, default: null },
      },
    },

    craftInfo: {
      category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', index: true },
      categoryName: { type: String, required: true, trim: true, index: true },
      specialization: { type: String, required: true, trim: true },
      yearsOfExperience: { type: Number, required: true, min: 0, max: 90 },
      description: { type: String, required: true, maxlength: 2000 },
      productionCapacity: { type: String, required: true, trim: true },
      workerCount: { type: Number, default: 1, min: 1 },
    },

    documents: {
      identityDocUrl: { type: String, default: '' },
      craftPhotoUrls: [{ type: String }],
      workshopPhotoUrls: [{ type: String }],
    },

    verificationStatus: {
      type: String,
      enum: ARTISAN_STATUSES,
      default: 'pending',
      index: true,
    },
    verificationRemarks: { type: String, default: '' },
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    verifiedAt: { type: Date, default: null },

    schemesEnrolled: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Scheme' }],
    infrastructureNeeds: [{ type: String }],
    isDemo: { type: Boolean, default: false, index: true },
  },
  { timestamps: true, collection: 'Artisans' }
);

artisanSchema.index({ 'address.district': 1, 'address.mandal': 1, 'address.village': 1 });

module.exports = mongoose.model('Artisan', artisanSchema);
