import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Plane,
  RotateCcw,
  RotateCw,
  Search,
  ZoomIn,
  ZoomOut,
  RefreshCw,
} from 'lucide-react';
import Navbar from '@/components/layout/Navbar';

type LevelId = 'arrivals' | 'departures';

interface WayfinderDestination {
  id: string;
  label: string;
  subtitle: string;
  level: LevelId;
  walkMinutes: number;
  distanceMeters: number;
  steps: string[];
  pinPos: { top: string; left: string };
  pinTone: 'sky' | 'emerald' | 'amber' | 'white';
  isChip?: boolean;
}

const DESTINATIONS: WayfinderDestination[] = [
  {
    id: 'gate-a14',
    label: 'Gate A14',
    subtitle: 'Boarding Gates A1–A20',
    level: 'departures',
    walkMinutes: 7,
    distanceMeters: 480,
    steps: [
      'Clear Security Checkpoint B (6 min queue)',
      'Follow sky-blue walkway through Duty-Free Atrium',
      'Turn left at SkyClub Lounge toward Gates A1–A20',
    ],
    pinPos: { top: '76%', left: '71%' },
    pinTone: 'sky',
    isChip: true,
  },
  {
    id: 'skyclub-lounge',
    label: 'SkyClub Lounge',
    subtitle: 'Mezzanine North · Concourse B',
    level: 'departures',
    walkMinutes: 4,
    distanceMeters: 260,
    steps: [
      'Clear Security Checkpoint B (6 min queue)',
      'Take panoramic elevator to Level 2 Mezzanine',
      'Enter SkyClub Lounge on the right overlooking Apron North',
    ],
    pinPos: { top: '41%', left: '83%' },
    pinTone: 'emerald',
    isChip: true,
  },
  {
    id: 'duty-free',
    label: 'Duty-Free',
    subtitle: 'Central Atrium Retail Plaza',
    level: 'departures',
    walkMinutes: 3,
    distanceMeters: 190,
    steps: [
      'Exit Security Checkpoint B directly into Central Atrium',
      'Follow the illuminated sky-blue concourse spine',
      'Duty-Free Plaza spans both sides of the main walkway',
    ],
    pinPos: { top: '63%', left: '57%' },
    pinTone: 'white',
    isChip: true,
  },
  {
    id: 'checkin-counters',
    label: 'Check-In Counters',
    subtitle: 'Desks 1–64 · Departures Hall',
    level: 'departures',
    walkMinutes: 2,
    distanceMeters: 110,
    steps: [
      'Enter through Terminal 2 Glass Atrium Main Doors',
      'Automated bag-drop kiosks are located on the left',
      'Priority desks 1–12 are straight ahead under the arch',
    ],
    pinPos: { top: '31%', left: '43%' },
    pinTone: 'sky',
  },
  {
    id: 'security',
    label: 'Security',
    subtitle: 'Checkpoint B · 18 Biometric Lanes',
    level: 'departures',
    walkMinutes: 2,
    distanceMeters: 140,
    steps: [
      'Scan digital boarding pass at the automated e-Gates',
      'Fast Track lanes 1–4 are on the left side',
      'Standard biometric lanes 5–18 average 6 min wait',
    ],
    pinPos: { top: '42%', left: '55%' },
    pinTone: 'emerald',
  },
  {
    id: 'immigration',
    label: 'Immigration',
    subtitle: 'Passport Control · Non-Schengen',
    level: 'departures',
    walkMinutes: 5,
    distanceMeters: 310,
    steps: [
      'Proceed past Duty-Free Atrium toward Concourse E',
      'Automated e-Passport gates open for biometric passports',
      'Manual inspection desks available on the far right',
    ],
    pinPos: { top: '54%', left: '48%' },
    pinTone: 'amber',
  },
  {
    id: 'baggage-claim',
    label: 'Baggage Claim',
    subtitle: 'Carousels 10–28 · Arrivals Hall',
    level: 'arrivals',
    walkMinutes: 5,
    distanceMeters: 340,
    steps: [
      'Disembark at Concourse B and follow Arrivals signage',
      'Clear Automated Passport Control on Level 1',
      'Proceed down escalators to Carousels 10–28',
    ],
    pinPos: { top: '63%', left: '57%' },
    pinTone: 'sky',
    isChip: true,
  },
  {
    id: 'customs',
    label: 'Customs & Exit',
    subtitle: 'Green / Red Channel · Ground Transport',
    level: 'arrivals',
    walkMinutes: 6,
    distanceMeters: 420,
    steps: [
      'Collect checked luggage from your assigned carousel',
      'Proceed through Green Channel (Nothing to Declare)',
      'Direct access to Rail Station, Taxis, and Arrivals Lounge',
    ],
    pinPos: { top: '54%', left: '48%' },
    pinTone: 'amber',
    isChip: true,
  },
];

