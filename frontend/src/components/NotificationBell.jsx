import React, { useEffect, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { formatDate } from '../utils/formatters';

export default function NotificationBell({ dark = false }) {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const load = async () => {
    try {
      const { data } = await api.get('/notifications');
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    load();
  }, []);

  const markAll = async () => {
    await api.patch('/notifications/read-all');
    load();
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`relative p-2 rounded-lg transition ${
          dark
            ? 'text-slate-200 hover:bg-adminNavy-700'
            : 'text-stone-700 hover:bg-beige'
        }`}
        aria-label="Notifications"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 bg-terracotta text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-stone-200 z-50 overflow-hidden text-stone-800">
          <div className="px-4 py-2.5 bg-stone-50 border-b flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-stone-600">
              Notifications
            </span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAll}
                className="text-xs text-forest hover:underline inline-flex items-center gap-1"
              >
                <CheckCheck className="w-3.5 h-3.5" /> Mark all read
              </button>
            )}
          </div>
          <div className="max-h-72 overflow-y-auto divide-y divide-stone-100">
            {notifications.length === 0 ? (
              <p className="p-4 text-xs text-stone-500 text-center">No notifications yet.</p>
            ) : (
              notifications.map((n) => (
                <div
                  key={n._id}
                  className={`p-3 text-xs ${n.isRead ? 'bg-white' : 'bg-amber-50/50'}`}
                >
                  <div className="font-semibold text-stone-900">{n.title}</div>
                  <p className="text-stone-600 mt-0.5">{n.message}</p>
                  <div className="flex items-center justify-between mt-1.5 text-[11px] text-stone-400">
                    <span>{formatDate(n.createdAt)}</span>
                    {n.link && (
                      <Link
                        to={n.link}
                        onClick={() => setOpen(false)}
                        className="text-terracotta font-semibold hover:underline"
                      >
                        View
                      </Link>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
