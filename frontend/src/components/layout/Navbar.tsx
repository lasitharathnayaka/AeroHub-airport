import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  ClipboardList,
  LayoutGrid,
  Plane,
  Radio,
  Shield,
} from 'lucide-react';
import NotificationCenterButton from '@/components/layout/NotificationCenterButton';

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

const PORTAL_LINKS = [
  {
    label: 'Staff Flight Management',
    desc: 'Dispatch queue & live flight status',
    to: '/staff',
    badge: 'OPS',
    icon: Radio,
    tone: 'text-[#38BDF8]',
  },
  {
    label: 'Passenger Manifest & Counters',
    desc: 'Gate boarding & Counter 24 controls',
    to: '/staff/manifest',
    badge: 'OPS',
    icon: ClipboardList,
    tone: 'text-[#38BDF8]',
  },
  {
    label: 'Admin Control Center',
    desc: 'Gate Gantt scheduler & conflict alerts',
    to: '/admin',
    badge: 'ADMIN',
    icon: LayoutGrid,
    tone: 'text-emerald-400',
  },
  {
    label: 'SysAdmin Audit & Settings',
    desc: 'Security ledger, API tokens & RBAC',
    to: '/admin/audit',
    badge: 'ADMIN',
    icon: Shield,
    tone: 'text-emerald-400',
  },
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
  const [portalsOpen, setPortalsOpen] = useState<boolean>(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = window.setInterval(() => {
      setUtcTime(getUtcTimeString());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setPortalsOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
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

          {/* Staff & Admin Portals Quick Switcher */}
          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              onClick={() => setPortalsOpen((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors border ${
                portalsOpen
                  ? 'bg-[#141E30] text-[#38BDF8] border-sky-500/40'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/40 border-transparent'
              }`}
            >
              <span>Portals</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  portalsOpen ? 'rotate-180 text-[#38BDF8]' : ''
                }`}
              />
            </button>

            <AnimatePresence>
              {portalsOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.97 }}
                  transition={{ duration: 0.16 }}
                  className="absolute right-0 mt-2 w-[310px] rounded-2xl bg-[#0B111D]/95 backdrop-blur-xl border border-slate-800/90 p-2 shadow-[0_20px_50px_rgba(0,0,0,0.75)] z-50"
                >
                  <p className="px-3 pt-1.5 pb-2 font-mono text-[10px] font-bold tracking-widest text-slate-500 uppercase">
                    STAFF &amp; ADMIN PORTALS
                  </p>
                  <div className="space-y-1">
                    {PORTAL_LINKS.map((portal) => {
                      const Icon = portal.icon;
                      return (
                        <Link
                          key={portal.to}
                          to={portal.to}
                          onClick={() => setPortalsOpen(false)}
                          className="flex items-start gap-3 px-3 py-2.5 rounded-xl hover:bg-[#131E31] transition-colors group"
                        >
                          <div className="w-8 h-8 rounded-lg bg-[#0D1626] border border-slate-800 group-hover:border-sky-500/35 flex items-center justify-center shrink-0 mt-0.5">
                            <Icon className={`w-4 h-4 ${portal.tone}`} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-white group-hover:text-[#38BDF8] transition-colors truncate">
                                {portal.label}
                              </span>
                              <span
                                className={`px-1.5 py-0.5 rounded font-mono text-[9px] font-bold ${
                                  portal.badge === 'ADMIN'
                                    ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'
                                    : 'bg-sky-500/10 border border-sky-500/30 text-[#38BDF8]'
                                }`}
                              >
                                {portal.badge}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                              {portal.desc}
                            </p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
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
              <NotificationCenterButton />
              <Link
                to="/auth"
                className="px-4 py-2 rounded-lg bg-[#38BDF8] hover:bg-[#0EA5E9] text-[#080B11] text-sm font-semibold transition-all shadow-[0_0_20px_rgba(56,189,248,0.22)] hover:shadow-[0_0_24px_rgba(56,189,248,0.4)]"
              >
                Sign In / My Trip
              </Link>
            </>
          )}
        </div>
      </div>
    </motion.header>
  );
}
