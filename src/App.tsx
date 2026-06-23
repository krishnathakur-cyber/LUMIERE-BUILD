import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ProductsProvider } from '@/context/ProductsContext';
import { CartProvider } from '@/context/CartContext';
import { ToastProvider } from '@/context/ToastContext';
import { AdminAuthProvider } from '@/context/AdminAuthContext';
import { CustomerLayout } from '@/CustomerLayout';
import { DiscoverPage } from '@/pages/DiscoverPage';
import { GiftFinderPage } from '@/pages/GiftFinderPage';
import { MyBoxPage } from '@/pages/MyBoxPage';
import { AdminLogin } from '@/admin/AdminLogin';
import { AdminProtectedRoute } from '@/admin/AdminProtectedRoute';
import { AdminLayout } from '@/admin/AdminLayout';
import { AdminDashboard } from '@/admin/AdminDashboard';
import { AdminProducts } from '@/admin/AdminProducts';
import { AdminOrders } from '@/admin/AdminOrders';
import { AdminActivity } from '@/admin/AdminActivity';
import { AdminPrompts } from '@/admin/AdminPrompts';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AdminAuthProvider>
          <ProductsProvider>
            <CartProvider>
              <Routes>
                <Route element={<CustomerLayout />}>
                  <Route path="/" element={<DiscoverPage />} />
                  <Route path="/gift-finder" element={<GiftFinderPage />} />
                  <Route path="/my-box" element={<MyBoxPage />} />
                </Route>

                <Route path="/admin/login" element={<AdminLogin />} />
                <Route element={<AdminProtectedRoute />}>
                  <Route path="/admin" element={<AdminLayout />}>
                    <Route index element={<AdminDashboard />} />
                    <Route path="products" element={<AdminProducts />} />
                    <Route path="orders" element={<AdminOrders />} />
                    <Route path="activity" element={<AdminActivity />} />
                    <Route path="prompts" element={<AdminPrompts />} />
                  </Route>
                </Route>
              </Routes>
            </CartProvider>
          </ProductsProvider>
        </AdminAuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
