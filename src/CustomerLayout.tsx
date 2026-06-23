import { Outlet } from 'react-router-dom';
import { Header } from '@/components/Header';
import { BottomNav } from '@/components/BottomNav';
import { useProducts } from '@/context/ProductsContext';

export function CustomerLayout() {
  const { products } = useProducts();

  return (
    <div className="min-h-screen pb-24">
      <Header products={products} />
      <main className="pt-20 px-5 max-w-screen-md mx-auto">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  );
}
