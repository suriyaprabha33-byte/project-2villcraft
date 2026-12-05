const crypto = require('crypto');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Cart = require('../models/Cart');
const Payment = require('../models/Payment');
const Artisan = require('../models/Artisan');
const PlatformSetting = require('../models/PlatformSetting');
const { asyncHandler } = require('../middleware/errorHandler');
const {
  isRazorpayConfigured,
  createRazorpayOrder,
  verifyRazorpaySignature,
} = require('../services/paymentService');
const { createNotification, logAudit } = require('../services/auditService');

const getPaymentConfig = asyncHandler(async (_req, res) => {
  res.json({
    success: true,
    razorpayConfigured: isRazorpayConfigured(),
    razorpayKeyId: isRazorpayConfigured() ? process.env.RAZORPAY_KEY_ID : null,
    supportedMethods: isRazorpayConfigured() ? ['razorpay', 'cod'] : ['cod'],
  });
});

const createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress, paymentMethod = 'cod' } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ success: false, message: 'Order must contain at least one item' });
  }

  if (!['cod', 'razorpay'].includes(paymentMethod)) {
    return res.status(400).json({ success: false, message: 'Unsupported payment method' });
  }

  if (paymentMethod === 'razorpay' && !isRazorpayConfigured()) {
    return res.status(503).json({
      success: false,
      message:
        'Razorpay payment gateway is not configured on this server. Configure RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env or place the order via Cash on Delivery.',
    });
  }

  const productIds = items.map((i) => i.productId);
  const dbProducts = await Product.find({ _id: { $in: productIds }, isActive: true });
  const productMap = Object.fromEntries(dbProducts.map((p) => [p._id.toString(), p]));

  let subtotal = 0;
  const orderItems = [];

  for (const reqItem of items) {
    const product = productMap[reqItem.productId];
    if (!product) {
      return res.status(404).json({ success: false, message: 'One or more products are unavailable' });
    }
    const qty = Number(reqItem.quantity);
    if (qty < 1 || product.stock < qty) {
      return res.status(400).json({
        success: false,
        message: `Insufficient stock for ${product.name} (Available: ${product.stock})`,
      });
    }
    const lineTotal = product.price * qty;
    subtotal += lineTotal;
    orderItems.push({
      product: product._id,
      artisan: product.artisan,
      productName: product.name,
      productImage: product.images?.[0] || '',
      quantity: qty,
      unitPrice: product.price,
      lineTotal,
      itemStatus: 'placed',
    });
  }

  const settings = await PlatformSetting.findOne({ key: 'default' }).lean();
  const freeThreshold = settings?.freeShippingThreshold ?? 1500;
  const flatFee = settings?.shippingFlatFee ?? 60;
  const shippingFee = subtotal >= freeThreshold ? 0 : flatFee;
  const totalAmount = subtotal + shippingFee;

  const randHex = crypto.randomBytes(2).toString('hex').toUpperCase();
  const orderNumber = `VC-ORD-${Date.now().toString().slice(-6)}-${randHex}`;

  let razorpayOrder = null;
  if (paymentMethod === 'razorpay') {
    razorpayOrder = await createRazorpayOrder({
      amountInRupees: totalAmount,
      receipt: orderNumber,
      notes: { customerId: req.user._id.toString(), orderNumber },
    });
  }

  const order = await Order.create({
    orderNumber,
    customer: req.user._id,
    items: orderItems,
    shippingAddress,
    subtotal,
    shippingFee,
    totalAmount,
    paymentMethod,
    paymentStatus: 'pending',
    orderStatus: 'placed',
    statusHistory: [{ status: 'placed', note: `Order created (${paymentMethod.toUpperCase()})`, updatedBy: req.user._id }],
  });

  await Payment.create({
    order: order._id,
    customer: req.user._id,
    provider: paymentMethod,
    providerOrderId: razorpayOrder?.id || '',
    amount: totalAmount,
    status: paymentMethod === 'cod' ? 'pending_cod' : 'created',
  });

  if (paymentMethod === 'cod') {
    // Atomically deduct stock and clear cart for confirmed COD orders
    for (const item of orderItems) {
      const updated = await Product.findOneAndUpdate(
        { _id: item.product, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity, totalSold: item.quantity } }
      );
      if (!updated) {
        await Order.findByIdAndDelete(order._id);
        await Payment.deleteOne({ order: order._id });
        return res.status(409).json({
          success: false,
          message: `Insufficient stock for ${item.productName}. Please refresh cart.`,
        });
      }
    }
    await Cart.findOneAndUpdate({ user: req.user._id }, { $set: { items: [] } });

    const artisanIds = [...new Set(orderItems.map((i) => i.artisan.toString()))];
    const artisans = await Artisan.find({ _id: { $in: artisanIds } }).lean();
    await Promise.all(
      artisans.map((art) =>
        createNotification({
          recipient: art.user,
          title: 'New Order Received',
          message: `Order ${orderNumber} placed by ${req.user.fullName}.`,
          type: 'order',
          link: '/dashboard/artisan/orders',
        })
      )
    );
  }

  await logAudit({
    req,
    action: 'ORDER_CREATED',
    resourceType: 'Order',
    resourceId: order._id,
    details: { orderNumber, totalAmount, paymentMethod },
  });

  res.status(201).json({
    success: true,
    order,
    razorpayOrder,
    razorpayKeyId: isRazorpayConfigured() ? process.env.RAZORPAY_KEY_ID : null,
  });
});