const PIN_STYLES: Record<WayfinderDestination['pinTone'], { pill: string; dot: string }> = {
  sky: {
    pill: 'bg-[#0B111C]/90 border-sky-500/40 text-[#38BDF8] hover:border-sky-400',
    dot: 'bg-[#38BDF8]',
  },
  emerald: {
    pill: 'bg-[#0B111C]/90 border-emerald-500/40 text-emerald-400 hover:border-emerald-400',
    dot: 'bg-emerald-400',
  },
  amber: {
    pill: 'bg-[#0B111C]/90 border-amber-500/40 text-amber-400 hover:border-amber-400',
    dot: 'bg-amber-400',
  },
  white: {
    pill: 'bg-[#0B111C]/90 border-slate-600/80 text-white hover:border-slate-400',
    dot: 'bg-white',
  },
};

const ACTIVE_WAYFINDER_PATHS: Record<string, string> = {
  'gate-a14': 'M425 182 L495 225 L540 258 L480 308 L545 352 L645 408 L710 428',
  'skyclub-lounge': 'M425 182 L495 225 L545 256 L640 245 L755 232 L825 228',
  'duty-free': 'M425 182 L495 225 L540 258 L485 305 L568 352',
  'checkin-counters': 'M335 245 L390 212 L430 180',
  security: 'M395 205 L465 232 L545 245',
  immigration: 'M425 182 L495 225 L540 258 L480 302',
  'baggage-claim': 'M710 420 L620 380 L555 348',
  customs: 'M560 350 L515 325 L480 302',
};

const PASSENGER_FLOWS = [
  { path: 'M375 215 L445 252 L515 292 L580 330', dur: '11s', delay: '0s', color: '#E0F2FE' },
  { path: 'M580 330 L515 292 L445 252 L375 215', dur: '13s', delay: '-4s', color: '#BAE6FD' },
  { path: 'M430 185 L495 220 L565 255 L635 288', dur: '10s', delay: '-2s', color: '#FDE68A' },
  { path: 'M635 288 L565 255 L495 220 L430 185', dur: '12s', delay: '-6s', color: '#E0F2FE' },
  { path: 'M345 315 L420 278 L495 240 L555 212', dur: '9.5s', delay: '-1s', color: '#38BDF8' },
  { path: 'M555 212 L495 240 L420 278 L345 315', dur: '11.5s', delay: '-5s', color: '#E0F2FE' },
  { path: 'M385 365 L455 332 L525 298 L590 265', dur: '10.5s', delay: '-3s', color: '#BAE6FD' },
  { path: 'M530 335 L585 368 L640 398', dur: '7.5s', delay: '-2s', color: '#38BDF8' },
  { path: 'M640 398 L585 368 L530 335', dur: '8.5s', delay: '-5s', color: '#FDE68A' },
  { path: 'M615 285 L680 315 L735 338', dur: '8s', delay: '-1.5s', color: '#34D399' },
  { path: 'M410 385 L465 415 L515 442', dur: '7s', delay: '-3.5s', color: '#E0F2FE' },
  { path: 'M470 250 L520 278 L565 305', dur: '6.5s', delay: '-4.2s', color: '#38BDF8' },
];

const JETBRIDGE_FLOWS = [
  { path: 'M442 404 L488 432', delay: '0s' },
  { path: 'M562 338 L612 365', delay: '-0.8s' },
  { path: 'M678 274 L730 302', delay: '-1.5s' },
];

