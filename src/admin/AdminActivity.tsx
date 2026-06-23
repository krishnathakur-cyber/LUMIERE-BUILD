import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { adminApi } from '@/lib/api';
import type { ActivityEvent } from '@/types';

const TYPE_OPTIONS = [
  { value: 'all', label: 'All activity' },
  { value: 'product_viewed', label: 'Product viewed' },
  { value: 'wishlist_added', label: 'Wishlist added' },
  { value: 'wishlist_removed', label: 'Wishlist removed' },
  { value: 'box_added', label: 'Added to box' },
  { value: 'box_removed', label: 'Removed from box' },
  { value: 'gift_finder_run', label: 'Gift finder run' },
  { value: 'checkout_completed', label: 'Checkout completed' },
];

export function AdminActivity() {
  const [events, setEvents] = useState<ActivityEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const load = (type: string) => {
    setLoading(true);
    adminApi
      .getActivity({ type })
      .then(setEvents)
      .finally(() => setLoading(false));
  };

  useEffect(() => load(filter), [filter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-primary">Activity</h1>
          <p className="text-sm text-on-surface-variant">Every action customers take, in real time.</p>
        </div>
        <button
          onClick={() => adminApi.exportActivityCsv()}
          className="flex items-center gap-1.5 border border-primary text-primary px-4 py-2 rounded-full text-sm font-semibold hover:bg-primary/5 transition-colors"
        >
          <Download size={15} />
          Export CSV
        </button>
      </div>

      <select
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        className="px-3 py-2 rounded-xl border border-outline-variant text-sm bg-white focus:outline-none focus:border-primary"
      >
        {TYPE_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      {loading ? (
        <p className="text-sm text-on-surface-variant">Loading…</p>
      ) : events.length === 0 ? (
        <div className="bg-white rounded-2xl border border-outline-variant/60 p-10 text-center text-on-surface-variant text-sm">
          No activity recorded yet.
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-outline-variant/60 divide-y divide-outline-variant/40 max-h-[600px] overflow-y-auto">
          {events.map((event) => (
            <div key={event.id} className="px-4 py-3 flex justify-between items-center gap-4">
              <div className="min-w-0">
                <p className="text-sm text-on-surface truncate">{event.detail}</p>
                <p className="text-[11px] text-on-surface-variant uppercase tracking-wide">{event.type.replace(/_/g, ' ')}</p>
              </div>
              <span className="text-xs text-on-surface-variant shrink-0">{new Date(event.createdAt).toLocaleString()}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
