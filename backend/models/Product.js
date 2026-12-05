const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    artisan: { type: mongoose.Schema.Types.ObjectId, ref: 'Artisan', required: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true, trim: true, maxlength: 160 },
    slug: { type: String, required: true, unique: true, lowercase: true },
    description: { type: String, required: true, maxlength: 3000 },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    categoryName: { type: String, required: true, trim: true, index: true },
    price: { type: Number, required: true, min: 1, index: true },
    stock: { type: Number, required: true, min: 0, default: 1 },
    images: [{ type: String }],
    handmadeDetails: { type: String, default: '' },
    dimensions: { type: String, default: '' },
    weightGrams: { type: Number, default: 500 },
    shippingInfo: { type: String, default: 'Dispatched within 3-5 working days directly from artisan workshop.' },
    location: {
      village: { type: String, default: '' },
      mandal: { type: String, default: '' },
      district: { type: String, default: '', index: true },
      state: { type: String, default: 'Andhra Pradesh' },
    },
    ratingAverage: { type: Number, default: 0, min: 0, max: 5 },
    ratingCount: { type: Number, default: 0 },
    totalSold: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true, index: true },
    isDemo: { type: Boolean, default: false, index: true },
  },
  { timestamps: true, collection: 'Products' }
);

productSchema.index({ name: 'text', description: 'text', categoryName: 'text', 'location.district': 'text' });

module.exports = mongoose.model('Product', productSchema);
