import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Gift, Heart, X } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useProducts } from '@/context/ProductsContext';
import { useToast } from '@/context/ToastContext';
import { EmptyState } from '@/components/EmptyState';
import { api } from '@/lib/api';

export function MyBoxPage() {
  const { box, toggleBox, wishlist, toggleWishlist, boxFee, boxTotal, clearBox } = useCart();
  const { products } = useProducts();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [checkingOut, setCheckingOut] = useState(false);

  const wishlistedProducts = products.filter((p) => wishlist[p.id]);

  const handleCheckout = async () => {
    setCheckingOut(true);
    try {
      await api.checkout(box.map((p) => ({ productId: p.id, name: p.name, price: p.price })));
      showToast('Order placed — we\u2019ll be in touch about delivery.');
      clearBox();
    } catch (err: any) {
      showToast(err.message || 'Checkout failed. Please try again.');
    } finally {
      setCheckingOut(false);
    }
  };

  return (
    <div className="space-y-8">
      <h1 className="font-display text-3xl font-bold text-primary text-center py-2">My Box</h1>

      <section className="glass rounded-3xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Gift className="text-primary" size={18} />
          <h2 className="font-display text-lg font-bold text-primary">Gift Box</h2>
        </div>

        {box.length === 0 ? (
          <EmptyState icon={Gift} title="Your gift box is empty." action={{ label: 'Browse products', onClick: () => navigate('/') }} />
        ) : (
          <>
            <div className="space-y-2.5">
              {box.map((item) => (
                <div key={item.id} className="p-3 rounded-2xl bg-white border border-black/5 flex justify-between items-center">
                  <span className="text-sm font-medium text-on-surface truncate pr-2">{item.name}</span>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-sm font-semibold text-primary">${item.price}</span>
                    <button
                      onClick={() => toggleBox(item)}
                      aria-label={`Remove ${item.name} from box`}
                      className="text-on-surface-variant hover:text-red-700 p-1"
                    >
                      <X size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-black/5 space-y-1 text-sm">
              <div className="flex justify-between text-on-surface-variant">
                <span>Items</span>
                <span>${boxTotal - boxFee}</span>
              </div>
              <div className="flex justify-between text-on-surface-variant">
                <span>Gift box & packaging</span>
                <span>${boxFee}</span>
              </div>
              <div className="flex justify-between font-semibold text-primary text-base pt-1">
                <span>Total</span>
                <span>${boxTotal}</span>
              </div>
            </div>

            <button
              onClick={handleCheckout}
              disabled={checkingOut}
              className="w-full py-3.5 bg-primary text-white rounded-full font-semibold shadow-md hover:bg-primary-container active:scale-[0.98] transition-all disabled:opacity-50"
            >
              {checkingOut ? 'Placing order…' : 'Checkout'}
            </button>
          </>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Heart className="text-primary" size={18} />
          <h2 className="font-display text-lg font-bold text-primary">Wishlist</h2>
        </div>

        {wishlistedProducts.length === 0 ? (
          <EmptyState icon={Heart} title="No saved items yet." action={{ label: 'Browse products', onClick: () => navigate('/') }} />
        ) : (
          <div className="space-y-2.5">
            {wishlistedProducts.map((item) => (
              <div key={item.id} className="glass rounded-2xl p-3 flex gap-3 items-center justify-between">
                <div className="flex items-center gap-3 min-w-0">
                  {item.image && (
                    <img src={item.image} alt={item.name} className="w-12 h-12 object-cover rounded-xl shrink-0" />
                  )}
                  <span className="text-sm font-medium text-on-surface truncate">{item.name}</span>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-sm font-semibold text-primary">${item.price}</span>
                  <button onClick={() => toggleWishlist(item)} aria-label="Remove from wishlist" className="text-primary">
                    <Heart size={16} className="fill-primary" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
