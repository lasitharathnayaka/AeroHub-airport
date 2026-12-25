import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LogOut, Plane } from 'lucide-react';
import NotificationCenterButton from '@/components/layout/NotificationCenterButton';
import { useAuth } from '@/store/AuthContext';

interface NavbarProps {
  variant?: 'home' | 'board';
}

const HOME_NAV_ITEMS = [
  { label: 'Live Flights', to: '/live-flights' },
  { label: 'Check-In', to: '/checkin', alsoActiveOn: ['/boarding-pass'] },
  { label: 'Terminal Map', to: '/terminal-map' },
  { label: 'Baggage', to: '/baggage' },
  { label: 'My Trips', to: '/trips' },
];

const BOARD_NAV_ITEMS = [
  { label: 'Departures', to: '/departures' },
  { label: 'Arrivals', to: '/live-flights?mode=arrivals' },
  { label: '3D Fleet', to: '/checkin' },
  { label: 'Terminals', to: '/terminal-map' },
];

function getUtcTimeString(): string {
  const now = new Date();
  const hh = String(now.getUTCHours()).padStart(2, '0');
  const mm = String(now.getUTCMinutes()).padStart(2, '0');
  const ss = String(now.getUTCSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss} UTC`;
}

export default function Navbar({ variant = 'home' }: NavbarProps) {
  const [utcTime, setUtcTime] = useState<string>(getUtcTimeString);
  const { user, isAuthenticated, logout } = useAuth();

  useEffect(() => {
    const id = window.setInterval(() => {
      setUtcTime(getUtcTimeString());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const navItems: { label: string; to: string; alsoActiveOn?: string[] }[] =
    variant === 'home' ? HOME_NAV_ITEMS : BOARD_NAV_ITEMS;
  const { pathname } = useLocation();

  return (
    <motion.header
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="sticky top-0 z-40 w-full bg-[#080B11]/95 backdrop-blur-md border-b border-slate-800/70"
    >
      <div className="max-w-[1380px] mx-auto px-6 h-16 flex items-center justify-between gap-4">
        {/* Left: Brand (links to Home) */}
        <Link to="/" className="flex items-center gap-3 shrink-0 group">
          <div className="w-9 h-9 rounded-xl bg-[#101C2E] border border-sky-500/25 flex items-center justify-center shadow-[0_0_16px_rgba(56,189,248,0.12)] group-hover:border-sky-400/50 transition-colors">
            <Plane className="w-4 h-4 text-[#38BDF8] -rotate-45" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-display font-bold text-lg tracking-tight text-white">
              AeroHub
            </span>
            <span className="font-mono text-[11px] font-medium tracking-widest text-slate-500 uppercase">
              ZRH INTL
            </span>
          </div>
        </Link>

        {/* Center: Navigation */}
        <nav className="hidden md:flex items-center gap-1.5">
          {navItems.map((item) => (
            <NavLink
              key={item.label}
              to={item.to}
              end
              className={({ isActive }) =>
                `px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive || item.alsoActiveOn?.includes(pathname)
                    ? 'bg-[#141E30] text-[#38BDF8] border border-slate-700/60'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/40 border border-transparent'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Right: Telemetry Pill + Primary CTA */}
        <div className="flex items-center gap-3 shrink-0">
          {variant === 'board' ? (
            <>
              <div className="hidden sm:flex items-center gap-3 px-3.5 py-2 rounded-xl bg-[#0D131F] border border-slate-800/80 text-xs font-mono">
                <div className="flex items-center gap-2 text-slate-300">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.7)]" />
                  <span>CAVOK 12°C</span>
                </div>
                <span className="h-3.5 w-px bg-slate-800" />
                <span className="text-white font-semibold tabular-nums">{utcTime}</span>
              </div>
              <NotificationCenterButton />
              <Link
                to="/baggage"
                className="px-4 py-2 rounded-lg bg-[#38BDF8] hover:bg-[#0EA5E9] text-[#080B11] text-sm font-semibold transition-all shadow-[0_0_20px_rgba(56,189,248,0.22)] hover:shadow-[0_0_24px_rgba(56,189,248,0.4)]"
              >
                Track Flight
              </Link>
            </>
          ) : (
            <>
              <div className="hidden sm:flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-[#0D131F] border border-slate-800/80 text-xs font-mono">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.7)]" />
                <span className="text-white font-semibold tabular-nums">{utcTime}</span>
              </div>
              {isAuthenticated && user ? (
                <div className="flex items-center gap-2">
                  <NotificationCenterButton />
                  <Link
                    to={user.targetRoute || '/trips'}
                    className="px-3.5 py-2 rounded-lg bg-[#102438] hover:bg-[#16324E] border border-sky-500/35 text-[#38BDF8] text-xs font-semibold transition-colors"
                  >
                    {user.fullName.split(' ')[0]} · {user.role === 'PASSENGER' ? 'My Trips' : user.role === 'ADMIN' ? 'Admin' : 'Staff Ops'}
                  </Link>
                  <button
                    type="button"
                    onClick={logout}
                    title="Sign Out"
                    className="p-2 rounded-lg bg-[#0D131F] hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <Link
                  to="/auth"
                  className="px-4 py-2 rounded-lg bg-[#38BDF8] hover:bg-[#0EA5E9] text-[#080B11] text-sm font-semibold transition-all shadow-[0_0_20px_rgba(56,189,248,0.22)] hover:shadow-[0_0_24px_rgba(56,189,248,0.4)]"
                >
                  Sign In / My Trip
                </Link>
              )}
            </>
          )}
        </div>
      </div>
    </motion.header>
  );
}
