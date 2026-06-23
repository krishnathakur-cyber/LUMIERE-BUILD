import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { adminApi } from '@/lib/api';
import { useToast } from '@/context/ToastContext';
import type { GiftFinderResult } from '@/types';

export function AdminPrompts() {
  const [systemInstruction, setSystemInstruction] = useState('');
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<GiftFinderResult | null>(null);
  const { showToast } = useToast();

  useEffect(() => {
    adminApi
      .getPrompt()
      .then((p) => {
        setSystemInstruction(p.systemInstruction);
        setUpdatedAt(p.updatedAt);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const updated = await adminApi.setPrompt(systemInstruction);
      setUpdatedAt(updated.updatedAt);
      showToast('Prompt saved.');
    } catch (err: any) {
      showToast(err.message || 'Could not save prompt.');
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const result = await adminApi.testPrompt({
        occasion: 'Birthday',
        recipient: 'Bestie',
        budgetMin: 50,
        budgetMax: 300,
      });
      setTestResult(result);
    } catch (err: any) {
      showToast(err.message || 'Test failed.');
    } finally {
      setTesting(false);
    }
  };

  if (loading) return <p className="text-sm text-on-surface-variant">Loading…</p>;

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="font-display text-2xl font-bold text-primary">AI Prompts</h1>
        <p className="text-sm text-on-surface-variant">
          Controls the tone and style of the Gift Finder's AI-generated suggestions.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-outline-variant/60 p-6 space-y-4">
        <div className="space-y-2">
          <label className="text-xs font-semibold text-secondary uppercase tracking-wide">System instruction</label>
          <textarea
            rows={6}
            value={systemInstruction}
            onChange={(e) => setSystemInstruction(e.target.value)}
            className="w-full px-3.5 py-3 rounded-xl border border-outline-variant text-sm leading-relaxed focus:outline-none focus:border-primary"
          />
          {updatedAt && (
            <p className="text-[11px] text-on-surface-variant">Last updated {new Date(updatedAt).toLocaleString()}</p>
          )}
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-5 py-2.5 bg-primary text-white rounded-full text-sm font-semibold hover:bg-primary-container transition-colors disabled:opacity-50"
          >
            {saving ? 'Saving…' : 'Save Prompt'}
          </button>
          <button
            onClick={handleTest}
            disabled={testing}
            className="flex items-center gap-1.5 px-5 py-2.5 border border-primary text-primary rounded-full text-sm font-semibold hover:bg-primary/5 transition-colors disabled:opacity-50"
          >
            <Sparkles size={15} />
            {testing ? 'Testing…' : 'Test with sample request'}
          </button>
        </div>
      </div>

      {testResult && (
        <div className="bg-white rounded-2xl border border-outline-variant/60 p-6 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="font-semibold text-on-surface">Preview: "{testResult.title}"</h2>
            <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${testResult.source === 'ai' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
              {testResult.source === 'ai' ? 'Live AI response' : 'Fallback sample (no API key configured)'}
            </span>
          </div>
          <div className="space-y-3">
            {testResult.recommendations.map((r) => (
              <div key={r.id} className="p-3 rounded-xl bg-surface-container/50">
                <div className="flex justify-between text-sm font-medium text-on-surface">
                  <span>{r.name}</span>
                  <span>${r.price}</span>
                </div>
                <p className="text-xs text-on-surface-variant mt-1">{r.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
