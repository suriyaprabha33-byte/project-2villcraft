const Artisan = require('../models/Artisan');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Order = require('../models/Order');
const Review = require('../models/Review');
const Notification = require('../models/Notification');
const { ROLES, ORDER_STATUSES } = require('../config/constants');
const { asyncHandler } = require('../middleware/errorHandler');
const { buildAreaScopeFilter } = require('../middleware/auth');
const { logAudit, createNotification } = require('../services/auditService');

const getArtisanDashboard = asyncHandler(async (req, res) => {
  const artisan = await Artisan.findOne({ user: req.user._id }).lean();
  if (!artisan) {
    return res.status(404).json({ success: false, message: 'Artisan profile not found' });
  }

  const [products, orders, reviews, notifications] = await Promise.all([
    Product.find({ artisan: artisan._id }).sort({ createdAt: -1 }).lean(),
    Order.find({ 'items.artisan': artisan._id }).sort({ createdAt: -1 }).lean(),
    Review.find({ artisan: artisan._id }).populate('customer', 'fullName').populate('product', 'name').sort({ createdAt: -1 }).lean(),
    Notification.find({ recipient: req.user._id }).sort({ createdAt: -1 }).limit(10).lean(),
  ]);

  let totalEarnings = 0;
  let totalUnitsSold = 0;
  const monthlySales = {};

  orders.forEach((order) => {
    const monthKey = new Date(order.createdAt).toLocaleString('en-US', { month: 'short', year: '2-digit' });
    order.items.forEach((item) => {
      if (item.artisan.toString() === artisan._id.toString()) {
        totalEarnings += item.lineTotal;
        totalUnitsSold += item.quantity;
        monthlySales[monthKey] = (monthlySales[monthKey] || 0) + item.lineTotal;
      }
    });
  });

  const salesSeries = Object.entries(monthlySales).map(([month, revenue]) => ({ month, revenue }));
  const productPerformance = products.map((p) => ({
    name: p.name.slice(0, 24),
    sold: p.totalSold,
    stock: p.stock,
    rating: p.ratingAverage,
  }));

  res.json({
    success: true,
    artisan,
    stats: {
      totalProducts: products.length,
      activeProducts: products.filter((p) => p.isActive).length,
      totalOrders: orders.length,
      totalUnitsSold,
      totalEarnings,
      averageRating:
        reviews.length > 0
          ? Number((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1))
          : 0,
    },
    salesSeries,
    productPerformance,
    reviews: reviews.slice(0, 10),
    notifications,
  });
});

const getMyArtisanProfile = asyncHandler(async (req, res) => {
  const artisan = await Artisan.findOne({ user: req.user._id }).populate('schemesEnrolled').lean();
  if (!artisan) {
    return res.status(404).json({ success: false, message: 'Artisan profile not found' });
  }
  res.json({ success: true, artisan });
});

const updateMyArtisanProfile = asyncHandler(async (req, res) => {
  const artisan = await Artisan.findOne({ user: req.user._id });
  if (!artisan) {
    return res.status(404).json({ success: false, message: 'Artisan profile not found' });
  }

  const { fullName, phone, profilePhotoUrl, address, craftInfo, documents } = req.body;
  if (fullName) artisan.fullName = fullName;
  if (phone) artisan.phone = phone;
  if (profilePhotoUrl !== undefined) artisan.profilePhotoUrl = profilePhotoUrl;
  if (address) artisan.address = { ...artisan.address.toObject(), ...address };
  if (craftInfo) artisan.craftInfo = { ...artisan.craftInfo.toObject(), ...craftInfo };
  if (documents) artisan.documents = { ...artisan.documents.toObject(), ...documents };

  await artisan.save();
  res.json({ success: true, artisan });
});

const listMyProducts = asyncHandler(async (req, res) => {
  const artisan = await Artisan.findOne({ user: req.user._id }).lean();
  if (!artisan) {
    return res.status(404).json({ success: false, message: 'Artisan profile not found' });
  }
  const products = await Product.find({ artisan: artisan._id }).sort({ createdAt: -1 }).lean();
  res.json({ success: true, products });
});

const createProduct = asyncHandler(async (req, res) => {
  const artisan = await Artisan.findOne({ user: req.user._id });
  if (!artisan) {
    return res.status(404).json({ success: false, message: 'Artisan profile not found' });
  }
  if (artisan.verificationStatus !== 'approved') {
    return res.status(403).json({
      success: false,
      message: `Your artisan registration status is '${artisan.verificationStatus}'. Verification approval is required before publishing products.`,
    });
  }

  const {
    name,
    description,
    categoryName,
    price,
    stock,
    images,
    handmadeDetails,
    dimensions,
    weightGrams,
    shippingInfo,
  } = req.body;

  const category = await Category.findOne({ name: categoryName });
  if (!category) {
    return res.status(400).json({ success: false, message: 'Invalid craft category' });
  }

  const slugBase = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 60);
  const slug = `${slugBase}-${Date.now().toString().slice(-5)}`;

  const product = await Product.create({
    artisan: artisan._id,
    user: req.user._id,
    name,
    slug,
    description,
    category: category._id,
    categoryName: category.name,
    price: Number(price),
    stock: Number(stock),
    images: Array.isArray(images) && images.length > 0 ? images : ['/uploads/demo/bamboo-basket.svg'],
    handmadeDetails: handmadeDetails || '',
    dimensions: dimensions || '',
    weightGrams: Number(weightGrams || 500),
    shippingInfo: shippingInfo || 'Dispatched within 3-5 working days from artisan workshop.',
    location: {
      village: artisan.address.village,
      mandal: artisan.address.mandal,
      district: artisan.address.district,
      state: artisan.address.state,
    },
  });

  await logAudit({
    req,
    action: 'PRODUCT_CREATED',
    resourceType: 'Product',
    resourceId: product._id,
    district: artisan.address.district,
    details: { name, price, categoryName },
  });

  res.status(201).json({ success: true, product });
});

