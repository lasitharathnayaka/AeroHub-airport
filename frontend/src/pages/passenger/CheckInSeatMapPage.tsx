import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, CheckCircle2, ChevronRight, Luggage, Minus, Plus } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import StatusBadge from '@/components/ui/StatusBadge';
import CountdownTimer from '@/components/ui/CountdownTimer';

type ViewMode = 'iso' | 'top';
type CabinClass = 'BUSINESS' | 'PREMIUM ECONOMY' | 'EXTRA LEGROOM' | 'ECONOMY';

interface CabinRow {
  row: number;
  groups: string[][];
}

interface CabinSection {
  id: string;
  title: string;
  config: string;
  accent: 'sky' | 'indigo' | 'amber';
  columnHeaders: string[][];
  rows: CabinRow[];
}

const CABIN_SECTIONS: CabinSection[] = [
  {
    id: 'business',
    title: 'BUSINESS SUITES · ROWS 1–4',
    config: '1–2–1 LIE-FLAT',
    accent: 'sky',
    columnHeaders: [['A'], ['D', 'E'], ['F']],
    rows: [1, 2, 3, 4].map((row) => ({ row, groups: [['A'], ['D', 'E'], ['F']] })),
  },
  {
    id: 'premium',
    title: 'PREMIUM ECONOMY · ROWS 6–8',
    config: '2–2–2 EXTRA RECLINE',
    accent: 'indigo',
    columnHeaders: [['A', 'B'], ['D', 'E'], ['G', 'H']],
    rows: [6, 7, 8].map((row) => ({ row, groups: [['A', 'B'], ['D', 'E'], ['G', 'H']] })),
  },
  {
    id: 'exit',
    title: 'EXTRA LEGROOM & EXIT ROW · ROW 10',
    config: '+18 CM PITCH',
    accent: 'amber',
    columnHeaders: [['A', 'B', 'C'], ['D', 'E', 'F']],
    rows: [{ row: 10, groups: [['A', 'B', 'C'], ['D', 'E', 'F']] }],
  },
  {
    id: 'economy',
    title: 'ECONOMY CABIN · ROWS 11–20',
    config: '3–3 CONFIGURATION',
    accent: 'sky',
    columnHeaders: [['A', 'B', 'C'], ['D', 'E', 'F']],
    rows: [11, 12, 13, 14, 15, 16, 17, 18, 19, 20].map((row) => ({
      row,
      groups: [['A', 'B', 'C'], ['D', 'E', 'F']],
    })),
  },
];

const OCCUPIED = new Set([
  '1A', '1F', '2D', '3E', '4A',
  '6B', '6G', '7D', '8A', '8H',
  '10B', '10E',
  '11C', '11D', '12A', '12B', '13E', '13F', '14C', '14D', '15B', '15E',
  '16A', '16F', '17C', '17D', '18B', '18E', '19A', '19D', '20C', '20F',
]);

function getCabinClass(seatId: string): CabinClass {
  const row = parseInt(seatId, 10);
  if (row <= 4) return 'BUSINESS';
  if (row <= 8) return 'PREMIUM ECONOMY';
  if (row === 10) return 'EXTRA LEGROOM';
  return 'ECONOMY';
}

function getSeatPosition(seatId: string): string {
  const letter = seatId.slice(-1);
  const cabin = getCabinClass(seatId);
  if (cabin === 'BUSINESS') {
    return letter === 'A' || letter === 'F' ? 'Window Suite' : 'Center Suite';
  }
  if (cabin === 'PREMIUM ECONOMY') {
    return letter === 'A' || letter === 'H' ? 'Window' : 'Aisle';
  }
  if (letter === 'A' || letter === 'F') return 'Window';
  if (letter === 'C' || letter === 'D') return 'Aisle';
  return 'Middle';
}

const STEPS = ['Verify Booking', 'Select Seat', 'Boarding Pass'];

