import { useProducts } from '@/context/ProductsContext';
import { ProductCard } from '@/components/ProductCard';

export function DiscoverPage() {
  const { products, loading, error } = useProducts();
  const featured = products.filter((p) => p.featured);
  const rest = products.filter((p) => !p.featured);

  return (
    <div className="space-y-8">
      <section className="text-center py-2">
        <h1 className="font-display text-3xl font-bold text-primary mb-2">Gift Curation</h1>
        <p className="text-sm text-on-surface-variant max-w-xs mx-auto leading-relaxed">
          Hand-picked wellness sets, scents, and self-care gifts.
        </p>
      </section>

      {loading && <p className="text-center text-sm text-on-surface-variant">Loading products…</p>}
      {error && <p className="text-center text-sm text-red-700">Couldn't load products: {error}</p>}

      {featured.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold text-primary">Most Popular</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {rest.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold text-primary">All Products</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {rest.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
