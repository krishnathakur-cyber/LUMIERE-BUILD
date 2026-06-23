import { Heart, Check, Plus } from 'lucide-react';
import type { Product } from '@/types';
import { useCart } from '@/context/CartContext';

export function ProductCard({ product }: { product: Product }) {
  const { isWishlisted, isInBox, toggleWishlist, toggleBox } = useCart();
  const inBox = isInBox(product.id);

  return (
    <div className="glass rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col">
      <div className="relative h-44 bg-stone-100">
        {product.image ? (
          <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-primary/30 text-sm">
            {product.category}
          </div>
        )}
        <button
          onClick={() => toggleWishlist(product)}
          aria-label={isWishlisted(product.id) ? 'Remove from wishlist' : 'Add to wishlist'}
          aria-pressed={isWishlisted(product.id)}
          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 hover:bg-white flex items-center justify-center text-primary shadow-sm transition-all active:scale-90"
        >
          <Heart size={16} className={isWishlisted(product.id) ? 'fill-primary' : ''} />
        </button>
        {product.featured && (
          <span className="absolute bottom-3 left-3 bg-white/90 px-3 py-1 rounded-full text-[11px] font-semibold text-primary">
            Popular
          </span>
        )}
      </div>
      <div className="p-4 flex flex-col flex-1 gap-2">
        <div className="flex justify-between items-start gap-2">
          <h3 className="font-display text-base font-semibold text-primary leading-tight">{product.name}</h3>
          <span className="font-semibold text-primary text-sm shrink-0">${product.price}</span>
        </div>
        <p className="text-sm text-on-surface-variant leading-relaxed flex-1">{product.description}</p>
        <div className="flex justify-between items-center pt-2">
          <div className="flex gap-1.5 flex-wrap">
            {product.tags.slice(0, 2).map((t) => (
              <span key={t} className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-secondary-container/50 text-on-secondary-container">
                {t}
              </span>
            ))}
          </div>
          <button
            onClick={() => toggleBox(product)}
            className={`text-xs font-semibold px-3 py-1.5 rounded-full transition-all flex items-center gap-1 shrink-0 ${
              inBox ? 'bg-primary text-white' : 'border border-primary text-primary hover:bg-primary/5'
            }`}
          >
            {inBox ? <Check size={13} /> : <Plus size={13} />}
            {inBox ? 'In Box' : 'Add to Box'}
          </button>
        </div>
      </div>
    </div>
  );
}
