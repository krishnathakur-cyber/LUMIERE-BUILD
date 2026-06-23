import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import { adminApi } from '@/lib/api';
import { useToast } from '@/context/ToastContext';
import type { Product } from '@/types';

const CATEGORIES: Product['category'][] = ['candle', 'tea', 'jewelry', 'journal', 'diffuser', 'skincare', 'wellness'];

type DraftProduct = Partial<Product> & { tagsInput?: string };

const emptyDraft: DraftProduct = {
  name: '',
  price: 0,
  description: '',
  category: 'wellness',
  image: '',
  featured: false,
  tagsInput: '',
};

export function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<DraftProduct | null>(null);
  const { showToast } = useToast();

  const load = () => {
    setLoading(true);
    adminApi
      .getProducts()
      .then(setProducts)
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleSave = async () => {
    if (!editing) return;
    const payload = {
      name: editing.name,
      price: Number(editing.price),
      description: editing.description,
      category: editing.category,
      image: editing.image,
      featured: editing.featured,
      tags: (editing.tagsInput || '')
        .split(',')
        .map((t) => t.trim().toUpperCase())
        .filter(Boolean),
    };

    try {
      if (editing.id) {
        await adminApi.updateProduct(editing.id, payload);
        showToast('Product updated.');
      } else {
        await adminApi.createProduct(payload);
        showToast('Product created.');
      }
      setEditing(null);
      load();
    } catch (err: any) {
      showToast(err.message || 'Could not save product.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this product? This cannot be undone.')) return;
    try {
      await adminApi.deleteProduct(id);
      showToast('Product deleted.');
      load();
    } catch (err: any) {
      showToast(err.message || 'Could not delete product.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-primary">Products</h1>
          <p className="text-sm text-on-surface-variant">Manage what's available in the catalog.</p>
        </div>
        <button
          onClick={() => setEditing({ ...emptyDraft })}
          className="flex items-center gap-1.5 bg-primary text-white px-4 py-2 rounded-full text-sm font-semibold hover:bg-primary-container transition-colors"
        >
          <Plus size={16} />
          Add Product
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-on-surface-variant">Loading…</p>
      ) : (
        <div className="bg-white rounded-2xl border border-outline-variant/60 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-surface-container/60 text-left text-xs uppercase text-on-surface-variant">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Featured</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className="border-t border-outline-variant/40">
                  <td className="px-4 py-3 font-medium text-on-surface">{p.name}</td>
                  <td className="px-4 py-3 text-on-surface-variant capitalize">{p.category}</td>
                  <td className="px-4 py-3 text-on-surface-variant">${p.price}</td>
                  <td className="px-4 py-3 text-on-surface-variant">{p.featured ? 'Yes' : '—'}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => setEditing({ ...p, tagsInput: p.tags.join(', ') })}
                        aria-label={`Edit ${p.name}`}
                        className="p-2 rounded-lg hover:bg-primary/10 text-primary"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        onClick={() => handleDelete(p.id)}
                        aria-label={`Delete ${p.name}`}
                        className="p-2 rounded-lg hover:bg-red-50 text-red-700"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-on-surface-variant">
                    No products yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center p-4" onClick={() => setEditing(null)}>
          <div
            className="bg-white rounded-3xl p-6 w-full max-w-md space-y-4 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center">
              <h2 className="font-display text-lg font-bold text-primary">{editing.id ? 'Edit Product' : 'New Product'}</h2>
              <button onClick={() => setEditing(null)} aria-label="Close" className="text-on-surface-variant">
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-secondary uppercase">Name</label>
                <input
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-outline-variant text-sm focus:outline-none focus:border-primary"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary uppercase">Price (USD)</label>
                  <input
                    type="number"
                    value={editing.price}
                    onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-outline-variant text-sm focus:outline-none focus:border-primary"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary uppercase">Category</label>
                  <select
                    value={editing.category}
                    onChange={(e) => setEditing({ ...editing, category: e.target.value as Product['category'] })}
                    className="w-full px-3 py-2 rounded-xl border border-outline-variant text-sm focus:outline-none focus:border-primary"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-secondary uppercase">Description</label>
                <textarea
                  rows={3}
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-outline-variant text-sm focus:outline-none focus:border-primary"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-secondary uppercase">Image URL</label>
                <input
                  value={editing.image}
                  onChange={(e) => setEditing({ ...editing, image: e.target.value })}
                  placeholder="https://…"
                  className="w-full px-3 py-2 rounded-xl border border-outline-variant text-sm focus:outline-none focus:border-primary"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-secondary uppercase">Tags (comma separated)</label>
                <input
                  value={editing.tagsInput}
                  onChange={(e) => setEditing({ ...editing, tagsInput: e.target.value })}
                  placeholder="RESTORATIVE, BESTSELLER"
                  className="w-full px-3 py-2 rounded-xl border border-outline-variant text-sm focus:outline-none focus:border-primary"
                />
              </div>
              <label className="flex items-center gap-2 text-sm text-on-surface">
                <input
                  type="checkbox"
                  checked={Boolean(editing.featured)}
                  onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                />
                Show in "Most Popular"
              </label>
            </div>

            <button
              onClick={handleSave}
              className="w-full py-3 bg-primary text-white rounded-full font-semibold hover:bg-primary-container transition-colors"
            >
              Save Product
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
