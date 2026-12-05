import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, ShieldCheck } from 'lucide-react';
import api from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../utils/formatters';

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CheckoutPage() {
  const { user } = useAuth();
  const { cartItems, cartSubtotal, refreshCartAndWishlist } = useCart();
  const navigate = useNavigate();

  const [paymentConfig, setPaymentConfig] = useState({ razorpayConfigured: false });
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [address, setAddress] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    district: '',
    state: 'Andhra Pradesh',
    pinCode: '',
  });

  useEffect(() => {
    api.get('/orders/payment-config').then((res) => setPaymentConfig(res.data)).catch(() => {});
  }, []);

  const shippingFee = cartSubtotal >= 1500 ? 0 : 60;
  const totalAmount = cartSubtotal + shippingFee;

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const items = cartItems.map((i) => ({ productId: i.product._id, quantity: i.quantity }));
      const { data } = await api.post('/orders', {
        items,
        shippingAddress: address,
        paymentMethod,
      });

      if (paymentMethod === 'cod') {
        await refreshCartAndWishlist();
        navigate('/customer/orders');
        return;
      }

      // Genuine Razorpay Checkout verification flow
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        setError('Unable to load Razorpay Checkout SDK. Please verify network connectivity.');
        setSubmitting(false);
        return;
      }

      const options = {
        key: data.razorpayKeyId,
        amount: data.razorpayOrder.amount,
        currency: data.razorpayOrder.currency,
        name: 'VILLCRAFT',
        description: `Order ${data.order.orderNumber}`,
        order_id: data.razorpayOrder.id,
        handler: async (response) => {
          try {
            await api.post('/orders/verify-razorpay', {
              orderId: data.order._id,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            await refreshCartAndWishlist();
            navigate('/customer/orders');
          } catch (verifyErr) {
            setError(verifyErr.response?.data?.message || 'Payment verification failed');
          }
        },
        prefill: {
          name: address.fullName,
          email: user?.email,
          contact: address.phone,
        },
        theme: { color: '#C85A32' },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to place order');
    } finally {
      setSubmitting(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="max-w-3xl mx-auto p-12 text-center text-stone-600">
        Your cart is empty. Add handicrafts before checking out.
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="font-display text-3xl font-bold text-forest mb-6">Checkout</h1>

      {error && (
        <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" /> {error}
        </div>
      )}

      <form onSubmit={handlePlaceOrder} className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-beige p-6 space-y-4">
          <h2 className="font-display font-bold text-lg text-forest">Delivery Address</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              placeholder="Recipient Full Name"
              value={address.fullName}
              onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm"
            />
            <input
              type="tel"
              required
              placeholder="Phone Number"
              value={address.phone}
              onChange={(e) => setAddress({ ...address, phone: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Address Line 1 (House, Street)"
              value={address.addressLine1}
              onChange={(e) => setAddress({ ...address, addressLine1: e.target.value })}
              className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm"
            />
            <input
              type="text"
              required
              placeholder="City / Town"
              value={address.city}
              onChange={(e) => setAddress({ ...address, city: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm"
            />
            <input
              type="text"
              required
              placeholder="District"
              value={address.district}
              onChange={(e) => setAddress({ ...address, district: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm"
            />
            <input
              type="text"
              required
              placeholder="State"
              value={address.state}
              onChange={(e) => setAddress({ ...address, state: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm"
            />
            <input
              type="text"
              required
              placeholder="PIN Code"
              value={address.pinCode}
              onChange={(e) => setAddress({ ...address, pinCode: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm"
            />
          </div>

          <h2 className="font-display font-bold text-lg text-forest pt-3">Payment Method</h2>
          <div className="space-y-2.5">
            <label className="flex items-center gap-3 p-3.5 rounded-xl border border-stone-200 cursor-pointer">
              <input
                type="radio"
                name="paymentMethod"
                value="cod"
                checked={paymentMethod === 'cod'}
                onChange={() => setPaymentMethod('cod')}
              />
              <div className="text-sm">
                <div className="font-semibold text-stone-900">Cash on Delivery (COD)</div>
                <div className="text-xs text-stone-500">Pay directly upon craft delivery</div>
              </div>
            </label>

            <label
              className={`flex items-center gap-3 p-3.5 rounded-xl border ${
                paymentConfig.razorpayConfigured ? 'border-stone-200 cursor-pointer' : 'border-stone-100 bg-stone-50 opacity-75'
              }`}
            >
              <input
                type="radio"
                name="paymentMethod"
                value="razorpay"
                disabled={!paymentConfig.razorpayConfigured}
                checked={paymentMethod === 'razorpay'}
                onChange={() => setPaymentMethod('razorpay')}
              />
              <div className="text-sm">
                <div className="font-semibold text-stone-900">Online Payment (Razorpay)</div>
                <div className="text-xs text-stone-500">
                  {paymentConfig.razorpayConfigured
                    ? 'UPI, Cards, Netbanking verified via Razorpay HMAC signature'
                    : 'Razorpay keys not configured in server .env — use Cash on Delivery for demo'}
                </div>
              </div>
            </label>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl border border-beige p-6 space-y-4">
          <h2 className="font-display font-bold text-lg text-forest">Order Summary</h2>
          <div className="divide-y divide-stone-100 text-sm">
            {cartItems.map((i) => (
              <div key={i.product._id} className="py-2 flex justify-between">
                <span className="text-stone-700 truncate pr-2">
                  {i.product.name} &times; {i.quantity}
                </span>
                <span className="font-semibold">{formatCurrency(i.product.price * i.quantity)}</span>
              </div>
            ))}
          </div>
          <div className="pt-2 border-t border-stone-100 text-sm space-y-1">
            <div className="flex justify-between text-stone-600">
              <span>Shipping</span>
              <span>{shippingFee === 0 ? 'Free' : formatCurrency(shippingFee)}</span>
            </div>
            <div className="flex justify-between font-bold text-base text-forest pt-1">
              <span>Total Payable</span>
              <span>{formatCurrency(totalAmount)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-terracotta text-white font-semibold text-sm hover:bg-terracotta-600 inline-flex items-center justify-center gap-2"
          >
            <ShieldCheck className="w-4 h-4" />
            {submitting ? 'Processing Order...' : 'Place Order'}
          </button>
        </div>
      </form>
    </div>
  );
}
