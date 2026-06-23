import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Package, ClipboardList, Activity, MessageSquareText, LogOut, Store } from 'lucide-react';
import { useAdminAuth } from '@/context/AdminAuthContext';

const links = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package, end: false },
  { to: '/admin/orders', label: 'Orders', icon: ClipboardList, end: false },
  { to: '/admin/activity', label: 'Activity', icon: Activity, end: false },
  { to: '/admin/prompts', label: 'AI Prompts', icon: MessageSquareText, end: false },
];

export function AdminLayout() {
  const { logout, email } = useAdminAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen flex bg-background">
      <aside className="w-60 shrink-0 border-r border-outline-variant/60 bg-white/40 backdrop-blur-sm hidden md:flex flex-col">
        <div className="h-16 flex items-center px-6">
          <span className="font-display text-lg text-primary tracking-wide font-semibold">Lumière Admin</span>
        </div>
        <nav className="flex-1 px-3 space-y-1">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive ? 'bg-primary text-white' : 'text-on-surface-variant hover:bg-primary/5 hover:text-primary'
                }`
              }
            >
              <Icon size={17} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="p-3 space-y-1 border-t border-outline-variant/60">
          <a
            href="/"
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-on-surface-variant hover:bg-primary/5 hover:text-primary transition-colors"
          >
            <Store size={17} />
            View storefront
          </a>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-on-surface-variant hover:bg-red-50 hover:text-red-700 transition-colors"
          >
            <LogOut size={17} />
            Log out
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-outline-variant/60 flex items-center justify-between px-6 bg-white/40 backdrop-blur-sm md:hidden">
          <span className="font-display text-lg text-primary font-semibold">Lumière Admin</span>
          <button onClick={handleLogout} className="text-sm text-on-surface-variant">
            Log out
          </button>
        </header>
        {/* Mobile tab strip */}
        <nav className="md:hidden flex overflow-x-auto gap-1 px-3 py-2 border-b border-outline-variant/60 bg-white/40">
          {links.map(({ to, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                  isActive ? 'bg-primary text-white' : 'text-on-surface-variant bg-white'
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
        <main className="flex-1 p-6 md:p-8 max-w-5xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
