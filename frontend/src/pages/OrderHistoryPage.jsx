import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { formatCurrency, formatDate } from '../utils/formatters';
import StatusBadge from '../components/StatusBadge';

export default function OrderHistoryPage() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    api.get('/orders/my-orders').then((res) => setOrders(res.data.orders || [])).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <h2 className="font-display text-2xl font-bold text-forest">My Order History &amp; Tracking</h2>

      {orders.length === 0 ? (
        <div className="bg-white p-8 rounded-2xl border border-beige text-sm text-stone-500">
          No orders placed yet.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order._id} className="bg-white rounded-2xl border border-beige p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-3">
                <div>
                  <div className="font-bold text-stone-900">{order.orderNumber}</div>
                  <div className="text-xs text-stone-500">
                    Ordered on {formatDate(order.createdAt)} &bull; {order.paymentMethod.toUpperCase()}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={order.paymentStatus} />
                  <StatusBadge status={order.orderStatus} />
                  <span className="font-bold text-forest ml-2">{formatCurrency(order.totalAmount)}</span>
                </div>
              </div>

              <div className="space-y-2 text-sm">
                {order.items.map((item) => (
                  <div key={item._id} className="flex justify-between text-stone-700">
                    <span>
                      {item.productName} &times; {item.quantity}
                    </span>
                    <span className="font-semibold">{formatCurrency(item.lineTotal)}</span>
                  </div>
                ))}
              </div>

              {order.statusHistory?.length > 0 && (
                <div className="pt-2 border-t border-stone-100 text-xs text-stone-500">
                  Latest update:{' '}
                  <span className="font-semibold text-stone-700">
                    {order.statusHistory[order.statusHistory.length - 1].note}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
