import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  AlertTriangle,
  Building2,
  CheckCircle2,
  Clock,
  Plane,
  RotateCcw,
  Wand2,
} from 'lucide-react';
import GlassCard from '@/components/ui/GlassCard';

type BlockTone = 'onTime' | 'delay' | 'scheduled' | 'conflict';

interface GateFlightBlock {
  id: string;
  gate: string;
  label: string;
  startHour: number;
  endHour: number;
  tone: BlockTone;
  isOverlap?: boolean;
}

const GATES = [
  'A1',
  'A2',
  'A3',
  'A4',
  'A5',
  'A6',
  'A7',
  'A8',
  'A9',
  'A10',
  'A11',
  'A12',
] as const;

const HOURS = [
  '00:00',
  '02:00',
  '04:00',
  '06:00',
  '08:00',
  '10:00',
  '12:00',
  '14:00',
  '16:00',
  '18:00',
  '20:00',
  '22:00',
] as const;

const BASE_BLOCKS: GateFlightBlock[] = [
  { id: 'lx-160', gate: 'A1', label: 'LX 160 · NRT', startHour: 2.0, endHour: 5.5, tone: 'onTime' },
  { id: 'ba-713', gate: 'A1', label: 'BA 713 · LHR', startHour: 13.0, endHour: 16.0, tone: 'delay' },
  { id: 'sk-604', gate: 'A1', label: 'SK 604 · CPH', startHour: 18.5, endHour: 22.0, tone: 'scheduled' },

  { id: 'ek-088', gate: 'A2', label: 'EK 088 · DXB', startHour: 6.0, endHour: 9.8, tone: 'onTime' },
  { id: 'qr-096', gate: 'A2', label: 'QR 096 · DOH', startHour: 15.5, endHour: 19.0, tone: 'scheduled' },

  { id: 'ua-053', gate: 'A3', label: 'UA 053 · IAD', startHour: 8.5, endHour: 12.2, tone: 'onTime' },
  { id: 'kl-1958', gate: 'A3', label: 'KL 1958 · AMS', startHour: 19.5, endHour: 22.8, tone: 'scheduled' },

  { id: 'sq-469', gate: 'A4', label: 'SQ 469 · SIN', startHour: 3.8, endHour: 7.2, tone: 'onTime' },
  { id: 'lh-455', gate: 'A4', label: 'LH 455 · FRA', startHour: 13.5, endHour: 16.0, tone: 'delay' },

  { id: 'lx-138', gate: 'A5', label: 'LX 138 · HKG', startHour: 7.2, endHour: 10.6, tone: 'onTime' },

  { id: 'ul-504', gate: 'A6', label: 'UL 504 · CMB', startHour: 11.4, endHour: 14.6, tone: 'scheduled' },
  { id: 'tk-1910', gate: 'A6', label: 'TK 1910 · IST', startHour: 17.2, endHour: 20.6, tone: 'scheduled' },

  { id: 'dl-067', gate: 'A7', label: 'DL 067 · JFK', startHour: 4.8, endHour: 8.4, tone: 'onTime' },
  { id: 'ib-3473', gate: 'A7', label: 'IB 3473 · MAD', startHour: 14.0, endHour: 16.8, tone: 'delay' },

  { id: 'ac-881', gate: 'A8', label: 'AC 881 · YYZ', startHour: 10.0, endHour: 13.4, tone: 'onTime' },
  { id: 'lx-288', gate: 'A8', label: 'LX 288 · JNB', startHour: 16.5, endHour: 20.4, tone: 'scheduled' },

  { id: 'os-562', gate: 'A9', label: 'OS 562 · VIE', startHour: 2.8, endHour: 5.8, tone: 'onTime' },
  { id: 'tp-931', gate: 'A9', label: 'TP 931 · LIS', startHour: 18.2, endHour: 21.4, tone: 'scheduled' },

  { id: 'lh-1191', gate: 'A10', label: 'LH 1191 · MUC', startHour: 12.4, endHour: 15.0, tone: 'onTime' },

  { id: 'cx-382', gate: 'A11', label: 'CX 382 · HKG', startHour: 8.0, endHour: 11.5, tone: 'onTime' },
  { id: 'ey-074', gate: 'A11', label: 'EY 074 · AUH', startHour: 20.0, endHour: 23.2, tone: 'scheduled' },

  { id: 'aa-065', gate: 'A12', label: 'AA 065 · PHL', startHour: 10.5, endHour: 13.9, tone: 'onTime' },
  { id: 'jl-044', gate: 'A12', label: 'JL 044 · HND', startHour: 15.6, endHour: 19.2, tone: 'scheduled' },
];

