import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Plane, Shield, Wind, Search, Radar } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import GlassCard from '@/components/ui/GlassCard';
import GlobeStage, { type GlobeRouteKey } from '@/components/three/GlobeStage';

type SearchTab = 'status' | 'checkin' | 'baggage';

interface FeaturedRoute {
  key: GlobeRouteKey;
  origin: string;
  dest: string;
  flightCode: string;
  aircraft: string;
  duration: string;
}

const FEATURED_ROUTES: FeaturedRoute[] = [
  {
    key: 'jfk',
    origin: 'ZRH',
    dest: 'JFK',
    flightCode: 'LX 014',
    aircraft: 'B777-300ER',
    duration: '8h 40m',
  },
  {
    key: 'sin',
    origin: 'ZRH',
    dest: 'SIN',
    flightCode: 'SQ 345',
    aircraft: 'A350-900',
    duration: '12h 15m',
  },
  {
    key: 'hnd',
    origin: 'ZRH',
    dest: 'HND',
    flightCode: 'NH 887',
    aircraft: 'B787-9',
    duration: '13h 20m',
  },
];

const SEARCH_TABS: {
  id: SearchTab;
  label: string;
  placeholder: string;
  hint: string;
  cta: string;
}[] = [
  {
    id: 'status',
    label: 'Flight Status',
    placeholder: 'Enter Flight Number (e.g. LH 455) or PNR Booking Reference...',
    hint: 'e.g. LH 455 or PNR 8X9K2P',
    cta: 'Search Flight',
  },
  {
    id: 'checkin',
    label: 'Check-In',
    placeholder: 'Enter 6-character PNR Booking Reference (e.g. 8X9K2P)...',
    hint: 'Online check-in opens 36h prior',
    cta: 'Start Check-In',
  },
  {
    id: 'baggage',
    label: 'Baggage Tracker',
    placeholder: 'Enter 10-digit Baggage Tag Number (e.g. BG-884920)...',
    hint: '5-stage live RFID tracking',
    cta: 'Track Baggage',
  },
];

const KPI_CONTAINER = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.25 },
  },
};

const KPI_ITEM = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.42, ease: 'easeOut' } },
};