export default function TerminalMapPage() {
  const [level, setLevel] = useState<LevelId>('departures');
  const [selectedId, setSelectedId] = useState<string>('gate-a14');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [zoom, setZoom] = useState<number>(1);
  const [rotation, setRotation] = useState<number>(0);

  const levelDestinations = useMemo(
    () => DESTINATIONS.filter((d) => d.level === level),
    [level]
  );

  const quickChips = useMemo(
    () => levelDestinations.filter((d) => d.isChip),
    [levelDestinations]
  );

  const selectedDestination = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      const match = DESTINATIONS.find(
        (d) =>
          d.label.toLowerCase().includes(q) || d.subtitle.toLowerCase().includes(q)
      );
      if (match) return match;
    }
    return (
      DESTINATIONS.find((d) => d.id === selectedId) ??
      levelDestinations[0] ??
      DESTINATIONS[0]
    );
  }, [selectedId, searchQuery, levelDestinations]);

  const activeRoutePath =
    ACTIVE_WAYFINDER_PATHS[selectedDestination.id] ?? ACTIVE_WAYFINDER_PATHS['gate-a14'];

  const handleLevelChange = (nextLevel: LevelId) => {
    setLevel(nextLevel);
    setSearchQuery('');
    const first = DESTINATIONS.find((d) => d.level === nextLevel);
    if (first) setSelectedId(first.id);
  };

  const handleResetView = () => {
    setZoom(1);
    setRotation(0);
  };

  return (
    <div className="min-h-screen bg-[#080B11] text-slate-100 flex flex-col">
      <Navbar variant="home" />

      {/* Full-Height Interactive 3D Terminal Stage */}
      <main className="relative flex-1 w-full overflow-hidden bg-[#080B11] min-h-[calc(100vh-4rem)]">
        {/* Interactive Isometric Terminal Canvas */}
        <div
          className="absolute inset-0 flex items-center justify-center transition-transform duration-500 ease-out"
          style={{
            transform: `scale(${zoom}) rotate(${rotation}deg)`,
          }}
        >
          <img
            src="/images/terminal-3d-cutaway.jpg"
            alt="AeroHub 3D Isometric Terminal Explorer"
            className="w-full h-full object-cover object-center opacity-90 select-none pointer-events-none"
          />

          {/* Live Digital Twin SVG Layer: Wayfinding, Walking Passengers, Jet-Bridges & Docked Beacons */}
          <svg
            viewBox="0 0 1000 560"
            preserveAspectRatio="xMidYMid slice"
            className="absolute inset-0 w-full h-full pointer-events-none"
          >
            <defs>
              <filter id="twinGlow" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* 1. Active Glowing Wayfinding Route Path */}
            <path
              d={activeRoutePath}
              fill="none"
              stroke="#38BDF8"
              strokeWidth="4.5"
              strokeOpacity="0.22"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <motion.path
              key={selectedDestination.id}
              d={activeRoutePath}
              fill="none"
              stroke="#38BDF8"
              strokeWidth="2.4"
              strokeDasharray="7 6"
              strokeLinecap="round"
              strokeLinejoin="round"
              filter="url(#twinGlow)"
              initial={{ strokeDashoffset: 52 }}
              animate={{ strokeDashoffset: 0 }}
              transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }}
            />

            {/* Moving Wayfinder Walker Pulse */}
            <g filter="url(#twinGlow)">
              <circle r="5.5" fill="#38BDF8" opacity="0.35">
                <animateMotion dur="5.5s" repeatCount="indefinite" path={activeRoutePath} />
              </circle>
              <circle r="2.8" fill="#F8FAFC">
                <animateMotion dur="5.5s" repeatCount="indefinite" path={activeRoutePath} />
              </circle>
            </g>

            {/* 2. Live Walking Passenger Flows Across Concourse */}
            {PASSENGER_FLOWS.map((flow, idx) => (
              <g key={idx}>
                <circle r="2.1" fill={flow.color} opacity="0.9">
                  <animateMotion
                    dur={flow.dur}
                    begin={flow.delay}
                    repeatCount="indefinite"
                    path={flow.path}
                  />
                </circle>
                <circle r="4.2" fill={flow.color} opacity="0.22">
                  <animateMotion
                    dur={flow.dur}
                    begin={flow.delay}
                    repeatCount="indefinite"
                    path={flow.path}
                  />
                </circle>
              </g>
            ))}

            {/* 3. Live Boarding Jet-Bridge Passenger Pulses */}
            {JETBRIDGE_FLOWS.map((jb, i) => (
              <g key={i} filter="url(#twinGlow)">
                <circle r="2.4" fill="#38BDF8">
                  <animateMotion dur="2.4s" begin={jb.delay} repeatCount="indefinite" path={jb.path} />
                </circle>
              </g>
            ))}

            {/* 4. Live Strobe & Anti-Collision Beacons on Docked Widebodies */}
            {[
              { x: 525, y: 452, color: '#F87171', dur: '1.9s' },
              { x: 645, y: 382, color: '#38BDF8', dur: '2.2s' },
              { x: 762, y: 318, color: '#F87171', dur: '2.1s' },
              { x: 718, y: 344, color: '#E0F2FE', dur: '2.5s' },
            ].map((b, i) => (
              <g key={i}>
                <circle cx={b.x} cy={b.y} r="2.2" fill={b.color}>
                  <animate attributeName="opacity" values="0.1;1;0.1" dur={b.dur} repeatCount="indefinite" />
                </circle>
                <circle cx={b.x} cy={b.y} r="6.5" fill={b.color} opacity="0.25">
                  <animate attributeName="r" values="2;9;2" dur={b.dur} repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.4;0;0.4" dur={b.dur} repeatCount="indefinite" />
                </circle>
              </g>
            ))}
          </svg>

          {/* Subtle Dark Radial Vignette */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(ellipse at 58% 52%, rgba(8,11,17,0.08) 0%, rgba(8,11,17,0.52) 68%, rgba(8,11,17,0.92) 100%)',
            }}
          />

          {/* Interactive Floating Map Pins */}
          <div className="absolute inset-0 pointer-events-none">
            {levelDestinations.map((dest) => {
              const isSelected = dest.id === selectedDestination.id;
              const isGatePill = dest.id === 'gate-a14';
              const tone = PIN_STYLES[dest.pinTone];

              return (
                <button
                  key={dest.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(dest.id);
                    setSearchQuery('');
                  }}
                  style={{
                    top: dest.pinPos.top,
                    left: dest.pinPos.left,
                    transform: `translate(-50%, -50%) rotate(${-rotation}deg)`,
                  }}
                  className={`pointer-events-auto absolute inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium backdrop-blur-md transition-all shadow-[0_8px_24px_rgba(0,0,0,0.55)] ${
                    isGatePill || isSelected
                      ? 'bg-[#38BDF8] text-[#080B11] font-semibold border border-sky-300/60 shadow-[0_0_22px_rgba(56,189,248,0.45)] scale-105'
                      : `border ${tone.pill}`
                  }`}
                >
                  {isGatePill ? (
                    <Plane className="w-3.5 h-3.5 -rotate-45" />
                  ) : (
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isSelected ? 'bg-[#080B11]' : tone.dot
                      }`}
                    />
                  )}
                  <span className="whitespace-nowrap">
                    {isGatePill ? 'Boarding Gates A1–A20' : dest.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Left Floating Overlay: Terminal Wayfinder */}
        <aside className="relative lg:absolute lg:top-6 lg:left-6 z-20 m-4 lg:m-0 w-auto lg:w-[340px] rounded-2xl bg-[#0B111D]/92 backdrop-blur-xl border border-slate-800/90 p-5 shadow-[0_20px_50px_rgba(0,0,0,0.65)]">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] font-bold tracking-widest text-[#38BDF8] uppercase">
              3D TERMINAL EXPLORER
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 font-mono text-[10px] font-semibold text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              SECURITY 06 MIN
            </span>
          </div>

          <h1 className="font-display font-bold text-xl text-white tracking-tight mt-2">
            Terminal Wayfinder
          </h1>

          {/* Level Switcher */}
          <div className="mt-4 p-1 rounded-xl bg-[#070A10] border border-slate-800 grid grid-cols-2 gap-1">
            <button
              type="button"
              onClick={() => handleLevelChange('arrivals')}
              className={`px-3 py-2 rounded-lg text-xs font-medium leading-tight transition-all ${
                level === 'arrivals'
                  ? 'bg-[#38BDF8] text-[#080B11] font-semibold shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Level 1 — Arrivals
            </button>
            <button
              type="button"
              onClick={() => handleLevelChange('departures')}
              className={`px-3 py-2 rounded-lg text-xs font-medium leading-tight transition-all ${
                level === 'departures'
                  ? 'bg-[#38BDF8] text-[#080B11] font-semibold shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Level 2 — Departures
            </button>
          </div>

          {/* Gate / Lounge Search */}
          <div className="relative mt-3.5">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search gate (e.g. A14) or lounge..."
              className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#070A10] border border-slate-800 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-500/50 transition-colors"
            />
          </div>

          {/* Quick Destination Chips */}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {quickChips.map((chip) => {
              const active = chip.id === selectedDestination.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(chip.id);
                    setSearchQuery('');
                  }}
                  className={`px-3 py-1 rounded-lg text-[11px] font-medium border transition-colors ${
                    active
                      ? 'bg-[#102438] border-sky-500/40 text-[#38BDF8] font-semibold'
                      : 'bg-[#070A10] border-slate-800 text-slate-300 hover:text-white hover:border-slate-700'
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>

          {/* Walking Directions Panel */}
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedDestination.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="mt-4 rounded-xl bg-[#070A10]/95 border border-slate-800/90 p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-[10px] tracking-widest text-slate-400 uppercase">
                    WALKING DIRECTIONS
                  </p>
                  <p className="font-display font-bold text-sm text-white mt-1">
                    {selectedDestination.label}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {selectedDestination.subtitle}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-mono text-base font-bold text-[#38BDF8]">
                    {String(selectedDestination.walkMinutes).padStart(2, '0')} MIN
                  </p>
                  <p className="font-mono text-[11px] text-slate-400 mt-0.5">
                    {selectedDestination.distanceMeters} M
                  </p>
                </div>
              </div>

              <ol className="mt-4 space-y-2.5">
                {selectedDestination.steps.map((step, index) => (
                  <li
                    key={step}
                    className="flex items-start gap-2.5 text-xs text-slate-200 leading-relaxed"
                  >
                    <span className="w-5 h-5 rounded-full bg-[#102438] border border-sky-500/40 text-[#38BDF8] font-mono text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {index + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </motion.div>
          </AnimatePresence>
        </aside>

        {/* Top-Center Live Digital Twin Telemetry Pill */}
        <div className="hidden xl:inline-flex items-center gap-3 px-4 py-2 rounded-xl bg-[#0B111D]/90 backdrop-blur-md border border-slate-800/90 shadow-lg absolute top-6 left-1/2 -translate-x-1/2 z-20 font-mono text-[11px]">
          <span className="inline-flex items-center gap-1.5 text-emerald-400 font-bold">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            DIGITAL TWIN LIVE
          </span>
          <span className="h-3.5 w-px bg-slate-800" />
          <span className="text-slate-300">1,420 PAX FLOWING</span>
          <span className="h-3.5 w-px bg-slate-800" />
          <span className="text-[#38BDF8] font-semibold">3 GATES BOARDING</span>
        </div>

        {/* Top-Right Floating Camera Controls */}
        <div className="hidden sm:inline-flex items-center gap-1 p-1.5 rounded-xl bg-[#0B111D]/90 backdrop-blur-md border border-slate-800/90 shadow-lg absolute top-6 right-6 z-20">
          <button
            type="button"
            aria-label="Rotate left"
            onClick={() => setRotation((r) => r - 15)}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-300 hover:text-white hover:bg-slate-800/70 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Rotate right"
            onClick={() => setRotation((r) => r + 15)}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-300 hover:text-white hover:bg-slate-800/70 transition-colors"
          >
            <RotateCw className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Zoom in"
            onClick={() => setZoom((z) => Math.min(1.4, +(z + 0.12).toFixed(2)))}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-300 hover:text-white hover:bg-slate-800/70 transition-colors"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Zoom out"
            onClick={() => setZoom((z) => Math.max(0.85, +(z - 0.12).toFixed(2)))}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-300 hover:text-white hover:bg-slate-800/70 transition-colors"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="w-px h-5 bg-slate-800 mx-1" />
          <button
            type="button"
            onClick={handleResetView}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#102033] hover:bg-[#162C46] border border-sky-500/30 text-[#38BDF8] text-xs font-semibold transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>

        {/* Bottom-Right Floating Legend Pill */}
        <div className="hidden sm:inline-flex items-center gap-5 px-4 py-2.5 rounded-xl bg-[#0B111D]/90 backdrop-blur-md border border-slate-800/90 text-[11px] text-slate-300 shadow-lg absolute bottom-6 right-6 z-20">
          <span className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#38BDF8]" />
            Check-In &amp; Gates
          </span>
          <span className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            Security &amp; Lounges
          </span>
          <span className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            Immigration
          </span>
          <span className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-white" />
            Duty-Free
          </span>
        </div>
      </main>
    </div>
  );
}
