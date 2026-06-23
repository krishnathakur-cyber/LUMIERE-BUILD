import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import type { Product } from '@/types';
import { ProductCard } from './ProductCard';

export function Header({ products }: { products: Product[] }) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [query, setQuery] = useState('');

  const filtered = products.filter((p) => {
    const q = query.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.tags.some((t) => t.toLowerCase().includes(q))
    );
  });

  return (
    <>
      <header className="fixed top-0 w-full z-40 bg-background/85 backdrop-blur-xl border-b border-white/40 h-16 flex justify-between items-center px-5">
        <Link to="/" className="font-display text-lg text-primary tracking-widest uppercase font-semibold">
          Lumière
        </Link>
        <button
          onClick={() => setIsSearchOpen(true)}
          aria-label="Search products"
          className="text-primary w-10 h-10 rounded-full hover:bg-primary-container/10 flex items-center justify-center transition-colors"
        >
          <Search size={18} />
        </button>
      </header>

      {isSearchOpen && (
        <div className="fixed inset-0 bg-black/30 z-50 flex justify-end" onClick={() => setIsSearchOpen(false)}>
          <div
            className="bg-background w-full max-w-md h-full shadow-2xl p-6 flex flex-col overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="font-display text-xl text-primary">Search</h2>
              <button
                onClick={() => setIsSearchOpen(false)}
                aria-label="Close search"
                className="w-9 h-9 rounded-full bg-surface-container flex items-center justify-center text-primary"
              >
                <X size={18} />
              </button>
            </div>
            <div className="relative mb-6">
              <input
                type="text"
                placeholder="Search by name, scent, material..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                autoFocus
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-outline-variant bg-white text-sm focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <Search className="absolute left-3.5 top-3.5 text-primary/50" size={16} />
            </div>
            {query && (
              <p className="text-xs font-semibold text-secondary uppercase tracking-wide mb-4">
                {filtered.length} result{filtered.length === 1 ? '' : 's'}
              </p>
            )}
            <div className="grid grid-cols-1 gap-4">
              {(query ? filtered : products).map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
              {query && filtered.length === 0 && (
                <p className="text-center text-sm text-on-surface-variant py-12">No matching products.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