const BLOCK_STYLES: Record<BlockTone, string> = {
  onTime: 'bg-emerald-500/15 border-emerald-500/45 text-emerald-300',
  delay: 'bg-amber-500/15 border-amber-500/50 text-amber-300',
  scheduled: 'bg-sky-500/15 border-sky-500/45 text-sky-300',
  conflict:
    'bg-red-500/25 border-red-500/80 text-red-200 shadow-[0_0_16px_rgba(239,68,68,0.4)] z-20',
};

const DELAY_BREAKDOWN = [
  { label: 'Inbound Turnaround', percent: 42, count: 6, color: '#F59E0B', textClass: 'text-amber-400' },
  { label: 'ATC Slot & Flow Control', percent: 28, count: 4, color: '#38BDF8', textClass: 'text-[#38BDF8]' },
  { label: 'Weather & De-Icing', percent: 18, count: 2, color: '#94A3B8', textClass: 'text-slate-300' },
  { label: 'Crew & Technical', percent: 12, count: 2, color: '#EF4444', textClass: 'text-red-400' },
];

const BUSIEST_GATES = [
  { gate: 'A4', detail: '14 Turnarounds · Widebody', percent: 94, barClass: 'bg-amber-400', textClass: 'text-amber-400' },
  { gate: 'A1', detail: '12 Turnarounds · International', percent: 88, barClass: 'bg-[#38BDF8]', textClass: 'text-[#38BDF8]' },
  { gate: 'A8', detail: '11 Turnarounds · Long-Haul', percent: 82, barClass: 'bg-[#38BDF8]', textClass: 'text-[#38BDF8]' },
  { gate: 'A3', detail: '10 Turnarounds · Mixed', percent: 76, barClass: 'bg-emerald-400', textClass: 'text-emerald-400' },
  { gate: 'A11', detail: '9 Turnarounds · Regional', percent: 68, barClass: 'bg-emerald-400', textClass: 'text-emerald-400' },
];

