import { NavLink } from 'react-router-dom';
import { Compass, Sparkles, Gift } from 'lucide-react';
import { useCart } from '@/context/CartContext';

const tabs = [
  { to: '/', label: 'Discover', icon: Compass, end: true },
  { to: '/gift-finder', label: 'Gift Finder', icon: Sparkles, end: false },
  { to: '/my-box', label: 'My Box', icon: Gift, end: false },
];

export function BottomNav() {
  const { box } = useCart();

  return (
    <nav className="fixed bottom-0 w-full z-40 bg-background/90 backdrop-blur-xl border-t border-white/40 flex justify-around items-center h-[72px] px-4 pb-safe">
      {tabs.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            `relative flex flex-col items-center justify-center gap-1 transition-colors ${
              isActive ? 'text-primary' : 'text-on-surface-variant/60 hover:text-primary'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <Icon size={20} strokeWidth={isActive ? 2.5 : 1.75} />
              <span className={`text-[11px] ${isActive ? 'font-semibold' : 'font-medium'}`}>{label}</span>
              {to === '/my-box' && box.length > 0 && (
                <span className="absolute -top-1 right-1 bg-primary text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {box.length}
                </span>
              )}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