export default function CheckInSeatMapPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const pnr = (searchParams.get('pnr') ?? '8X9K2P').toUpperCase();

  const [selectedSeat, setSelectedSeat] = useState<string>('14A');
  const [viewMode, setViewMode] = useState<ViewMode>('iso');
  const [zoom, setZoom] = useState<number>(1);
  const [confirmed, setConfirmed] = useState<boolean>(false);

  const currentStep = confirmed ? 3 : 2;
  const cabinClass = getCabinClass(selectedSeat);
  const baggage =
    cabinClass === 'BUSINESS'
      ? '2 × 32 KG + 2 × 7 KG'
      : cabinClass === 'PREMIUM ECONOMY'
        ? '2 × 28 KG + 7 KG'
        : '2 × 23 KG + 7 KG';


  const handleSeatClick = (seatId: string) => {
    if (OCCUPIED.has(seatId) || confirmed) return;
    setSelectedSeat(seatId);
  };

  const renderSeat = (seatId: string) => {
    const occupied = OCCUPIED.has(seatId);
    const selected = seatId === selectedSeat;
    const isExit = parseInt(seatId, 10) === 10;
    const isPremium = getCabinClass(seatId) === 'PREMIUM ECONOMY';

    let style =
      'bg-[#131C2D] border-slate-700/80 text-slate-100 hover:border-[#38BDF8] hover:bg-[#16263E] hover:text-white';
    let headrest = 'bg-slate-600/70';

    if (occupied) {
      style =
        'bg-[#090D16] border-slate-800/70 text-slate-600 cursor-not-allowed opacity-70';
      headrest = 'bg-slate-800/80';
    } else if (selected) {
      style =
        'bg-[#38BDF8] border-sky-300 text-[#080B11] shadow-[0_0_18px_rgba(56,189,248,0.55)]';
      headrest = 'bg-[#080B11]/35';
    } else if (isExit) {
      style =
        'bg-amber-500/10 border-amber-500/60 text-amber-300 hover:bg-amber-500/20 hover:border-amber-400';
      headrest = 'bg-amber-400/60';
    } else if (isPremium) {
      style =
        'bg-indigo-500/10 border-indigo-400/45 text-indigo-200 hover:bg-indigo-500/20 hover:border-indigo-300';
      headrest = 'bg-indigo-400/60';
    }

    const depth =
      viewMode === 'iso' && !occupied
        ? selected
          ? 'shadow-[0_3px_0_0_#0369A1,0_0_18px_rgba(56,189,248,0.55)] -translate-y-px'
          : isExit
            ? 'shadow-[0_3px_0_0_rgba(120,53,15,0.9)]'
            : 'shadow-[0_3px_0_0_#05080D]'
        : '';

    return (
      <motion.button
        key={seatId}
        type="button"
        disabled={occupied}
        whileHover={occupied ? undefined : { scale: 1.07 }}
        whileTap={occupied ? undefined : { scale: 0.95 }}
        onClick={() => handleSeatClick(seatId)}
        title={occupied ? `${seatId} · Occupied (Booked)` : `${seatId} · ${getSeatPosition(seatId)} · Available`}
        className={`relative w-10 h-10 sm:w-11 sm:h-11 rounded-lg border font-mono text-[10px] sm:text-[11px] font-bold transition-colors flex flex-col items-center justify-center ${style} ${depth}`}
      >
        {/* Subtle seat-back headrest bar */}
        <span className={`absolute top-1 left-2 right-2 h-[3px] rounded-full ${headrest}`} />
        <span className="mt-1 leading-none">{occupied ? '×' : seatId}</span>
      </motion.button>
    );
  };

  return (
    <div className="min-h-screen bg-[#080B11] text-slate-100 flex flex-col">
      <Navbar variant="home" />

      <main className="max-w-[1380px] w-full mx-auto px-6 py-7 pb-16 flex-1 flex flex-col gap-6">
        {/* Header + Stepper */}
        <section className="rounded-2xl bg-[#0D131F] border border-slate-800/80 px-6 py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div>
            <h1 className="font-display font-bold text-xl sm:text-2xl text-white tracking-tight">
              Online Check-In &amp; Seat Selection
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Select your preferred cabin position for SQ 469 before generating your digital
              boarding pass.
            </p>
          </div>

          <ol className="flex flex-wrap items-center gap-2 sm:gap-3">
            {STEPS.map((label, i) => {
              const step = i + 1;
              const done = step < currentStep;
              const active = step === currentStep;
              return (
                <li key={label} className="flex items-center gap-2 sm:gap-3">
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center font-mono text-xs font-bold border ${
                        done
                          ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400'
                          : active
                            ? 'bg-[#38BDF8] border-[#38BDF8] text-[#080B11]'
                            : 'bg-[#070A10] border-slate-700 text-slate-400'
                      }`}
                    >
                      {done ? <Check className="w-3.5 h-3.5" /> : step}
                    </span>
                    <span
                      className={`text-xs font-medium whitespace-nowrap ${
                        done ? 'text-emerald-400' : active ? 'text-[#38BDF8]' : 'text-slate-400'
                      }`}
                    >
                      {step}. {label}
                    </span>
                  </div>
                  {step < STEPS.length && <ChevronRight className="w-4 h-4 text-slate-600" />}
                </li>
              );
            })}
          </ol>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Seat Map Card */}
          <div className="lg:col-span-8 rounded-2xl bg-[#0D131F] border border-slate-800/80 p-5 sm:p-6">
            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] font-semibold tracking-widest text-[#38BDF8] uppercase">
                  AIRBUS A350-900 · CROSS-SECTION
                </p>
                <div className="flex flex-wrap items-center gap-4 mt-2 text-[11px] text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#151E2E] border border-slate-600" />
                    Available
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#38BDF8]" />
                    Selected
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded bg-[#090D16] border border-slate-800 text-[8px] text-slate-500 flex items-center justify-center font-mono">
                      ×
                    </span>
                    Occupied
                  </span>
                  <span className="flex items-center gap-1.5 text-amber-400">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500/20 border border-amber-500/70" />
                    Exit Row
                  </span>
                </div>
              </div>

              <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#070A10] border border-slate-800 self-start">
                {(
                  [
                    { id: 'iso', label: 'Isometric 3D' },
                    { id: 'top', label: 'Top-Down' },
                  ] as const
                ).map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setViewMode(v.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      viewMode === v.id
                        ? 'bg-[#38BDF8] text-[#080B11] font-semibold'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
                <span className="w-px h-4 bg-slate-800 mx-1" />
                <button
                  type="button"
                  aria-label="Zoom out"
                  onClick={() => setZoom((z) => Math.max(0.8, +(z - 0.1).toFixed(2)))}
                  className="w-7 h-7 rounded-md flex items-center justify-center text-slate-300 hover:text-white hover:bg-slate-800/60"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Zoom in"
                  onClick={() => setZoom((z) => Math.min(1.2, +(z + 0.1).toFixed(2)))}
                  className="w-7 h-7 rounded-md flex items-center justify-center text-slate-300 hover:text-white hover:bg-slate-800/60"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Cabin */}
            <div className="mt-5 rounded-2xl bg-[#080C14] border border-slate-800/80 p-4 sm:p-8 overflow-auto">
              <div
                style={{ zoom }}
                className="max-w-[560px] min-w-[420px] mx-auto rounded-[22px] bg-[#0D131F] border border-slate-700/60 px-4 sm:px-6 py-5 shadow-[0_24px_60px_rgba(0,0,0,0.55)] transition-transform duration-300 ease-out"
              >
                {CABIN_SECTIONS.map((section, sIdx) => (
                  <div
                    key={section.id}
                    className={sIdx > 0 ? 'mt-5 pt-4 border-t border-slate-800/80' : ''}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span
                        className={`font-mono text-[10px] font-bold tracking-wider ${
                          section.accent === 'amber'
                            ? 'text-amber-400'
                            : section.accent === 'indigo'
                              ? 'text-indigo-300'
                              : 'text-[#38BDF8]'
                        } ${section.id === 'economy' ? '!text-slate-300' : ''}`}
                      >
                        {section.title}
                      </span>
                      <span
                        className={`font-mono text-[10px] font-semibold tracking-wider ${
                          section.accent === 'amber'
                            ? 'text-amber-400'
                            : section.accent === 'indigo'
                              ? 'text-indigo-300'
                              : 'text-slate-400'
                        }`}
                      >
                        {section.config}
                      </span>
                    </div>

                    {/* Column Letter Headers */}
                    <div className="flex items-center justify-between mb-2">
                      {section.columnHeaders.map((group, gIdx) => (
                        <div key={gIdx} className="contents">
                          <div className="flex items-center gap-1.5">
                            {group.map((col) => (
                              <span
                                key={col}
                                className="w-10 sm:w-11 text-center font-mono text-[10px] font-semibold text-slate-500"
                              >
                                {col}
                              </span>
                            ))}
                          </div>
                          {gIdx < section.columnHeaders.length - 1 && (
                            <span className="w-8" />
                          )}
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-col gap-2">
                      {section.rows.map(({ row, groups }) => (
                        <div key={row} className="flex items-center justify-between">
                          {groups.map((group, gIdx) => (
                            <div key={gIdx} className="contents">
                              <div className="flex items-center gap-1.5">
                                {group.map((letter) => renderSeat(`${row}${letter}`))}
                              </div>
                              {gIdx < groups.length - 1 && (
                                <span
                                  className={`font-mono text-[11px] w-8 text-center ${
                                    row === 10 ? 'text-amber-400 font-bold' : 'text-slate-500'
                                  }`}
                                >
                                  {row}
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Booking Summary */}
          <aside className="lg:col-span-4 rounded-2xl bg-[#0D131F] border border-slate-800/80 p-5 sm:p-6 flex flex-col gap-4 lg:sticky lg:top-24">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] font-semibold tracking-widest text-[#38BDF8] uppercase">
                  BOOKING SUMMARY
                </p>
                <h2 className="font-display font-bold text-xl text-white mt-1">Elena Vance</h2>
                <p className="font-mono text-[10px] tracking-wider text-slate-400 mt-1 uppercase">
                  PNR {pnr} · KRISFLYER GOLD
                </p>
              </div>
              <StatusBadge status="ON_TIME" />
            </div>

            <div className="rounded-xl bg-[#070A10] border border-slate-800 p-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="font-mono text-[10px] tracking-widest text-slate-400 uppercase">
                    FLIGHT
                  </p>
                  <p className="font-mono text-lg font-bold text-white mt-1">SQ 469</p>
                </div>
                <div>
                  <p className="font-mono text-[10px] tracking-widest text-slate-400 uppercase">
                    ROUTE
                  </p>
                  <p className="font-mono text-lg font-bold text-[#38BDF8] mt-1">CMB → SIN</p>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-800">
                <p className="font-mono text-[10px] tracking-widest text-slate-400 uppercase">
                  DEPARTURE COUNTDOWN
                </p>
                <CountdownTimer
                  initialSeconds={3 * 3600 + 42 * 60 + 18}
                  className="block text-lg font-bold text-amber-400 mt-1"
                />
              </div>
            </div>

            <div className="rounded-xl bg-[#0B1B2B] border border-sky-500/40 p-4 flex items-center justify-between gap-3 shadow-[0_0_24px_rgba(56,189,248,0.08)]">
              <div>
                <p className="font-mono text-[10px] tracking-widest text-slate-300 uppercase">
                  SELECTED SEAT
                </p>
                <AnimatePresence mode="wait">
                  <motion.p
                    key={selectedSeat}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.15 }}
                    className="font-mono text-lg font-bold text-[#38BDF8] mt-1"
                  >
                    {selectedSeat} — {getSeatPosition(selectedSeat)}
                  </motion.p>
                </AnimatePresence>
              </div>
              <span className="px-2.5 py-1 rounded-md bg-[#070A10] border border-slate-700 font-mono text-[10px] font-bold tracking-wider text-white whitespace-nowrap">
                {cabinClass}
              </span>
            </div>

            <div className="rounded-xl bg-[#070A10] border border-slate-800 px-4 py-2.5 flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-xs text-slate-400">
                <Luggage className="w-3.5 h-3.5 text-[#38BDF8]" />
                Baggage Allowance
              </span>
              <span className="font-mono text-xs font-bold text-white">{baggage}</span>
            </div>

            <button
              type="button"
              onClick={() => {
                setConfirmed(true);
                window.setTimeout(() => {
                  navigate(
                    `/boarding-pass?seat=${encodeURIComponent(selectedSeat)}&pnr=${encodeURIComponent(pnr)}`
                  );
                }, 450);
              }}
              disabled={confirmed}
              className={`mt-2 w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold transition-all ${
                confirmed
                  ? 'bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 cursor-default'
                  : 'bg-[#38BDF8] hover:bg-[#0EA5E9] text-[#080B11] shadow-[0_0_20px_rgba(56,189,248,0.25)]'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              {confirmed ? `Checked In · Seat ${selectedSeat}` : 'Confirm Check-In & Generate Pass'}
            </button>
          </aside>
        </section>
      </main>
      <Footer />
    </div>
  );
}
