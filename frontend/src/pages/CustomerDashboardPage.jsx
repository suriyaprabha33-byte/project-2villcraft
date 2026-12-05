import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Package, ShoppingBag, ShoppingCart } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatCurrency, formatDate } from '../utils/formatters';
import StatusBadge from '../components/StatusBadge';

export default function CustomerDashboardPage() {
  const { user } = useAuth();
  const { cartCount, wishlist } = useCart();
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    api.get('/orders/my-orders').then((res) => setOrders(res.data.orders || [])).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-beige p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-forest">Welcome, {user?.fullName}</h2>
          <p className="text-sm text-stone-600">Track your handmade craft orders, saved wishlist, and cart.</p>
        </div>
        <Link
          to="/explore"
          className="px-4 py-2 rounded-xl bg-terracotta text-white text-sm font-semibold hover:bg-terracotta-600"
        >
          Browse Crafts
        </Link>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <Link to="/customer/orders" className="bg-white p-5 rounded-2xl border border-beige hover:border-terracotta transition">
          <ShoppingBag className="w-6 h-6 text-terracotta mb-2" />
          <div className="text-2xl font-bold text-stone-900">{orders.length}</div>
          <div className="text-xs text-stone-500">Total Orders</div>
        </Link>
        <Link to="/cart" className="bg-white p-5 rounded-2xl border border-beige hover:border-terracotta transition">
          <ShoppingCart className="w-6 h-6 text-forest mb-2" />
          <div className="text-2xl font-bold text-stone-900">{cartCount}</div>
          <div className="text-xs text-stone-500">Items in Cart</div>
        </Link>
        <Link to="/wishlist" className="bg-white p-5 rounded-2xl border border-beige hover:border-terracotta transition">
          <Heart className="w-6 h-6 text-rose-600 mb-2" />
          <div className="text-2xl font-bold text-stone-900">{wishlist.length}</div>
          <div className="text-xs text-stone-500">Saved in Wishlist</div>
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-beige p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-forest flex items-center gap-2">
            <Package className="w-5 h-5 text-terracotta" /> Recent Orders
          </h3>
          <Link to="/customer/orders" className="text-xs font-semibold text-terracotta hover:underline">
            View All &rarr;
          </Link>
        </div>

        {orders.length === 0 ? (
          <p className="text-sm text-stone-500">You have not placed any orders yet.</p>
        ) : (
          <div className="divide-y divide-stone-100">
            {orders.slice(0, 5).map((o) => (
              <div key={o._id} className="py-3 flex flex-wrap items-center justify-between gap-3 text-sm">
                <div>
                  <div className="font-semibold text-stone-900">{o.orderNumber}</div>
                  <div className="text-xs text-stone-500">
                    {formatDate(o.createdAt)} &bull; {o.items.length} item(s)
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={o.orderStatus} />
                  <span className="font-bold text-forest">{formatCurrency(o.totalAmount)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