const updateProduct = asyncHandler(async (req, res) => {
  const artisan = await Artisan.findOne({ user: req.user._id }).lean();
  const product = await Product.findOne({ _id: req.params.id, artisan: artisan?._id });
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }

  const allowedFields = [
    'name',
    'description',
    'price',
    'stock',
    'images',
    'handmadeDetails',
    'dimensions',
    'weightGrams',
    'shippingInfo',
    'isActive',
  ];

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      product[field] = req.body[field];
    }
  });

  if (req.body.categoryName) {
    const cat = await Category.findOne({ name: req.body.categoryName });
    if (cat) {
      product.category = cat._id;
      product.categoryName = cat.name;
    }
  }

  await product.save();
  res.json({ success: true, product });
});

const deleteProduct = asyncHandler(async (req, res) => {
  const artisan = await Artisan.findOne({ user: req.user._id }).lean();
  const product = await Product.findOneAndDelete({ _id: req.params.id, artisan: artisan?._id });
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }
  res.json({ success: true, message: 'Product removed' });
});

const listArtisanOrders = asyncHandler(async (req, res) => {
  const artisan = await Artisan.findOne({ user: req.user._id }).lean();
  if (!artisan) {
    return res.status(404).json({ success: false, message: 'Artisan profile not found' });
  }

  const orders = await Order.find({ 'items.artisan': artisan._id })
    .populate('customer', 'fullName email phone')
    .sort({ createdAt: -1 })
    .lean();

  const scopedOrders = orders.map((o) => ({
    ...o,
    artisanItems: o.items.filter((i) => i.artisan.toString() === artisan._id.toString()),
  }));

  res.json({ success: true, orders: scopedOrders });
});

const updateArtisanOrderStatus = asyncHandler(async (req, res) => {
  const { status, note = '' } = req.body;
  if (!ORDER_STATUSES.includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid order status' });
  }

  const artisan = await Artisan.findOne({ user: req.user._id }).lean();
  const order = await Order.findOne({ _id: req.params.id, 'items.artisan': artisan?._id });
  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found' });
  }

  order.items.forEach((item) => {
    if (item.artisan.toString() === artisan._id.toString()) {
      item.itemStatus = status;
    }
  });
  order.orderStatus = status;
  if (status === 'delivered' && order.paymentMethod === 'cod') {
    order.paymentStatus = 'paid';
  }
  order.statusHistory.push({
    status,
    note: note || `Updated by artisan ${artisan.fullName}`,
    updatedBy: req.user._id,
  });

  await order.save();
  await createNotification({
    recipient: order.customer,
    title: `Order ${order.orderNumber} ${status.toUpperCase()}`,
    message: note || `Your handicraft order status is now ${status}.`,
    type: 'order',
    link: '/customer/orders',
  });

  res.json({ success: true, order });
});

// Officer / Admin Artisan Directory & Verification (district/area scoped)
const listArtisansForMonitoring = asyncHandler(async (req, res) => {
  const areaFilter = buildAreaScopeFilter(req);
  const { status, village, mandal, category, search } = req.query;

  const filter = { ...areaFilter };
  if (status) filter.verificationStatus = status;
  if (village) filter['address.village'] = village;
  if (mandal) filter['address.mandal'] = mandal;
  if (category) filter['craftInfo.categoryName'] = category;
  if (search) {
    const regex = new RegExp(search.trim(), 'i');
    filter.$or = [
      { fullName: regex },
      { registrationCode: regex },
      { 'address.village': regex },
      { 'craftInfo.specialization': regex },
    ];
  }

  const artisans = await Artisan.find(filter).sort({ createdAt: -1 }).lean();
  res.json({ success: true, artisans });
});

const reviewArtisanRegistration = asyncHandler(async (req, res) => {
  const { status, remarks = '' } = req.body;
  if (!['approved', 'rejected', 'requires_correction'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid verification decision' });
  }

  const areaFilter = buildAreaScopeFilter(req);
  const artisan = await Artisan.findOne({ _id: req.params.id, ...areaFilter });
  if (!artisan) {
    return res.status(404).json({
      success: false,
      message: 'Artisan not found or outside your assigned jurisdiction',
    });
  }

  artisan.verificationStatus = status;
  artisan.verificationRemarks = remarks;
  artisan.verifiedBy = req.user._id;
  artisan.verifiedAt = new Date();
  await artisan.save();

  await createNotification({
    recipient: artisan.user,
    title: `Artisan Verification: ${status.replace(/_/g, ' ').toUpperCase()}`,
    message: remarks || `Your VillCraft registration status is now ${status}.`,
    type: 'verification',
    link: '/dashboard/artisan',
  });

  await logAudit({
    req,
    action: 'ARTISAN_VERIFICATION_UPDATED',
    resourceType: 'Artisan',
    resourceId: artisan._id,
    district: artisan.address.district,
    details: { status, remarks, registrationCode: artisan.registrationCode },
  });

  res.json({ success: true, artisan });
});

module.exports = {
  getArtisanDashboard,
  getMyArtisanProfile,
  updateMyArtisanProfile,
  listMyProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  listArtisanOrders,
  updateArtisanOrderStatus,
  listArtisansForMonitoring,
  reviewArtisanRegistration,
};
