import { useEffect, useState } from 'react';
import { adminApi } from '@/lib/api';
import { useToast } from '@/context/ToastContext';
import type { Order, OrderStatus } from '@/types';

const STATUS_OPTIONS: OrderStatus[] = ['pending', 'dispatched', 'delivered'];

const STATUS_STYLES: Record<OrderStatus, string> = {
  pending: 'bg-amber-100 text-amber-800',
  dispatched: 'bg-blue-100 text-blue-800',
  delivered: 'bg-emerald-100 text-emerald-800',
};

export function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  const load = () => {
    setLoading(true);
    adminApi
      .getOrders()
      .then(setOrders)
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleStatusChange = async (id: string, status: OrderStatus) => {
    try {
      await adminApi.updateOrderStatus(id, status);
      setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
      showToast('Order status updated.');
    } catch (err: any) {
      showToast(err.message || 'Could not update order.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-primary">Orders</h1>
        <p className="text-sm text-on-surface-variant">Track and fulfill incoming gift box orders.</p>
      </div>

      {loading ? (
        <p className="text-sm text-on-surface-variant">Loading…</p>
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-outline-variant/60 p-10 text-center text-on-surface-variant text-sm">
          No orders yet.
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <div key={order.id} className="bg-white rounded-2xl border border-outline-variant/60 p-5 space-y-3">
              <div className="flex flex-wrap justify-between items-start gap-3">
                <div>
                  <p className="text-xs text-on-surface-variant font-mono">{order.id.slice(0, 8)}</p>
                  <p className="text-xs text-on-surface-variant">{new Date(order.createdAt).toLocaleString()}</p>
                </div>
                <select
                  value={order.status}
                  onChange={(e) => handleStatusChange(order.id, e.target.value as OrderStatus)}
                  className={`text-xs font-semibold px-3 py-1.5 rounded-full border-none focus:outline-none focus:ring-1 focus:ring-primary capitalize ${STATUS_STYLES[order.status]}`}
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                {order.items.map((item, i) => (
                  <div key={i} className="flex justify-between text-sm text-on-surface">
                    <span>{item.name}</span>
                    <span>${item.price}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between text-sm font-semibold text-primary border-t border-outline-variant/40 pt-2">
                <span>Total (incl. ${order.boxFee} box fee)</span>
                <span>${order.total}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
