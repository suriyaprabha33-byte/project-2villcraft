const Product = require('../models/Product');
const Category = require('../models/Category');
const Artisan = require('../models/Artisan');
const Cart = require('../models/Cart');
const Wishlist = require('../models/Wishlist');
const Review = require('../models/Review');
const Order = require('../models/Order');
const { asyncHandler } = require('../middleware/errorHandler');

const listCategories = asyncHandler(async (_req, res) => {
  const categories = await Category.find({ isActive: true }).sort({ displayOrder: 1, name: 1 }).lean();
  res.json({ success: true, categories });
});

const listProducts = asyncHandler(async (req, res) => {
  const {
    search,
    category,
    district,
    minPrice,
    maxPrice,
    sort = 'newest',
    page = 1,
    limit = 24,
  } = req.query;

  const filter = { isActive: true };
  if (category) filter.categoryName = category;
  if (district) filter['location.district'] = district;
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }
  if (search) {
    const regex = new RegExp(search.trim(), 'i');
    filter.$or = [
      { name: regex },
      { description: regex },
      { categoryName: regex },
      { 'location.village': regex },
      { 'location.district': regex },
    ];
  }

  let sortObj = { createdAt: -1 };
  if (sort === 'price_asc') sortObj = { price: 1 };
  if (sort === 'price_desc') sortObj = { price: -1 };
  if (sort === 'popular') sortObj = { totalSold: -1, ratingAverage: -1 };
  if (sort === 'rating') sortObj = { ratingAverage: -1 };

  const skip = (Number(page) - 1) * Number(limit);
  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate('artisan', 'fullName registrationCode address verificationStatus profilePhotoUrl')
      .sort(sortObj)
      .skip(skip)
      .limit(Number(limit))
      .lean(),
    Product.countDocuments(filter),
  ]);

  res.json({
    success: true,
    products,
    pagination: {
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
    },
  });
});

const getProductDetails = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id)
    .populate('artisan', 'fullName registrationCode address craftInfo documents verificationStatus profilePhotoUrl')
    .lean();

  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }

  const reviews = await Review.find({ product: product._id })
    .populate('customer', 'fullName')
    .sort({ createdAt: -1 })
    .lean();

  res.json({ success: true, product, reviews });
});

const listPublicArtisans = asyncHandler(async (req, res) => {
  const { district, category, search } = req.query;
  const filter = { verificationStatus: 'approved' };
  if (district) filter['address.district'] = district;
  if (category) filter['craftInfo.categoryName'] = category;
  if (search) {
    const regex = new RegExp(search.trim(), 'i');
    filter.$or = [
      { fullName: regex },
      { 'craftInfo.specialization': regex },
      { 'address.village': regex },
      { 'address.district': regex },
    ];
  }

  const artisans = await Artisan.find(filter)
    .select('-documents.identityDocUrl')
    .sort({ createdAt: -1 })
    .lean();

  res.json({ success: true, artisans });
});

const getPublicArtisanProfile = asyncHandler(async (req, res) => {
  const artisan = await Artisan.findById(req.params.id)
    .select('-documents.identityDocUrl')
    .lean();
  if (!artisan) {
    return res.status(404).json({ success: false, message: 'Artisan profile not found' });
  }

  const products = await Product.find({ artisan: artisan._id, isActive: true }).lean();
  res.json({ success: true, artisan, products });
});

// Cart
const getCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id })
    .populate({
      path: 'items.product',
      populate: { path: 'artisan', select: 'fullName address' },
    })
    .lean();

  const items = (cart?.items || []).filter((i) => i.product && i.product.isActive);
  res.json({ success: true, items });
});

const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  const product = await Product.findById(productId);
  if (!product || !product.isActive) {
    return res.status(404).json({ success: false, message: 'Product unavailable' });
  }

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    cart = new Cart({ user: req.user._id, items: [] });
  }

  const existing = cart.items.find((i) => i.product.toString() === productId);
  if (existing) {
    existing.quantity = Math.min(product.stock, existing.quantity + Number(quantity));
  } else {
    cart.items.push({ product: productId, quantity: Math.min(product.stock || 1, Number(quantity)) });
  }

  await cart.save();
  const populated = await Cart.findById(cart._id).populate('items.product').lean();
  res.json({ success: true, items: populated.items });
});

const updateCartItem = asyncHandler(async (req, res) => {
  const { productId, quantity } = req.body;
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    return res.json({ success: true, items: [] });
  }

  if (Number(quantity) <= 0) {
    cart.items = cart.items.filter((i) => i.product.toString() !== productId);
  } else {
    const item = cart.items.find((i) => i.product.toString() === productId);
    if (item) item.quantity = Number(quantity);
  }

  await cart.save();
  const populated = await Cart.findById(cart._id).populate('items.product').lean();
  res.json({ success: true, items: populated.items });
});

const removeFromCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (cart) {
    cart.items = cart.items.filter((i) => i.product.toString() !== req.params.productId);
    await cart.save();
  }
  const populated = cart ? await Cart.findById(cart._id).populate('items.product').lean() : { items: [] };
  res.json({ success: true, items: populated.items });
});

// Wishlist
const getWishlist = asyncHandler(async (req, res) => {
  const wishlist = await Wishlist.findOne({ user: req.user._id })
    .populate({
      path: 'products',
      populate: { path: 'artisan', select: 'fullName address' },
    })
    .lean();
  res.json({ success: true, products: wishlist?.products || [] });
});

const toggleWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  let wishlist = await Wishlist.findOne({ user: req.user._id });
  if (!wishlist) {
    wishlist = new Wishlist({ user: req.user._id, products: [] });
  }

  const idx = wishlist.products.findIndex((p) => p.toString() === productId);
  let added = false;
  if (idx >= 0) {
    wishlist.products.splice(idx, 1);
  } else {
    wishlist.products.push(productId);
    added = true;
  }

  await wishlist.save();
  const populated = await Wishlist.findById(wishlist._id).populate('products').lean();
  res.json({ success: true, added, products: populated.products });
});

// Reviews
const createReview = asyncHandler(async (req, res) => {
  const { productId, rating, title, comment } = req.body;
  const product = await Product.findById(productId);
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }

  const purchased = await Order.exists({
    customer: req.user._id,
    'items.product': product._id,
  });

  const review = await Review.findOneAndUpdate(
    { product: product._id, customer: req.user._id },
    {
      product: product._id,
      artisan: product.artisan,
      customer: req.user._id,
      rating: Number(rating),
      title: title || '',
      comment,
      isVerifiedPurchase: Boolean(purchased),
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  const stats = await Review.aggregate([
    { $match: { product: product._id } },
    { $group: { _id: '$product', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);

  if (stats[0]) {
    product.ratingAverage = Number(stats[0].avg.toFixed(1));
    product.ratingCount = stats[0].count;
    await product.save();
  }

  res.status(201).json({ success: true, review });
});

module.exports = {
  listCategories,
  listProducts,
  getProductDetails,
  listPublicArtisans,
  getPublicArtisanProfile,
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  getWishlist,
  toggleWishlist,
  createReview,
};
