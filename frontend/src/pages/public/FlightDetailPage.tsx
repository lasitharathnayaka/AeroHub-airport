import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  BellRing,
  Building2,
  Check,
  Clock,
  Cloud,
  Footprints,
  Luggage,
  Plane,
  Sun,
} from 'lucide-react';
import GlassCard from '@/components/ui/GlassCard';
import Footer from '@/components/layout/Footer';

interface MilestoneItem {
  time: string;
  label: string;
  state: 'done' | 'active' | 'pending';
}

const MILESTONES: MilestoneItem[] = [
  { time: '11:30 GMT', label: 'Checked In', state: 'done' },
  { time: '13:45 GMT', label: 'Baggage Loading', state: 'done' },
  { time: '14:05 GMT', label: 'Boarding Started', state: 'active' },
  { time: '14:25 GMT', label: 'Gate Closing', state: 'pending' },
  { time: '14:40 GMT', label: 'En Route', state: 'pending' },
  { time: '01:22 +1', label: 'Landed', state: 'pending' },
];

// Quadratic Bezier control points for LHR (148, 100) -> Control (340, 42) -> DXB (560, 184)
const P0 = { x: 148, y: 100 };
const P1 = { x: 340, y: 42 };
const P2 = { x: 560, y: 184 };
const TOTAL_DISTANCE_KM = 5495;
const TOTAL_FLIGHT_MINS = 420; // 7h 00m total flight time

function getBezierPoint(t: number) {
  const mt = 1 - t;
  const x = mt * mt * P0.x + 2 * mt * t * P1.x + t * t * P2.x;
  const y = mt * mt * P0.y + 2 * mt * t * P1.y + t * t * P2.y;
  const dx = 2 * mt * (P1.x - P0.x) + 2 * t * (P2.x - P1.x);
  const dy = 2 * mt * (P1.y - P0.y) + 2 * t * (P2.y - P1.y);
  const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
  return { x, y, angleDeg };
}

/** Build a sub-curve quadratic Bezier path from 0..t (de Casteljau subdivision) for crisp active arc glow. */
function getSubCurvePath(t: number): string {
  const cx = P0.x + (P1.x - P0.x) * t;
  const cy = P0.y + (P1.y - P0.y) * t;
  const { x: ex, y: ey } = getBezierPoint(t);
  return `M${P0.x} ${P0.y} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`;
}

