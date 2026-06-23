import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { api } from '@/lib/api';
import { ProductCard } from '@/components/ProductCard';
import type { GiftFinderResult } from '@/types';

const OCCASIONS = ['Birthday', 'Anniversary', 'Wedding', 'Self-Care'];
const RECIPIENTS = ['Bestie', 'Mom', 'Self'];

export function GiftFinderPage() {
  const [occasion, setOccasion] = useState('Anniversary');
  const [customOccasion, setCustomOccasion] = useState('');
  const [recipient, setRecipient] = useState('Bestie');
  const [customRecipient, setCustomRecipient] = useState('');
  const [budget, setBudget] = useState(300);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GiftFinderResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const data = await api.runGiftFinder({
        occasion: customOccasion.trim() || occasion,
        recipient: customRecipient.trim() || recipient,
        budgetMin: Math.max(0, budget - 150),
        budgetMax: budget,
        notes: notes.trim(),
      });
      setResult(data);
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <section className="text-center py-2">
        <h1 className="font-display text-3xl font-bold text-primary mb-2">Gift Finder</h1>
        <p className="text-sm text-on-surface-variant max-w-xs mx-auto">
          Answer a few questions and we'll suggest the right gift.
        </p>
      </section>

      <section className="glass rounded-3xl p-6 space-y-7">
        <div className="space-y-3">
          <p className="text-xs font-semibold text-secondary uppercase tracking-wide">1. Occasion</p>
          <div className="flex flex-wrap gap-2">
            {OCCASIONS.map((o) => (
              <button
                key={o}
                onClick={() => {
                  setOccasion(o);
                  setCustomOccasion('');
                }}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  occasion === o && !customOccasion
                    ? 'bg-primary text-white'
                    : 'border border-primary/30 text-primary bg-white hover:bg-primary/5'
                }`}
              >
                {o}
              </button>
            ))}
          </div>
          <input
            type="text"
            placeholder="Or type your own occasion"
            value={customOccasion}
            onChange={(e) => setCustomOccasion(e.target.value)}
            className="w-full text-sm py-2 px-3 border-b border-outline-variant bg-transparent focus:outline-none focus:border-primary"
          />
        </div>

        <div className="space-y-3">
          <p className="text-xs font-semibold text-secondary uppercase tracking-wide">2. Recipient</p>
          <div className="flex flex-wrap gap-2">
            {RECIPIENTS.map((r) => (
              <button
                key={r}
                onClick={() => {
                  setRecipient(r);
                  setCustomRecipient('');
                }}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  recipient === r && !customRecipient
                    ? 'bg-primary text-white'
                    : 'border border-primary/30 text-primary bg-white hover:bg-primary/5'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
          <input
            type="text"
            placeholder="Or type who it's for"
            value={customRecipient}
            onChange={(e) => setCustomRecipient(e.target.value)}
            className="w-full text-sm py-2 px-3 border-b border-outline-variant bg-transparent focus:outline-none focus:border-primary"
          />
        </div>

        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <p className="text-xs font-semibold text-secondary uppercase tracking-wide">3. Budget</p>
            <span className="text-sm font-semibold text-primary">Up to ${budget}</span>
          </div>
          <input
            type="range"
            min={50}
            max={1000}
            step={50}
            value={budget}
            onChange={(e) => setBudget(Number(e.target.value))}
            className="w-full accent-primary"
          />
          <div className="flex justify-between text-[11px] text-on-surface-variant">
            <span>$50</span>
            <span>$1000</span>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold text-secondary uppercase tracking-wide">Notes (optional)</p>
          <input
            type="text"
            placeholder="e.g. loves rose scents, prefers minimal style"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full text-sm py-2.5 px-3 bg-white border border-outline-variant rounded-xl focus:outline-none focus:border-primary"
          />
        </div>

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full py-3.5 bg-primary text-white rounded-full font-semibold shadow-md hover:bg-primary-container active:scale-[0.98] transition-all disabled:opacity-50"
        >
          {loading ? 'Finding gifts…' : 'Find Gifts'}
        </button>
      </section>

      {loading && (
        <div className="glass rounded-3xl p-10 text-center space-y-3">
          <Sparkles className="mx-auto text-primary animate-pulse" size={28} />
          <p className="text-sm text-on-surface-variant">Finding gifts that fit…</p>
        </div>
      )}

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 text-center">
          {error}
        </div>
      )}

      {result && (
        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold text-primary text-center">{result.title}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {result.recommendations.map((rec) => (
              <ProductCard key={rec.id} product={rec} />
            ))}
          </div>
          <p className="text-center text-xs text-on-surface-variant">
            Not quite right? Adjust your answers above and search again.
          </p>
        </section>
      )}
    </div>
  );
}
