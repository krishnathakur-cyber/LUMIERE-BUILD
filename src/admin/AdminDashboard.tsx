import { useEffect, useState } from 'react';
import { ShoppingBag, DollarSign, Heart, Sparkles } from 'lucide-react';
import { adminApi } from '@/lib/api';
import type { DashboardSummary } from '@/types';

function StatCard({ icon: Icon, label, value }: { icon: any; label: string; value: string | number }) {
  return (
    <div className="bg-white rounded-2xl p-5 border border-outline-variant/60 flex items-center gap-4">
      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
        <Icon size={18} />
      </div>
      <div>
        <p className="text-2xl font-bold text-primary leading-tight">{value}</p>
        <p className="text-xs text-on-surface-variant">{label}</p>
      </div>
    </div>
  );
}

function BarList({ items }: { items: { label: string; count: number }[] }) {
  const max = Math.max(...items.map((i) => i.count), 1);
  if (items.length === 0) return <p className="text-sm text-on-surface-variant">No data yet.</p>;
  return (
    <div className="space-y-3">
      {items.map((item) => (
        <div key={item.label} className="space-y-1">
          <div className="flex justify-between text-sm">
            <span className="text-on-surface">{item.label}</span>
            <span className="text-on-surface-variant">{item.count}</span>
          </div>
          <div className="h-2 rounded-full bg-surface-container overflow-hidden">
            <div className="h-full bg-primary rounded-full" style={{ width: `${(item.count / max) * 100}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function AdminDashboard() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminApi.getDashboard().then(setSummary).catch((err) => setError(err.message));
  }, []);

  if (error) return <p className="text-sm text-red-700">{error}</p>;
  if (!summary) return <p className="text-sm text-on-surface-variant">Loading dashboard…</p>;

  const funnelSteps = [
    { label: 'Gift finder runs', value: summary.funnel.giftFinderRuns },
    { label: 'Added to box', value: summary.funnel.boxAdds },
    { label: 'Checked out', value: summary.funnel.checkouts },
  ];
  const funnelMax = Math.max(...funnelSteps.map((s) => s.value), 1);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-primary">Dashboard</h1>
        <p className="text-sm text-on-surface-variant">An overview of store activity and performance.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={ShoppingBag} label="Total orders" value={summary.totalOrders} />
        <StatCard icon={DollarSign} label="Total revenue" value={`$${summary.totalRevenue}`} />
        <StatCard icon={Heart} label="Wishlist adds" value={summary.wishlistAdds} />
        <StatCard icon={Sparkles} label="Gift finder runs" value={summary.giftFinderRuns} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 border border-outline-variant/60 space-y-4">
          <h2 className="font-semibold text-on-surface">Top occasions requested</h2>
          <BarList items={summary.topOccasions} />
        </div>
        <div className="bg-white rounded-2xl p-6 border border-outline-variant/60 space-y-4">
          <h2 className="font-semibold text-on-surface">Top recipients requested</h2>
          <BarList items={summary.topRecipients} />
        </div>
        <div className="bg-white rounded-2xl p-6 border border-outline-variant/60 space-y-4">
          <h2 className="font-semibold text-on-surface">Most added to gift box</h2>
          <BarList items={summary.topProducts.map((p) => ({ label: p.name, count: p.count }))} />
        </div>
        <div className="bg-white rounded-2xl p-6 border border-outline-variant/60 space-y-4">
          <h2 className="font-semibold text-on-surface">Conversion funnel</h2>
          <div className="space-y-3">
            {funnelSteps.map((step) => (
              <div key={step.label} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-on-surface">{step.label}</span>
                  <span className="text-on-surface-variant">{step.value}</span>
                </div>
                <div className="h-2 rounded-full bg-surface-container overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full"
                    style={{ width: `${(step.value / funnelMax) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
