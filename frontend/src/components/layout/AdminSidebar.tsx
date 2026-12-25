import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  CalendarRange,
  LogOut,
  Plane,
  Shield,
  Users,
} from 'lucide-react';
import { useAuth } from '@/store/AuthContext';

interface AdminNavItem {
  label: string;
  to: string;
  icon: typeof Plane;
  badge?: { value: string; tone: 'sky' | 'emerald' };
}

const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  {
    label: 'Gate Control',
    to: '/admin',
    icon: CalendarRange,
  },
  {
    label: 'Fleet & Aircraft',
    to: '/admin/fleet',
    icon: Plane,
    badge: { value: '8', tone: 'sky' },
  },
  {
    label: 'Staff Directory',
    to: '/admin/staff',
    icon: Users,
    badge: { value: '6', tone: 'emerald' },
  },
  {
    label: 'Audit & Settings',
    to: '/admin/audit',
    icon: Shield,
  },
];

export default function AdminSidebar() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleSignOut = () => {
    logout();
    navigate('/auth');
  };

  return (
    <aside className="w-[235px] shrink-0 bg-[#0A0E17] border-r border-slate-800/80 hidden lg:flex flex-col justify-between h-screen sticky top-0 overflow-y-auto">
      <div>
        {/* Brand Header */}
        <div className="px-5 py-5 border-b border-slate-800/70">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-xl bg-[#101C2E] border border-sky-500/25 flex items-center justify-center shadow-[0_0_16px_rgba(56,189,248,0.12)] group-hover:border-sky-400/50 transition-colors">
              <Shield className="w-4 h-4 text-[#38BDF8]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display font-bold text-base tracking-tight text-white">
                  AeroHub
                </span>
                <span className="px-1.5 py-0.5 rounded bg-[#102438] border border-sky-500/30 font-mono text-[9px] font-bold tracking-wider text-[#38BDF8]">
                  ADMIN
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">ZRH · Airport Command</p>
            </div>
          </Link>
        </div>

        {/* Navigation Links */}
        <nav className="p-3 space-y-1">
          {ADMIN_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.label}
                to={item.to}
                end={item.to === '/admin'}
                className={({ isActive }) =>
                  `flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-medium transition-colors border ${
                    isActive
                      ? 'bg-[#0E2034] border-sky-500/35 text-[#38BDF8] font-semibold'
                      : 'border-transparent text-slate-400 hover:text-white hover:bg-slate-800/40'
                  }`
                }
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge && (
                  <span
                    className={`px-2 py-0.5 rounded-full font-mono text-[10px] font-bold shrink-0 ${
                      item.badge.tone === 'sky'
                        ? 'bg-[#102E4A] text-[#38BDF8]'
                        : 'bg-emerald-500/15 text-emerald-400'
                    }`}
                  >
                    {item.badge.value}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Bottom Admin Profile + Sign Out */}
      <div className="p-3 border-t border-slate-800/70 space-y-2">
        <div className="p-3 rounded-xl bg-[#0D131F] border border-slate-800/80 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-[#102438] border border-sky-500/30 flex items-center justify-center font-mono text-xs font-bold text-[#38BDF8] shrink-0">
            {(user?.fullName || 'SK')
              .split(' ')
              .map((n) => n[0])
              .join('')
              .slice(0, 2)
              .toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-white truncate">
              {user?.fullName || 'Sarah Keller'}
            </p>
            <p className="text-[11px] text-slate-400 truncate">Airport Admin · ZRH</p>
          </div>
          <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)] shrink-0" />
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#0D131F] hover:bg-red-500/10 border border-slate-800 hover:border-red-500/30 text-xs font-medium text-slate-300 hover:text-red-400 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
