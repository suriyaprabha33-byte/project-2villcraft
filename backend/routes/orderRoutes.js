const express = require('express');
const {
  getPaymentConfig,
  createOrder,
  verifyRazorpayPayment,
  listMyOrders,
  getOrderDetails,
} = require('../controllers/orderPaymentController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/payment-config', getPaymentConfig);
router.post('/', authenticate, createOrder);
router.post('/verify-razorpay', authenticate, verifyRazorpayPayment);
router.get('/my-orders', authenticate, listMyOrders);
router.get('/:id', authenticate, getOrderDetails);

module.exports = router;