const verifyRazorpayPayment = asyncHandler(async (req, res) => {
  const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;

  const order = await Order.findOne({ _id: orderId, customer: req.user._id });
  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found' });
  }
  if (order.paymentStatus === 'paid') {
    return res.json({ success: true, order });
  }

  const valid = verifyRazorpaySignature({ razorpayOrderId, razorpayPaymentId, razorpaySignature });
  if (!valid) {
    await Payment.findOneAndUpdate(
      { order: order._id },
      { status: 'failed', providerPaymentId: razorpayPaymentId || '' }
    );
    order.paymentStatus = 'failed';
    await order.save();
    return res.status(400).json({ success: false, message: 'Payment signature verification failed' });
  }

  await Payment.findOneAndUpdate(
    { order: order._id },
    {
      providerPaymentId: razorpayPaymentId,
      providerSignature: razorpaySignature,
      status: 'captured',
      verifiedAt: new Date(),
    }
  );

  order.paymentStatus = 'paid';
  order.orderStatus = 'confirmed';
  order.statusHistory.push({
    status: 'confirmed',
    note: `Online payment verified (${razorpayPaymentId})`,
    updatedBy: req.user._id,
  });
  await order.save();

  await Promise.all(
    order.items.map((item) =>
      Product.findOneAndUpdate(
        { _id: item.product, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity, totalSold: item.quantity } }
      )
    )
  );
  await Cart.findOneAndUpdate({ user: req.user._id }, { $set: { items: [] } });

  const artisanIds = [...new Set(order.items.map((i) => i.artisan.toString()))];
  const artisans = await Artisan.find({ _id: { $in: artisanIds } }).lean();
  await Promise.all(
    artisans.map((art) =>
      createNotification({
        recipient: art.user,
        title: 'New Paid Order Received',
        message: `Order ${order.orderNumber} paid online by ${req.user.fullName}.`,
        type: 'order',
        link: '/dashboard/artisan/orders',
      })
    )
  );

  res.json({ success: true, order });
});

const listMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ customer: req.user._id }).sort({ createdAt: -1 }).lean();
  res.json({ success: true, orders });
});

const getOrderDetails = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, customer: req.user._id }).lean();
  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found' });
  }
  res.json({ success: true, order });
});

module.exports = {
  getPaymentConfig,
  createOrder,
  verifyRazorpayPayment,
  listMyOrders,
  getOrderDetails,
};