function getUtcTimeString(): string {
  const now = new Date();
  const hh = String(now.getUTCHours()).padStart(2, '0');
  const mm = String(now.getUTCMinutes()).padStart(2, '0');
  const ss = String(now.getUTCSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss} UTC`;
}

export default function AdminControlCenterPage() {
  const [conflictResolved, setConflictResolved] = useState<boolean>(false);
  const [utcTime, setUtcTime] = useState<string>(getUtcTimeString);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setUtcTime(getUtcTimeString()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2600);
  };

  const handleResolveConflict = () => {
    if (conflictResolved) {
      setConflictResolved(false);
      showToast('Restored Gate A4 turnaround overlap demo state');
      return;
    }
    setConflictResolved(true);
    showToast('Reassigned AF 1115 from Gate A4 to Gate A5 — 0 active conflicts');
  };

  const allBlocks: GateFlightBlock[] = [
    ...BASE_BLOCKS,
    conflictResolved
      ? {
          id: 'af-1115',
          gate: 'A5',
          label: 'AF 1115 · CDG',
          startHour: 15.0,
          endHour: 17.5,
          tone: 'scheduled',
        }
      : {
          id: 'af-1115',
          gate: 'A4',
          label: 'AF 1115 · OVERLAP',
          startHour: 15.0,
          endHour: 17.8,
          tone: 'conflict',
          isOverlap: true,
        },
  ];

  // Donut chart stroke math (circumference of r=42 is ~263.89)
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  let cumulativePercent = 0;

  return (
    <div className="min-h-screen bg-[#080B11] text-slate-100 flex flex-col">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-40 w-full bg-[#080B11]/95 backdrop-blur-md border-b border-slate-800/80">
        <div className="max-w-[1440px] mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <Link to="/" className="flex items-center gap-3 shrink-0 group">
              <div className="w-9 h-9 rounded-xl bg-[#101C2E] border border-sky-500/25 flex items-center justify-center shadow-[0_0_16px_rgba(56,189,248,0.12)] group-hover:border-sky-400/50 transition-colors">
                <Plane className="w-4 h-4 text-[#38BDF8] -rotate-45" />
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
                <p className="text-[11px] text-slate-500 leading-none mt-0.5">
                  ZRH INTL · Gate &amp; Apron Control
                </p>
              </div>
            </Link>

            <span className="hidden md:block h-6 w-px bg-slate-800" />

            <div className="hidden md:flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 font-mono text-[10px] font-semibold tracking-wider text-emerald-400 uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                AODB SYNC LIVE
              </span>
              <span className="font-mono text-[11px] text-slate-400 uppercase tracking-wider">
                CONCOURSE A · GATES A1–A12
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/staff"
              className="hidden md:inline-flex items-center px-3 py-2 rounded-xl bg-[#0D131F] hover:bg-[#151E2E] border border-slate-800/80 text-xs font-medium text-[#38BDF8] hover:text-sky-300 transition-colors"
            >
              Staff Portal
            </Link>
            <Link
              to="/admin/audit"
              className="hidden sm:inline-flex items-center px-3 py-2 rounded-xl bg-[#0D131F] hover:bg-[#151E2E] border border-slate-800/80 text-xs font-medium text-slate-300 hover:text-white transition-colors"
            >
              Audit &amp; Settings
            </Link>
            <div className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#0D131F] border border-slate-800/80 font-mono text-xs font-semibold text-white">
              <Clock className="w-3.5 h-3.5 text-[#38BDF8]" />
              <span className="tabular-nums">{utcTime}</span>
            </div>

            <button
              type="button"
              onClick={handleResolveConflict}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                conflictResolved
                  ? 'bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/20'
                  : 'bg-[#38BDF8] hover:bg-[#0EA5E9] text-[#080B11] shadow-[0_0_20px_rgba(56,189,248,0.25)]'
              }`}
            >
              {conflictResolved ? (
                <>
                  <RotateCcw className="w-3.5 h-3.5" />
                  Conflicts Resolved (Reset)
                </>
              ) : (
                <>
                  <Wand2 className="w-3.5 h-3.5" />
                  Auto-Resolve Conflict
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1440px] w-full mx-auto px-6 py-6 pb-16 flex-1">
        {/* Top 4 KPI Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <GlassCard className="p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-semibold tracking-widest text-slate-400 uppercase">
                DAILY TOTAL FLIGHTS
              </span>
              <Plane className="w-4 h-4 text-[#38BDF8] -rotate-45" />
            </div>
            <div className="mt-3 flex items-baseline justify-between gap-2">
              <span className="font-mono text-2xl font-bold text-white">418</span>
              <span className="font-mono text-[11px] font-semibold text-[#38BDF8] uppercase">
                +12 VS AVG
              </span>
            </div>
          </GlassCard>

          <GlassCard className="p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-semibold tracking-widest text-slate-400 uppercase">
                ON-TIME PERFORMANCE
              </span>
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="mt-3 flex items-baseline justify-between gap-2">
              <span className="font-mono text-2xl font-bold text-emerald-400">91.4%</span>
              <span className="font-mono text-[11px] font-medium text-slate-400 uppercase">
                TARGET 90.0%
              </span>
            </div>
          </GlassCard>

          <GlassCard className="p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-semibold tracking-widest text-slate-400 uppercase">
                ACTIVE GATES OCCUPIED
              </span>
              <Building2 className="w-4 h-4 text-[#38BDF8]" />
            </div>
            <div className="mt-3 flex items-baseline justify-between gap-2">
              <span className="font-mono text-2xl font-bold text-white">
                {conflictResolved ? '11 / 12' : '10 / 12'}
              </span>
              <span className="font-mono text-[11px] font-semibold text-[#38BDF8] uppercase">
                {conflictResolved ? '92% CAPACITY' : '83% CAPACITY'}
              </span>
            </div>
          </GlassCard>

          <GlassCard className="p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-semibold tracking-widest text-slate-400 uppercase">
                DELAYED FLIGHTS
              </span>
              <AlertTriangle className="w-4 h-4 text-amber-400" />
            </div>
            <div className="mt-3 flex items-baseline justify-between gap-2">
              <span className="font-mono text-2xl font-bold text-amber-400">14</span>
              <span
                className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold uppercase border ${
                  conflictResolved
                    ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-400'
                    : 'bg-red-500/15 border-red-500/35 text-red-400'
                }`}
              >
                {conflictResolved ? '0 CONFLICTS' : '1 CONFLICT'}
              </span>
            </div>
          </GlassCard>
        </section>

        {/* Gate Assignment Timeline Gantt */}
        <GlassCard className="mt-5 overflow-hidden">
          {/* Header & Legend */}
          <div className="px-5 py-4 border-b border-slate-800/80 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="font-display font-bold text-lg text-white tracking-tight">
                  Gate Assignment Timeline
                </h1>
                <span className="px-2.5 py-0.5 rounded-md bg-[#0C2136] border border-sky-500/25 font-mono text-[11px] font-semibold text-[#38BDF8]">
                  00:00 – 24:00 UTC
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Drag flight blocks across gates A1–A12 to reassign stands. Overlapping turnarounds
                trigger real-time conflict alerts.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-300">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                ON TIME
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                BOARDING / DELAY
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#38BDF8]" />
                SCHEDULED
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-red-500" />
                CONFLICT
              </span>
            </div>
          </div>

          {/* Conflict Alert Banner */}
          <AnimatePresence initial={false}>
            {!conflictResolved && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.22 }}
                className="overflow-hidden border-b border-red-500/30 bg-red-950/45"
              >
                <div className="px-5 py-2.5 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 text-xs text-red-200">
                    <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                    <span>
                      <strong className="font-mono text-red-300">
                        GATE A4 OVERLAP DETECTED:
                      </strong>{' '}
                      LH 455 (13:30–16:00) conflicts with AF 1115 (15:00–17:30) — 60 min turnaround
                      overlap.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleResolveConflict}
                    className="px-3.5 py-1.5 rounded-lg bg-red-500 hover:bg-red-400 text-white text-xs font-semibold transition-colors shrink-0"
                  >
                    Move AF 1115 → Gate A5
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Gantt Chart Matrix */}
          <div className="overflow-x-auto">
            <div className="min-w-[960px]">
              {/* Time Header Row */}
              <div className="grid grid-cols-[84px_1fr] border-b border-slate-800/80 bg-[#0A0F18]/80 font-mono text-[10px] font-semibold text-slate-400">
                <div className="py-2.5 pl-5 pr-3 border-r border-slate-800/70">GATE</div>
                <div className="grid grid-cols-12">
                  {HOURS.map((hour) => (
                    <div
                      key={hour}
                      className={`py-2.5 pl-2 border-l border-slate-800/50 first:border-l-0 ${
                        hour === '14:00' ? 'text-[#38BDF8] font-bold' : ''
                      }`}
                    >
                      {hour}
                    </div>
                  ))}
                </div>
              </div>

              {/* Gate Rows */}
              <div className="relative divide-y divide-slate-800/60">
                {/* 14:00 Current-Time Vertical Indicator Line (14 / 24 = 58.333%) */}
                <div
                  className="pointer-events-none absolute top-0 bottom-0 z-10 border-l border-[#38BDF8]/80"
                  style={{ left: 'calc(84px + (100% - 84px) * 0.58333)' }}
                />

                {GATES.map((gate) => {
                  const rowBlocks = allBlocks.filter((b) => b.gate === gate);
                  const isConflictGate = gate === 'A4' && !conflictResolved;
                  const isIdleGate = (gate === 'A5' && !conflictResolved) || gate === 'A10';

                  return (
                    <div
                      key={gate}
                      className={`grid grid-cols-[84px_1fr] h-11 items-center ${
                        isConflictGate ? 'bg-red-950/20' : 'hover:bg-[#101827]/60'
                      }`}
                    >
                      {/* Gate Label Cell */}
                      <div className="h-full pl-5 pr-3 border-r border-slate-800/70 flex items-center justify-between">
                        <span
                          className={`font-mono text-xs font-bold ${
                            isConflictGate ? 'text-red-400' : 'text-white'
                          }`}
                        >
                          {gate}
                        </span>
                        {isConflictGate ? (
                          <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
                        ) : (
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isIdleGate ? 'bg-slate-500' : 'bg-emerald-400'
                            }`}
                          />
                        )}
                      </div>

                      {/* Timeline Track */}
                      <div className="relative h-full">
                        {/* Subtle 2-hour grid lines */}
                        <div className="absolute inset-0 grid grid-cols-12 pointer-events-none">
                          {HOURS.map((h) => (
                            <div
                              key={h}
                              className="border-l border-slate-800/35 first:border-l-0 h-full"
                            />
                          ))}
                        </div>

                        {/* Flight Blocks */}
                        {rowBlocks.map((block) => {
                          const leftPct = (block.startHour / 24) * 100;
                          const widthPct = ((block.endHour - block.startHour) / 24) * 100;
                          return (
                            <div
                              key={block.id}
                              style={{
                                left: `${leftPct}%`,
                                width: `${widthPct}%`,
                              }}
                              title={`${block.label} (${gate})`}
                              className={`absolute ${
                                block.isOverlap ? 'top-2.5 bottom-1' : 'top-1.5 bottom-1.5'
                              } rounded-md border px-2 flex items-center overflow-hidden font-mono text-[10px] font-bold tracking-tight whitespace-nowrap transition-all duration-300 ${
                                BLOCK_STYLES[block.tone]
                              }`}
                            >
                              <span className="truncate">{block.label}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </GlassCard>

        {/* Bottom 2 Analytics Cards */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-5 mt-5">
          {/* Delay Breakdown Chart */}
          <GlassCard className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-display font-bold text-base text-white">
                  Delay Breakdown Chart
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Root-cause distribution across 14 delayed departures today
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-md bg-amber-500/10 border border-amber-500/30 font-mono text-[11px] font-bold text-amber-400 shrink-0">
                AVG +24 MIN
              </span>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row items-center gap-7">
              {/* SVG Donut Chart */}
              <div className="relative w-32 h-32 shrink-0">
                <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                  {DELAY_BREAKDOWN.map((seg) => {
                    const dash = (seg.percent / 100) * circumference;
                    const offset = -(cumulativePercent / 100) * circumference;
                    cumulativePercent += seg.percent;
                    return (
                      <circle
                        key={seg.label}
                        cx="50"
                        cy="50"
                        r={radius}
                        fill="transparent"
                        stroke={seg.color}
                        strokeWidth="12"
                        strokeDasharray={`${dash} ${circumference - dash}`}
                        strokeDashoffset={offset}
                      />
                    );
                  })}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="font-mono text-xl font-bold text-white leading-none">14</span>
                  <span className="font-mono text-[9px] tracking-widest text-slate-400 uppercase mt-1">
                    DELAYS
                  </span>
                </div>
              </div>

              {/* Root-Cause Bars */}
              <div className="flex-1 w-full space-y-3.5">
                {DELAY_BREAKDOWN.map((item) => (
                  <div key={item.label}>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-medium text-slate-200">{item.label}</span>
                      <span className={`font-mono font-bold ${item.textClass}`}>
                        {item.percent}% <span className="text-slate-500">·</span> {item.count}
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-800/90 overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${item.percent}%`,
                          backgroundColor: item.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </GlassCard>

          {/* Busiest Terminal Gates */}
          <GlassCard className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-display font-bold text-base text-white">
                  Busiest Terminal Gates
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  24-hour stand utilization &amp; turnaround volume
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-md bg-[#0C2136] border border-sky-500/30 font-mono text-[11px] font-bold text-[#38BDF8] shrink-0">
                CONCOURSE A
              </span>
            </div>

            <div className="mt-6 space-y-4">
              {BUSIEST_GATES.map((item) => (
                <div key={item.gate} className="flex items-center gap-4">
                  <span className={`font-mono text-xs font-bold w-7 shrink-0 ${item.textClass}`}>
                    {item.gate}
                  </span>
                  <div className="flex-1">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-medium text-slate-200">{item.detail}</span>
                      <span className={`font-mono font-bold ${item.textClass}`}>
                        {item.percent}%
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-800/90 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${item.barClass}`}
                        style={{ width: `${item.percent}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </section>
      </main>

      {/* Toast Notification */}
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
