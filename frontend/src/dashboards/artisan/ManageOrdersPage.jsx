import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/formatters';
import StatusBadge from '../../components/StatusBadge';

export default function ManageOrdersPage() {
  const [orders, setOrders] = useState([]);

  const load = () => {
    api.get('/artisans/orders').then((res) => setOrders(res.data.orders || []));
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (orderId, status) => {
    await api.patch(`/artisans/orders/${orderId}/status`, { status });
    load();
  };

  return (
    <div className="space-y-5">
      <h2 className="font-display text-2xl font-bold text-forest">Manage Customer Orders</h2>
      {orders.length === 0 ? (
        <div className="bg-white p-8 rounded-2xl border border-beige text-sm text-stone-500">
          No orders received yet.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order._id} className="bg-white rounded-2xl border border-beige p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-3">
                <div>
                  <div className="font-bold text-stone-900">{order.orderNumber}</div>
                  <div className="text-xs text-stone-500">
                    Customer: {order.customer?.fullName} &bull; {formatDate(order.createdAt)}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={order.orderStatus} />
                  <select
                    value={order.orderStatus}
                    onChange={(e) => updateStatus(order._id, e.target.value)}
                    className="px-2.5 py-1 rounded-lg border border-stone-200 text-xs font-semibold bg-white"
                  >
                    <option value="placed">Placed</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="packed">Packed</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1 text-sm">
                {(order.artisanItems || order.items).map((item) => (
                  <div key={item._id} className="flex justify-between">
                    <span>{item.productName} &times; {item.quantity}</span>
                    <span className="font-semibold text-forest">{formatCurrency(item.lineTotal)}</span>
                  </div>
                ))}
              </div>

              <div className="text-xs text-stone-500">
                Ship to: {order.shippingAddress?.addressLine1}, {order.shippingAddress?.city},{' '}
                {order.shippingAddress?.district} - {order.shippingAddress?.pinCode}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
