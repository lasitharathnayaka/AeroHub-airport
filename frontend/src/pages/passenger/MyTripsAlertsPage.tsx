import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Armchair,
  Clock,
  Plane,
  Plus,
  QrCode,
  Ticket,
} from 'lucide-react';
import GlassCard from '@/components/ui/GlassCard';
import Footer from '@/components/layout/Footer';
import NotificationCenterButton from '@/components/layout/NotificationCenterButton';
import CountdownTimer from '@/components/ui/CountdownTimer';

interface TripItem {
  id: string;
  day: string;
  month: string;
  title: string;
  subtitle: string;
  badge: string;
  tone: 'emerald' | 'sky' | 'amber' | 'slate';
  to?: string;
  highlighted?: boolean;
}

const TRIPS: TripItem[] = [
  {
    id: 'ah-302',
    day: '24',
    month: 'DEC',
    title: 'AH-302 ZRH → SIN',
    subtitle: 'Terminal B · Gate B12 · Seat 12F',
    badge: 'Boarding Pass Ready',
    tone: 'emerald',
    to: '/boarding-pass?seat=12F&pnr=AX78R3',
    highlighted: true,
  },
  {
    id: 'lx-138',
    day: '29',
    month: 'DEC',
    title: 'LX 138 SIN → ZRH',
    subtitle: 'Return Leg · Airbus A350-900',
    badge: 'Check-In Open',
    tone: 'sky',
    to: '/checkin?pnr=AX78R3',
  },
  {
    id: 'lh-455',
    day: '08',
    month: 'JAN',
    title: 'LH 455 ZRH → FRA',
    subtitle: 'Business · PNR K92M1P',
    badge: 'Confirmed',
    tone: 'amber',
    to: '/flights/LH-455',
  },
  {
    id: 'ba-713',
    day: '14',
    month: 'NOV',
    title: 'BA 713 ZRH → LHR',
    subtitle: 'Arrived Terminal 5 · Seat 04A',
    badge: 'Completed',
    tone: 'slate',
  },
  {
    id: 'sq-469',
    day: '02',
    month: 'OCT',
    title: 'SQ 469 SIN → ZRH',
    subtitle: 'Carousel 4 · Baggage Delivered',
    badge: 'Completed',
    tone: 'slate',
  },
];

const TRIP_BADGE_STYLES: Record<TripItem['tone'], string> = {
  emerald: 'bg-emerald-500/10 border-emerald-500/35 text-emerald-400',
  sky: 'bg-sky-500/10 border-sky-500/35 text-[#38BDF8]',
  amber: 'bg-amber-500/10 border-amber-500/35 text-amber-400',
  slate: 'bg-[#111827] border-slate-700/80 text-slate-400',
};

const PASSENGER_NAV = [
  { label: 'Live Flights', to: '/live-flights' },
  { label: 'Check-In', to: '/checkin' },
  { label: 'Terminal Map', to: '/terminal-map' },
  { label: 'Baggage', to: '/baggage' },
  { label: 'My Trips', to: '/trips' },
];

function getCetTime(): string {
  const now = new Date();
  const cetHour = (now.getUTCHours() + 1) % 24;
  const hh = String(cetHour).padStart(2, '0');
  const mm = String(now.getUTCMinutes()).padStart(2, '0');
  return `${hh}:${mm} CET`;
}