export default function LandingPage() {
  const navigate = useNavigate();
  const [selectedRouteKey, setSelectedRouteKey] = useState<GlobeRouteKey>('jfk');
  const [activeTab, setActiveTab] = useState<SearchTab>('status');
  const [query, setQuery] = useState<string>('');

  const activeRoute =
    FEATURED_ROUTES.find((r) => r.key === selectedRouteKey) ?? FEATURED_ROUTES[0];
  const activeSearchMeta =
    SEARCH_TABS.find((t) => t.id === activeTab) ?? SEARCH_TABS[0];

  // Auto-cycle featured global routes every 6 seconds to animate the 3D arcs, jet & telemetry pill
  useEffect(() => {
    const keys: GlobeRouteKey[] = ['jfk', 'sin', 'hnd'];
    const id = window.setInterval(() => {
      setSelectedRouteKey((prev) => keys[(keys.indexOf(prev) + 1) % keys.length]);
    }, 6000);
    return () => window.clearInterval(id);
  }, []);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (activeTab === 'checkin') {
      navigate(trimmed ? `/checkin?pnr=${encodeURIComponent(trimmed)}` : '/checkin');
      return;
    }
    if (activeTab === 'baggage') {
      navigate(trimmed ? `/baggage?tag=${encodeURIComponent(trimmed)}` : '/baggage');
      return;
    }
    navigate(trimmed ? `/live-flights?q=${encodeURIComponent(trimmed)}` : '/live-flights');
  };

  return (
    <div className="min-h-screen bg-[#080B11] text-slate-100 flex flex-col">
      <Navbar variant="home" />

      <main className="max-w-[1380px] w-full mx-auto px-6 py-7 pb-16 flex-1 flex flex-col gap-6">
        {/* Hero Command Stage with Interactive 3D Globe Background */}
        <section className="relative rounded-2xl border border-slate-800/80 bg-[#080B11] overflow-hidden min-h-[580px] sm:min-h-[630px] flex flex-col justify-between p-6 sm:p-9 shadow-[0_16px_48px_rgba(0,0,0,0.45)]">
          {/* Interactive Three.js 3D Globe, Flight Arcs & Aircraft Stage */}
          <GlobeStage activeRoute={selectedRouteKey} />

          {/* Top Row: Eyebrow + Headline */}
          <div className="relative z-10 flex flex-col md:flex-row md:items-start justify-between gap-6">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
            >
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0C1B2E]/90 backdrop-blur-md border border-sky-500/30 font-mono text-[10px] font-semibold tracking-widest text-[#38BDF8] uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-[#38BDF8] animate-pulse shadow-[0_0_8px_rgba(56,189,248,0.9)]" />
                ZRH GLOBAL COMMAND
              </span>
              <h1 className="font-display font-bold text-3xl sm:text-[44px] leading-[1.12] tracking-tight text-white mt-3.5 drop-shadow-[0_2px_16px_rgba(0,0,0,0.65)]">
                Your Journey, Real-Time.
              </h1>
            </motion.div>
          </div>

          {/* Bottom Stack: Floating Route Telemetry Pill + Quick Search Glass Card */}
          <div className="relative z-10 mt-auto pt-32 sm:pt-44 flex flex-col items-center gap-4">
            {/* Cross-fading Active Route Metadata Badge */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeRoute.key}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#080C14]/85 backdrop-blur-md border border-slate-700/70 font-mono text-xs text-slate-200 shadow-lg"
              >
                <span className="w-2 h-2 rounded-full bg-[#38BDF8] animate-pulse shadow-[0_0_8px_rgba(56,189,248,0.9)]" />
                <span className="font-bold text-white">
                  {activeRoute.origin} {'\u2192'} {activeRoute.dest}
                </span>
                <span className="text-slate-500">{'\u2022'}</span>
                <span className="text-slate-200">{activeRoute.flightCode}</span>
                <span className="text-slate-500">{'\u2022'}</span>
                <span className="text-slate-300">{activeRoute.aircraft}</span>
                <span className="text-slate-500">{'\u2022'}</span>
                <span className="text-[#38BDF8] font-semibold">{activeRoute.duration}</span>
              </motion.div>
            </AnimatePresence>

            {/* Quick Search Glass Panel */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.16, ease: 'easeOut' }}
              className="w-full max-w-[780px] rounded-2xl bg-[#0B101B]/90 backdrop-blur-xl border border-slate-800/90 p-4 sm:p-5 shadow-[0_20px_50px_rgba(0,0,0,0.65)]"
            >
              {/* Tabs Row with Sliding layoutId Pill */}
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3.5">
                <div className="flex items-center gap-1.5">
                  {SEARCH_TABS.map((tab) => {
                    const isActive = tab.id === activeTab;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={`relative px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                          isActive ? 'text-[#38BDF8] font-semibold' : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="search-tab-pill"
                            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                            className="absolute inset-0 rounded-lg bg-[#102438] border border-sky-500/35"
                          />
                        )}
                        <span className="relative z-10">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                <span className="hidden sm:inline font-mono text-[11px] text-slate-500">
                  {activeSearchMeta.hint}
                </span>
              </div>

              {/* Search Input & Action Row */}
              <form
                onSubmit={handleSearchSubmit}
                className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
              >
                <div className="relative flex-1">
                  <Radar className="w-4 h-4 text-[#38BDF8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={activeSearchMeta.placeholder}
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#070A10] border border-slate-800/90 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-500/50 transition-colors"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#38BDF8] hover:bg-[#0EA5E9] text-[#080B11] text-xs sm:text-sm font-semibold transition-all shadow-[0_0_20px_rgba(56,189,248,0.22)] hover:shadow-[0_0_24px_rgba(56,189,248,0.4)] shrink-0"
                >
                  <Search className="w-4 h-4" />
                  {activeSearchMeta.cta}
                </button>
              </form>
            </motion.div>
          </div>
        </section>

        {/* Bottom 3 Live Airport Telemetry Cards (Staggered Entrance + Hover Lift/Glow) */}
        <motion.section
          variants={KPI_CONTAINER}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 md:grid-cols-3 gap-5"
        >
          {/* Card 1: Active Flights Today */}
          <motion.div
            variants={KPI_ITEM}
            whileHover={{ y: -4 }}
            transition={{ duration: 0.2 }}
          >
            <Link to="/departures" className="block group h-full">
              <GlassCard className="p-6 h-full transition-all duration-200 group-hover:border-sky-500/45 group-hover:shadow-[0_12px_36px_rgba(56,189,248,0.12)]">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.7)]" />
                    <h2 className="font-display font-semibold text-sm text-white group-hover:text-[#38BDF8] transition-colors">
                      Active Flights Today
                    </h2>
                  </div>
                  <Plane className="w-4 h-4 text-[#38BDF8] -rotate-45" />
                </div>

                <div className="mt-4 flex items-baseline justify-between gap-2">
                  <span className="font-mono text-2xl sm:text-[28px] font-bold tracking-tight text-white">
                    1,284
                  </span>
                  <span className="font-mono text-[11px] font-semibold tracking-wider text-emerald-400 uppercase">
                    94.2% ON TIME
                  </span>
                </div>

                <p className="mt-3 text-xs text-slate-400 leading-relaxed">
                  642 departures and 642 arrivals tracked across Concourses A, B, and E.
                </p>
              </GlassCard>
            </Link>
          </motion.div>

          {/* Card 2: Average Security Wait Time */}
          <motion.div
            variants={KPI_ITEM}
            whileHover={{ y: -4 }}
            transition={{ duration: 0.2 }}
          >
            <GlassCard className="p-6 h-full transition-all duration-200 hover:border-sky-500/45 hover:shadow-[0_12px_36px_rgba(56,189,248,0.12)]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.7)]" />
                  <h2 className="font-display font-semibold text-sm text-white">
                    Average Security Wait Time
                  </h2>
                </div>
                <Shield className="w-4 h-4 text-[#38BDF8]" />
              </div>

              <div className="mt-4 flex items-baseline justify-between gap-2">
                <span className="font-mono text-2xl sm:text-[28px] font-bold tracking-tight text-white">
                  06 MIN
                </span>
                <span className="font-mono text-[11px] font-semibold tracking-wider text-emerald-400 uppercase">
                  FAST TRACK 02 MIN
                </span>
              </div>

              <p className="mt-3 text-xs text-slate-400 leading-relaxed">
                All 18 automated biometric screening lanes operating at optimal throughput.
              </p>
            </GlassCard>
          </motion.div>

          {/* Card 3: Weather & Runway Status */}
          <motion.div
            variants={KPI_ITEM}
            whileHover={{ y: -4 }}
            transition={{ duration: 0.2 }}
          >
            <GlassCard className="p-6 h-full transition-all duration-200 hover:border-sky-500/45 hover:shadow-[0_12px_36px_rgba(56,189,248,0.12)]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#38BDF8] animate-pulse shadow-[0_0_8px_rgba(56,189,248,0.8)]" />
                  <h2 className="font-display font-semibold text-sm text-white">
                    Weather &amp; Runway Status
                  </h2>
                </div>
                <Wind className="w-4 h-4 text-[#38BDF8]" />
              </div>

              <div className="mt-4 flex items-baseline justify-between gap-2">
                <span className="font-mono text-2xl sm:text-[28px] font-bold tracking-tight text-white">
                  CAVOK 12°C
                </span>
                <span className="font-mono text-[11px] font-semibold tracking-wider text-[#38BDF8] uppercase">
                  RWY 16 / 28 OPEN
                </span>
              </div>

              <p className="mt-3 text-xs text-slate-400 leading-relaxed">
                Visibility 10+ km {'\u2022'} Wind 270° at 8 kt {'\u2022'} Zero de-icing delays
                reported.
              </p>
            </GlassCard>
          </motion.div>
        </motion.section>
      </main>
      <Footer />
    </div>
  );
}