export default function FlightDetailPage() {
  const { flightId } = useParams();
  const displayFlightCode = flightId ? flightId.toUpperCase() : 'AH-514';

  const [alertsEnabled, setAlertsEnabled] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);

  // Real-time simulated ADS-B flight progress (starts at 33% and advances smoothly)
  const [progress, setProgress] = useState<number>(0.33);
  const [groundSpeed, setGroundSpeed] = useState<number>(892);
  const [altitude, setAltitude] = useState<number>(39000);

  // Interactive 3D hover tilt for the Aircraft Type card
  const [aircraftTilt, setAircraftTilt] = useState({ rotX: 0, rotY: 0 });

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;
      setProgress((prev) => {
        const next = prev + dt * 0.0065; // smooth continuous real-time cruise progression
        return next >= 0.96 ? 0.12 : next;
      });
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  // Realistic subtle ADS-B speed & altitude telemetry jitter every 2s
  useEffect(() => {
    const id = window.setInterval(() => {
      setGroundSpeed(889 + Math.floor(Math.random() * 9));
      setAltitude(38975 + Math.floor(Math.random() * 55));
    }, 2000);
    return () => window.clearInterval(id);
  }, []);

  const handleToggleAlerts = () => {
    const next = !alertsEnabled;
    setAlertsEnabled(next);
    setToast(
      next
        ? `Live gate & telemetry alerts enabled for ${displayFlightCode}`
        : `Alerts paused for ${displayFlightCode}`
    );
    window.setTimeout(() => setToast(null), 2600);
  };

  const handleAircraftMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setAircraftTilt({ rotX: ny * -7, rotY: nx * 9 });
  };

  const handleAircraftLeave = () => {
    setAircraftTilt({ rotX: 0, rotY: 0 });
  };

  const livePos = getBezierPoint(progress);
  const activeArcPath = getSubCurvePath(progress);
  const pctComplete = Math.round(progress * 100);
  const distanceKm = Math.round(progress * TOTAL_DISTANCE_KM);
  const remainingMins = Math.max(0, Math.round((1 - progress) * TOTAL_FLIGHT_MINS));
  const remH = String(Math.floor(remainingMins / 60)).padStart(2, '0');
  const remM = String(remainingMins % 60).padStart(2, '0');
  const flightLevel = `FL${Math.round(altitude / 100)}`;

  return (
    <div className="min-h-screen bg-[#080B11] text-slate-100 flex flex-col">
      {/* Top Flight Detail Bar */}
      <header className="sticky top-0 z-40 w-full bg-[#080B11]/95 backdrop-blur-md border-b border-slate-800/80">
        <div className="max-w-[1400px] mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              to="/live-flights"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#101622] hover:bg-[#172133] border border-slate-800 text-xs font-semibold text-slate-200 transition-colors shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Flight Board
            </Link>

            <span className="font-mono font-bold text-lg text-white tracking-tight shrink-0">
              {displayFlightCode}
            </span>

            <span className="px-2.5 py-1 rounded-lg bg-[#0C2136] border border-sky-500/30 font-mono text-xs font-bold text-[#38BDF8] shrink-0">
              LHR {'\u2192'} DXB
            </span>

            <span className="hidden lg:inline text-xs text-slate-400 truncate">
              London Heathrow {'\u2192'} Dubai International
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/35 font-mono text-xs font-semibold text-amber-400">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
              BOARDING {'\u2022'} Gate B18
            </span>

            <button
              type="button"
              onClick={handleToggleAlerts}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                alertsEnabled
                  ? 'bg-emerald-500/15 border border-emerald-500/40 text-emerald-400'
                  : 'bg-[#38BDF8] hover:bg-[#0EA5E9] text-[#080B11] shadow-[0_0_18px_rgba(56,189,248,0.25)]'
              }`}
            >
              {alertsEnabled ? (
                <>
                  <Check className="w-4 h-4" />
                  Alerts Active
                </>
              ) : (
                <>
                  <BellRing className="w-4 h-4" />
                  Track Live / Turn on Alerts
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1400px] w-full mx-auto px-6 py-6 pb-16 flex-1">
        {/* Upper Split Grid */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left (8 cols): Real-Time Live Flight Progress Map */}
          <GlassCard className="lg:col-span-8 p-6 flex flex-col justify-between">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2.5">
                  <h1 className="font-display font-bold text-lg text-white tracking-tight">
                    Live Flight Progress Map
                  </h1>
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 font-mono text-[10px] font-bold text-emerald-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    ADS-B LIVE
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Great-circle telemetry arc {'\u2022'} ADS-B &amp; Eurocontrol feed active
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#0C2136] border border-sky-500/30 font-mono text-[11px] font-bold text-[#38BDF8] tabular-nums">
                {pctComplete}% ROUTE COMPLETE
              </span>
            </div>

            {/* Real-Time Animated Great-Circle Telemetry SVG Stage */}
            <div className="relative my-5 rounded-xl bg-[#070B12] border border-slate-800/70 h-[250px] sm:h-[270px] overflow-hidden flex items-center justify-center">
              {/* Subtle Radar Horizontal Scan Beam */}
              <motion.div
                animate={{ x: ['-100%', '220%'] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
                className="pointer-events-none absolute inset-y-0 w-32 bg-gradient-to-r from-transparent via-[#38BDF8]/8 to-transparent"
              />

              <svg
                viewBox="0 0 720 260"
                className="w-full h-full relative z-10"
                preserveAspectRatio="xMidYMid meet"
              >
                <defs>
                  <linearGradient id="corridorGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.18" />
                    <stop offset="50%" stopColor="#1E293B" stopOpacity="0.18" />
                    <stop offset="100%" stopColor="#22C55E" stopOpacity="0.16" />
                  </linearGradient>
                  <filter id="cyanGlow" x="-40%" y="-40%" width="180%" height="180%">
                    <feGaussianBlur stdDeviation="4" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Subtle Coordinate Grid */}
                {[52, 104, 156, 208].map((y) => (
                  <line
                    key={y}
                    x1="40"
                    y1={y}
                    x2="680"
                    y2={y}
                    stroke="#1E293B"
                    strokeOpacity="0.35"
                    strokeWidth="1"
                  />
                ))}
                {[120, 240, 360, 480, 600].map((x) => (
                  <line
                    key={x}
                    x1={x}
                    y1="24"
                    x2={x}
                    y2="236"
                    stroke="#1E293B"
                    strokeOpacity="0.35"
                    strokeWidth="1"
                  />
                ))}

                {/* Stylized Geographic Corridor Silhouette */}
                <path
                  d="M110 88 Q230 62 340 105 Q460 135 595 190 L570 218 Q440 175 320 148 Q200 132 135 122 Z"
                  fill="url(#corridorGrad)"
                  stroke="#334155"
                  strokeOpacity="0.45"
                  strokeWidth="1"
                />

                {/* Full Great-Circle Dashed Path (LHR -> DXB) */}
                <path
                  d={`M${P0.x} ${P0.y} Q${P1.x} ${P1.y} ${P2.x} ${P2.y}`}
                  fill="none"
                  stroke="#475569"
                  strokeWidth="1.6"
                  strokeDasharray="4 5"
                />

                {/* Live Growing Active Arc (0 -> progress) */}
                <path
                  d={activeArcPath}
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="3"
                  strokeLinecap="round"
                  filter="url(#cyanGlow)"
                />

                {/* Origin Node: LHR */}
                <circle cx={P0.x} cy={P0.y} r="10" fill="#38BDF8" opacity="0.18" />
                <circle cx={P0.x} cy={P0.y} r="4.5" fill="#38BDF8" />
                <text
                  x={P0.x}
                  y={P0.y + 24}
                  textAnchor="middle"
                  fill="#F8FAFC"
                  fontSize="11"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="700"
                >
                  LHR
                </text>
                <text
                  x={P0.x}
                  y={P0.y + 38}
                  textAnchor="middle"
                  fill="#94A3B8"
                  fontSize="9.5"
                  fontFamily="Inter, sans-serif"
                >
                  London · T3
                </text>

                {/* Live Moving Aircraft Beacon + Expanding Radar Ping */}
                <g transform={`translate(${livePos.x.toFixed(1)}, ${livePos.y.toFixed(1)})`}>
                  <motion.circle
                    cx="0"
                    cy="0"
                    r="12"
                    fill="none"
                    stroke="#38BDF8"
                    strokeWidth="1.5"
                    animate={{ r: [8, 24], opacity: [0.85, 0] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
                  />
                  <circle cx="0" cy="0" r="10" fill="#38BDF8" opacity="0.22" />

                  {/* Heading-Aligned Sleek Aircraft Silhouette */}
                  <g transform={`rotate(${livePos.angleDeg.toFixed(1)})`} filter="url(#cyanGlow)">
                    <path
                      d="M10 0 L2 -2.2 L-4 -9 L-6.5 -9 L-3.2 -2 L-8.5 -1.4 L-10.5 -4.2 L-12 -4.2 L-10.5 0 L-12 4.2 L-10.5 4.2 L-8.5 1.4 L-3.2 2 L-6.5 9 L-4 9 L2 2.2 Z"
                      fill="#E0F2FE"
                    />
                  </g>

                  {/* Live Callout Tag */}
                  <text
                    x="0"
                    y="-22"
                    textAnchor="middle"
                    fill="#38BDF8"
                    fontSize="10"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight="700"
                  >
                    {displayFlightCode} · {flightLevel}
                  </text>
                </g>

                {/* Destination Node: DXB */}
                <circle cx={P2.x} cy={P2.y} r="10" fill="#22C55E" opacity="0.2" />
                <circle cx={P2.x} cy={P2.y} r="4.5" fill="#22C55E" />
                <text
                  x={P2.x}
                  y={P2.y + 24}
                  textAnchor="middle"
                  fill="#F8FAFC"
                  fontSize="11"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="700"
                >
                  DXB
                </text>
                <text
                  x={P2.x}
                  y={P2.y + 38}
                  textAnchor="middle"
                  fill="#94A3B8"
                  fontSize="9.5"
                  fontFamily="Inter, sans-serif"
                >
                  Dubai · T3
                </text>
              </svg>
            </div>

            {/* Bottom 4 Live-Updating Telemetry Stat Boxes */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl bg-[#0A0F18] border border-slate-800/80 p-3.5">
                <p className="font-mono text-[10px] tracking-widest text-slate-400 uppercase">
                  DISTANCE TRAVELED
                </p>
                <p className="font-mono text-sm font-bold text-white mt-1.5 tabular-nums">
                  {distanceKm.toLocaleString()} <span className="text-slate-500">/</span> 5,495 km
                </p>
              </div>
              <div className="rounded-xl bg-[#0A0F18] border border-slate-800/80 p-3.5">
                <p className="font-mono text-[10px] tracking-widest text-slate-400 uppercase">
                  REMAINING TIME
                </p>
                <p className="font-mono text-sm font-bold text-[#38BDF8] mt-1.5 tabular-nums">
                  {remH}h {remM}m
                </p>
              </div>
              <div className="rounded-xl bg-[#0A0F18] border border-slate-800/80 p-3.5">
                <p className="font-mono text-[10px] tracking-widest text-slate-400 uppercase">
                  GROUND SPEED
                </p>
                <p className="font-mono text-sm font-bold text-white mt-1.5 tabular-nums">
                  {groundSpeed} km/h
                </p>
              </div>
              <div className="rounded-xl bg-[#0A0F18] border border-slate-800/80 p-3.5">
                <p className="font-mono text-[10px] tracking-widest text-slate-400 uppercase">
                  ALTITUDE
                </p>
                <p className="font-mono text-sm font-bold text-emerald-400 mt-1.5 tabular-nums">
                  {altitude.toLocaleString()} ft
                </p>
              </div>
            </div>
          </GlassCard>

          {/* Right (4 cols): Telemetry & Animated Aircraft Stack */}
          <div className="lg:col-span-4 flex flex-col gap-4">
            {/* Departure STD/ETD */}
            <GlassCard className="p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#0C2136] border border-sky-500/25 flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4 text-[#38BDF8]" />
                </div>
                <div>
                  <p className="font-mono text-[10px] tracking-widest text-slate-400 uppercase">
                    DEPARTURE (STD / ETD)
                  </p>
                  <p className="font-mono text-sm font-bold text-white mt-0.5">
                    14:35 {'\u2192'} 14:40 GMT
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-md bg-amber-500/15 border border-amber-500/35 font-mono text-[10px] font-bold text-amber-400 shrink-0">
                +5 MIN
              </span>
            </GlassCard>

            {/* Aircraft Type Card with Live Studio Motions, Scan Beam & Strobes */}
            <GlassCard className="p-4 flex-1 flex flex-col justify-between">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-mono text-[10px] tracking-widest text-slate-400 uppercase flex items-center gap-1.5">
                    <Plane className="w-3.5 h-3.5 text-[#38BDF8] -rotate-45" />
                    AIRCRAFT TYPE
                  </p>
                  <h2 className="font-display font-bold text-base text-white mt-1">
                    Boeing 787-9 Dreamliner
                  </h2>
                </div>
                <span className="font-mono text-[11px] font-semibold text-slate-400">G-ZBLA</span>
              </div>

              <div
                onMouseMove={handleAircraftMove}
                onMouseLeave={handleAircraftLeave}
                style={{ perspective: '900px' }}
                className="relative mt-3 rounded-xl overflow-hidden bg-[#0B0F17] border border-slate-800/80 h-40 flex items-center justify-center cursor-crosshair"
              >
                <motion.div
                  animate={{
                    rotateX: aircraftTilt.rotX,
                    rotateY: aircraftTilt.rotY,
                  }}
                  transition={{ type: 'spring', stiffness: 120, damping: 18 }}
                  className="relative w-full h-full flex items-center justify-center"
                >
                  <motion.div
                    animate={{ y: [-2, 2.5, -2], scale: [1, 1.02, 1] }}
                    transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
                    className="relative w-full h-full"
                  >
                    <img
                      src="/images/boeing-787-9.jpg"
                      alt="Boeing 787-9 Dreamliner"
                      className="w-full h-full object-cover select-none pointer-events-none"
                    />

                    {/* Subtle Diagnostic Cyan Scan Sweep */}
                    <motion.div
                      animate={{ x: ['-120%', '220%'] }}
                      transition={{
                        duration: 4,
                        repeat: Infinity,
                        repeatDelay: 2.5,
                        ease: 'easeInOut',
                      }}
                      className="pointer-events-none absolute inset-y-0 w-16 bg-gradient-to-r from-transparent via-[#38BDF8]/15 to-transparent skew-x-[-18deg]"
                    />

                    {/* Left Wingtip Double-Flash Strobe */}
                    <motion.span
                      animate={{
                        opacity: [0, 0, 1, 0, 0.9, 0, 0, 0],
                        scale: [0.6, 0.6, 1.4, 0.7, 1.25, 0.6, 0.6, 0.6],
                      }}
                      transition={{
                        duration: 2.4,
                        repeat: Infinity,
                        times: [0, 0.08, 0.12, 0.16, 0.2, 0.25, 0.6, 1],
                      }}
                      className="pointer-events-none absolute top-[57%] left-[8.5%] w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_10px_3px_rgba(186,230,253,0.95)]"
                    />

                    {/* Belly Red Anti-Collision Beacon */}
                    <motion.span
                      animate={{
                        opacity: [0.1, 0.95, 0.1, 0.1],
                        scale: [0.7, 1.35, 0.7, 0.7],
                      }}
                      transition={{
                        duration: 1.9,
                        repeat: Infinity,
                        delay: 0.6,
                        ease: 'easeInOut',
                      }}
                      className="pointer-events-none absolute top-[69%] left-[44%] w-1.5 h-1.5 rounded-full bg-red-400 shadow-[0_0_10px_3px_rgba(248,113,113,0.9)]"
                    />
                  </motion.div>
                </motion.div>
              </div>
            </GlassCard>

            {/* Walk From Security */}
            <GlassCard className="p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#0C2136] border border-sky-500/25 flex items-center justify-center shrink-0">
                  <Footprints className="w-4 h-4 text-[#38BDF8]" />
                </div>
                <div>
                  <p className="font-mono text-[10px] tracking-widest text-slate-400 uppercase">
                    WALK FROM SECURITY
                  </p>
                  <p className="text-xs font-semibold text-white mt-0.5">
                    7 mins (540 m to B18)
                  </p>
                </div>
              </div>
              <span className="font-mono text-xs font-bold text-[#38BDF8] shrink-0">7 MIN</span>
            </GlassCard>

            {/* Terminal & Baggage Mini Row */}
            <div className="grid grid-cols-2 gap-4">
              <GlassCard className="p-4">
                <p className="font-mono text-[10px] tracking-widest text-slate-400 uppercase flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-[#38BDF8]" />
                  TERMINAL
                </p>
                <p className="font-display font-bold text-base text-white mt-1.5">Terminal T3</p>
              </GlassCard>

              <Link to="/baggage" className="block group">
                <GlassCard className="p-4 h-full transition-colors group-hover:border-sky-500/40">
                  <p className="font-mono text-[10px] tracking-widest text-slate-400 uppercase flex items-center gap-1.5">
                    <Luggage className="w-3.5 h-3.5 text-[#38BDF8]" />
                    BAGGAGE
                  </p>
                  <p className="font-mono font-bold text-base text-[#38BDF8] mt-1.5">Carousel 5</p>
                </GlassCard>
              </Link>
            </div>
          </div>
        </section>

        {/* Bottom 3-Column Section */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-5">
          {/* Airport Weather (4 cols) */}
          <GlassCard className="lg:col-span-4 p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-base text-white">Airport Weather</h2>
              <span className="font-mono text-[10px] font-semibold tracking-widest text-slate-400 uppercase">
                METAR LIVE
              </span>
            </div>

            <div className="mt-4 space-y-3">
              <div className="rounded-xl bg-[#0A101B] border border-slate-800/80 p-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Cloud className="w-5 h-5 text-[#38BDF8] shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-white">LHR {'\u2022'} Departure</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Overcast {'\u2022'} Wind 14 kt SW</p>
                  </div>
                </div>
                <span className="font-mono text-lg font-bold text-white">9°C</span>
              </div>

              <div className="rounded-xl bg-[#0A101B] border border-slate-800/80 p-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Sun className="w-5 h-5 text-amber-400 shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-white">DXB {'\u2022'} Arrival</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Clear Sky {'\u2022'} Wind 8 kt NW</p>
                  </div>
                </div>
                <span className="font-mono text-lg font-bold text-amber-400">26°C</span>
              </div>
            </div>
          </GlassCard>

          {/* Flight Milestone Timeline (5 cols) */}
          <GlassCard className="lg:col-span-5 p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-base text-white">
                Flight Milestone Timeline
              </h2>
              <span className="font-mono text-[10px] font-bold tracking-widest text-amber-400 uppercase">
                STAGE 3 OF 6
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3">
              {MILESTONES.map((m) => (
                <div
                  key={m.label}
                  className={`rounded-xl border p-3.5 ${
                    m.state === 'done'
                      ? 'bg-emerald-500/10 border-emerald-500/30'
                      : m.state === 'active'
                        ? 'bg-amber-500/10 border-amber-500/50'
                        : 'bg-[#0A101B] border-slate-800/80'
                  }`}
                >
                  <p
                    className={`font-mono text-[10px] font-bold ${
                      m.state === 'done'
                        ? 'text-emerald-400'
                        : m.state === 'active'
                          ? 'text-amber-400'
                          : 'text-slate-500'
                    }`}
                  >
                    {m.time}
                  </p>
                  <p
                    className={`text-xs font-semibold mt-1.5 ${
                      m.state === 'pending' ? 'text-slate-400' : 'text-white'
                    }`}
                  >
                    {m.label}
                  </p>
                </div>
              ))}
            </div>
          </GlassCard>

          {/* Boarding Ticker (3 cols) */}
          <GlassCard className="lg:col-span-3 p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-base text-white">Boarding Ticker</h2>
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            </div>

            <div className="mt-4 space-y-3">
              <div className="rounded-xl bg-amber-500/5 border border-amber-500/35 p-3.5">
                <p className="font-mono text-[10px] font-bold tracking-wider text-amber-400 uppercase">
                  GATE B18 ANNOUNCEMENT
                </p>
                <p className="text-xs text-slate-200 leading-relaxed mt-1.5">
                  Zones 1 &amp; 2 now boarding. Business &amp; SkyTier Gold guests please use
                  Priority Lane A.
                </p>
              </div>

              <div className="rounded-xl bg-[#0A101B] border border-slate-800/80 p-3.5">
                <p className="font-mono text-[10px] font-bold tracking-wider text-[#38BDF8] uppercase">
                  OPERATIONAL NOTICE
                </p>
                <p className="text-xs text-slate-400 leading-relaxed mt-1.5">
                  Favorable tailwinds over Eastern Europe; arrival in Dubai expected on schedule.
                </p>
              </div>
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