export default function MyTripsAlertsPage() {
  const [cetTime, setCetTime] = useState<string>(getCetTime);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setCetTime(getCetTime()), 15000);
    return () => window.clearInterval(id);
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2400);
  };

  return (
    <div className="min-h-screen bg-[#080B11] text-slate-100 flex flex-col">
      {/* Authenticated Passenger Top Bar */}
      <header className="sticky top-0 z-40 w-full bg-[#080B11]/95 backdrop-blur-md border-b border-slate-800/70">
        <div className="max-w-[1380px] mx-auto px-6 h-16 flex items-center justify-between gap-4">
          {/* Left: Brand */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
            <div className="w-9 h-9 rounded-xl bg-[#101C2E] border border-sky-500/25 flex items-center justify-center shadow-[0_0_16px_rgba(56,189,248,0.12)] group-hover:border-sky-400/50 transition-colors">
              <Plane className="w-4 h-4 text-[#38BDF8] -rotate-45" />
            </div>
            <span className="font-display font-bold text-lg tracking-tight text-white">
              AeroHub
            </span>
            <span className="px-1.5 py-0.5 rounded bg-[#0C2136] border border-sky-500/30 font-mono text-[10px] font-bold text-[#38BDF8]">
              ZRH
            </span>
          </Link>

          {/* Center Nav */}
          <nav className="hidden lg:flex items-center gap-1.5">
            {PASSENGER_NAV.map((item) => (
              <NavLink
                key={item.label}
                to={item.to}
                end
                className={({ isActive }) =>
                  `px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#0E2034] text-[#38BDF8] border border-sky-500/35'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/40 border border-transparent'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Right Actions + Notification Bell + Profile */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="hidden xl:inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#0D131F] border border-slate-800 font-mono text-xs text-slate-200">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>{cetTime} · ZRH</span>
            </div>

            <button
              type="button"
              onClick={() =>
                showToast('Enter a PNR on the Home or Check-In screen to link another flight')
              }
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0D131F] hover:bg-[#151E2E] border border-slate-800 text-xs font-semibold text-slate-200 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Add New Flight
            </button>

            <NotificationCenterButton />

            <Link
              to="/checkin"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#38BDF8] hover:bg-[#0EA5E9] text-[#080B11] text-xs font-bold transition-all shadow-[0_0_16px_rgba(56,189,248,0.22)]"
            >
              <QrCode className="w-3.5 h-3.5" />
              Check-In
            </Link>

            <div className="hidden md:flex items-center gap-2.5 pl-2 border-l border-slate-800">
              <span className="w-8 h-8 rounded-full bg-[#102438] border border-sky-500/35 flex items-center justify-center font-mono text-xs font-bold text-[#38BDF8]">
                EV
              </span>
              <div className="leading-tight">
                <p className="text-xs font-semibold text-white">Elena Vance</p>
                <p className="text-[10px] text-slate-400">SkyTier Gold</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-[1380px] w-full mx-auto px-6 py-7 pb-16 flex-1">
        {/* Welcome Header */}
        <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-white tracking-tight">
              Welcome back, Elena
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Your next departure is in 4 hours from Terminal B. All gate and baggage telemetry is
              synced.
            </p>
          </div>

          <span className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-[#0C2136] border border-sky-500/30 font-mono text-[11px] font-bold tracking-wider text-[#38BDF8] uppercase self-start md:self-auto">
            PNR: AX78R3 · 3 UPCOMING TRIPS
          </span>
        </section>

        {/* Next Departure Hero Card */}
        <GlassCard className="mt-6 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 font-mono text-[10px] font-bold text-emerald-400 uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                ON TIME
              </span>
              <span className="font-mono text-sm font-bold text-[#38BDF8]">FLIGHT AH-302</span>
              <span className="text-xs text-slate-400">Airbus A350-900</span>
            </div>

            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#070A10] border border-slate-800 font-mono text-xs">
              <Clock className="w-3.5 h-3.5 text-[#38BDF8]" />
              <span className="text-slate-400 text-[10px] uppercase">DEPARTS IN</span>
              <CountdownTimer
                initialSeconds={4 * 3600 + 2 * 60 + 43}
                className="font-bold text-white"
              />
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Left Flight Route & Readiness (8 cols) */}
            <div className="lg:col-span-8 flex flex-col justify-between">
              <div className="rounded-xl bg-[#070B12] border border-slate-800/80 p-5 flex flex-wrap items-center justify-between gap-6">
                <div className="flex items-center gap-5 flex-1 min-w-[260px]">
                  <div>
                    <p className="font-display font-bold text-2xl sm:text-3xl text-white leading-none">
                      ZRH
                    </p>
                    <p className="text-[11px] text-slate-400 mt-1">Zurich · 21:55</p>
                  </div>

                  <div className="flex-1 flex flex-col items-center px-2">
                    <div className="w-full flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#38BDF8]" />
                      <span className="flex-1 border-t border-dashed border-sky-500/50" />
                      <Plane className="w-4 h-4 text-[#38BDF8] shrink-0" />
                      <span className="flex-1 border-t border-dashed border-slate-700" />
                      <span className="w-2 h-2 rounded-full bg-slate-500" />
                    </div>
                    <span className="font-mono text-[10px] text-slate-400 mt-1.5 uppercase">
                      12h 15m NONSTOP
                    </span>
                  </div>

                  <div className="text-right">
                    <p className="font-display font-bold text-2xl sm:text-3xl text-white leading-none">
                      SIN
                    </p>
                    <p className="text-[11px] text-slate-400 mt-1">Singapore · 17:10 +1</p>
                  </div>
                </div>

                <div className="flex items-center gap-6 sm:pl-6 sm:border-l sm:border-slate-800">
                  <div>
                    <p className="font-mono text-[10px] tracking-widest text-slate-500 uppercase">
                      GATE
                    </p>
                    <p className="font-mono text-lg font-bold text-[#38BDF8] mt-0.5">B12</p>
                  </div>
                  <div>
                    <p className="font-mono text-[10px] tracking-widest text-slate-500 uppercase">
                      SEAT
                    </p>
                    <p className="font-mono text-lg font-bold text-white mt-0.5">12F</p>
                  </div>
                  <div>
                    <p className="font-mono text-[10px] tracking-widest text-slate-500 uppercase">
                      BOARDING
                    </p>
                    <p className="font-mono text-lg font-bold text-white mt-0.5">21:10</p>
                  </div>
                </div>
              </div>

              {/* 3-Step Readiness Bar */}
              <div className="mt-5">
                <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider mb-2">
                  <span className="text-slate-400 font-semibold">
                    CHECK-IN &amp; BOARDING READINESS
                  </span>
                  <span className="text-[#38BDF8] font-bold">STEP 3 OF 3 · PASS ISSUED</span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <div className="h-1.5 rounded-full bg-emerald-400" />
                    <p className="text-[11px] text-slate-400 mt-1.5">1. Booking Confirmed</p>
                  </div>
                  <div>
                    <div className="h-1.5 rounded-full bg-emerald-400" />
                    <p className="text-[11px] text-slate-400 mt-1.5 text-center">
                      2. Seat 12F Assigned
                    </p>
                  </div>
                  <div>
                    <div className="h-1.5 rounded-full bg-[#38BDF8] shadow-[0_0_10px_rgba(56,189,248,0.6)]" />
                    <p className="text-[11px] text-[#38BDF8] font-semibold mt-1.5 text-right">
                      3. Boarding Pass Ready
                    </p>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Link
                  to="/boarding-pass?seat=12F&pnr=AX78R3"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#38BDF8] hover:bg-[#0EA5E9] text-[#080B11] text-xs font-bold transition-all shadow-[0_0_18px_rgba(56,189,248,0.22)]"
                >
                  <Ticket className="w-4 h-4" />
                  View Boarding Pass
                </Link>
                <Link
                  to="/checkin?pnr=AX78R3"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#151E2E] hover:bg-[#1E293B] border border-slate-700/70 text-slate-200 text-xs font-semibold transition-colors"
                >
                  <Armchair className="w-4 h-4 text-slate-400" />
                  Change Seat
                </Link>
              </div>
            </div>

            {/* Right Mini AeroHub Pass Card (4 cols) */}
            <Link
              to="/boarding-pass?seat=12F&pnr=AX78R3"
              className="lg:col-span-4 rounded-xl bg-[#0A1320] hover:bg-[#0D192A] border border-sky-500/30 p-5 flex flex-col justify-between transition-colors group"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-mono text-[11px] font-bold tracking-wider text-white uppercase">
                  <Plane className="w-3.5 h-3.5 text-[#38BDF8] -rotate-45" />
                  AEROHUB PASS
                </span>
                <span className="font-mono text-[11px] font-bold text-[#38BDF8] uppercase">
                  ZONE 2
                </span>
              </div>

              <div className="my-5 flex items-center justify-between gap-4">
                <div>
                  <p className="font-display font-bold text-xl text-white tracking-tight">
                    ZRH → SIN
                  </p>
                  <p className="font-mono text-xs text-slate-400 mt-1">
                    AH-302 · GATE B12 · 12F
                  </p>
                </div>

                <div className="w-16 h-16 rounded-xl bg-white p-1.5 shrink-0 flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
                  <QrCode className="w-full h-full text-[#080B11]" strokeWidth={1.75} />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                <span className="text-slate-400">Elena Vance</span>
                <span className="font-mono text-[10px] font-bold text-emerald-400 tracking-wider uppercase">
                  WALLET SYNCED
                </span>
              </div>
            </Link>
          </div>
        </GlassCard>

        {/* Full-Width Trip History & Future Bookings */}
        <section className="mt-5">
          <GlassCard className="p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display font-bold text-base text-white">
                  Trip History &amp; Future Bookings
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Chronological itinerary across upcoming and completed flights
                </p>
              </div>
              <span className="font-mono text-[11px] font-semibold text-slate-400 uppercase shrink-0">
                5 TRIPS
              </span>
            </div>

            <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {TRIPS.map((trip) => {
                const content = (
                  <div
                    className={`rounded-xl border px-4 py-3.5 flex items-center justify-between gap-4 transition-colors ${
                      trip.highlighted
                        ? 'bg-[#0C1826] border-sky-500/35 hover:border-sky-400/60'
                        : 'bg-[#0A0F18] border-slate-800/80 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-11 h-11 rounded-lg bg-[#101827] border border-slate-800 flex flex-col items-center justify-center shrink-0">
                        <span
                          className={`font-mono text-xs font-bold leading-none ${
                            trip.highlighted ? 'text-[#38BDF8]' : 'text-white'
                          }`}
                        >
                          {trip.day}
                        </span>
                        <span className="font-mono text-[9px] text-slate-400 uppercase mt-1">
                          {trip.month}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <p className="font-mono text-sm font-bold text-white truncate">
                          {trip.title}
                        </p>
                        <p className="text-xs text-slate-400 truncate mt-0.5">{trip.subtitle}</p>
                      </div>
                    </div>

                    <span
                      className={`px-3 py-1 rounded-full border text-[11px] font-semibold whitespace-nowrap shrink-0 ${TRIP_BADGE_STYLES[trip.tone]}`}
                    >
                      {trip.badge}
                    </span>
                  </div>
                );

                return trip.to ? (
                  <Link key={trip.id} to={trip.to} className="block">
                    {content}
                  </Link>
                ) : (
                  <div key={trip.id}>{content}</div>
                );
              })}
            </div>
          </GlassCard>
        </section>
      </main>
      <Footer />

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-[#0D131F] border border-slate-700 text-xs text-slate-100 shadow-[0_12px_32px_rgba(0,0,0,0.5)]"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
