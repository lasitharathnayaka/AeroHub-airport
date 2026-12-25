import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, BellRing, FileDown, Plane, Wallet, Check } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import StatusBadge from '@/components/ui/StatusBadge';
import { boardingPassApi } from '@/api/boardingPassApi';
import { useAuth } from '@/store/AuthContext';
import type { BoardingPassRecord } from '@/types/booking';

/** Simple deterministic hash so the QR pattern is stable per pass payload. */
function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function seededRandom(seed: number) {
  let s = seed || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 1000) / 1000;
  };
}

const QR_SIZE = 21;

function isFinderZone(x: number, y: number): boolean {
  const inBox = (bx: number, by: number) => x >= bx && x < bx + 8 && y >= by && y < by + 8;
  return inBox(0, 0) || inBox(QR_SIZE - 8, 0) || inBox(0, QR_SIZE - 8);
}

// TODO: Replace with a real QR encoder fed by the backend boarding pass payload
function PassQrCode({ payload }: { payload: string }) {
  const cells = useMemo(() => {
    const rand = seededRandom(hashString(payload));
    const list: { x: number; y: number }[] = [];
    for (let y = 0; y < QR_SIZE; y++) {
      for (let x = 0; x < QR_SIZE; x++) {
        if (isFinderZone(x, y)) continue;
        if (rand() > 0.55) list.push({ x, y });
      }
    }
    return list;
  }, [payload]);

  const finder = (fx: number, fy: number) => (
    <g key={`${fx}-${fy}`}>
      <rect x={fx} y={fy} width={7} height={7} fill="#080B11" />
      <rect x={fx + 1} y={fy + 1} width={5} height={5} fill="#FFFFFF" />
      <rect x={fx + 2} y={fy + 2} width={3} height={3} fill="#080B11" />
    </g>
  );

  return (
    <svg
      viewBox={`-1 -1 ${QR_SIZE + 2} ${QR_SIZE + 2}`}
      className="w-full h-full"
      shapeRendering="crispEdges"
      role="img"
      aria-label="Boarding pass QR code"
    >
      <rect x={-1} y={-1} width={QR_SIZE + 2} height={QR_SIZE + 2} fill="#FFFFFF" />
      {finder(0, 0)}
      {finder(QR_SIZE - 7, 0)}
      {finder(0, QR_SIZE - 7)}
      {cells.map(({ x, y }) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill="#080B11" />
      ))}
    </svg>
  );
}

function getCabinLabel(seat: string): string {
  const row = parseInt(seat, 10);
  if (row <= 2) return 'BUSINESS';
  if (row === 10) return 'EXTRA LEGROOM';
  return 'ECONOMY';
}

function getZone(seat: string): string {
  return parseInt(seat, 10) <= 2 ? 'ZONE 1 · PRIORITY' : 'ZONE 2 · PRIORITY';
}

export default function BoardingPassPage() {
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const seatParam = (searchParams.get('seat') ?? '14A').toUpperCase();
  const pnrParam = (searchParams.get('pnr') ?? 'AX78R3').toUpperCase();

  const [pass, setPass] = useState<BoardingPassRecord | null>(null);
  const [walletAdded, setWalletAdded] = useState<boolean>(false);
  const [alertsOn, setAlertsOn] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    boardingPassApi
      .getByPnr(pnrParam)
      .then((data) => setPass(data))
      .catch(() => {});
  }, [pnrParam]);

  const seat = pass?.seatNumber || seatParam;
  const pnr = pass?.pnr || pnrParam;
  const passengerName = (pass?.passengerName || user?.fullName || 'ELENA VANCE').toUpperCase();
  const flightNumber = pass?.flightNumber || 'SQ 469';
  const originCode = pass?.originCode || 'ZRH';
  const destCode = pass?.destinationCode || 'SIN';
  const gateCode = pass?.gateCode || 'B12';
  const departureDate = (pass?.departureDate || '25 DEC 2026').toUpperCase();
  const boardingTime = pass?.boardingTime || pass?.departureTime || '14:20';
  const cabinLabel = (pass?.cabinClass || getCabinLabel(seat)).toUpperCase();
  const zoneLabel = pass?.boardingZone ? `${pass.boardingZone.toUpperCase()} · PRIORITY` : getZone(seat);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 2400);
  };

  const qrPayload = pass?.qrPayload || `AEROHUB-BCBP|PNR:${pnr}|PAX:${passengerName}|FLT:${flightNumber}|SEAT:${seat}|GATE:${gateCode}`;

  return (
    <div className="min-h-screen bg-[#080B11] text-slate-100 flex flex-col">
      <Navbar variant="home" />

      <main className="w-full max-w-[1380px] mx-auto px-6 py-8 pb-16 flex-1 flex flex-col items-center">
        {/* Heading */}
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 font-mono text-[11px] font-semibold tracking-wider text-emerald-400 uppercase">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          CHECK-IN CONFIRMED · PASS READY
        </span>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-white tracking-tight mt-3">
          Digital Boarding Pass
        </h1>

        {/* Pass Card */}
        <motion.article
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="relative w-full max-w-[400px] mt-6 rounded-2xl bg-[#0D131F] border border-slate-700/70 shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
        >
          {/* Airline Header */}
          <div className="px-5 pt-5 flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-lg bg-[#102336] border border-sky-500/30 flex items-center justify-center font-mono text-xs font-bold text-[#38BDF8]">
                {flightNumber.slice(0, 2)}
              </span>
              <div>
                <p className="font-display font-semibold text-sm text-white">AeroHub International</p>
                <p className="font-mono text-[10px] tracking-wider text-slate-400 uppercase mt-0.5">
                  {cabinLabel} · PNR {pnr}
                </p>
              </div>
            </div>
            <StatusBadge status="ON_TIME" />
          </div>

          {/* Route */}
          <div className="px-5 pt-5 pb-4 flex items-center justify-between gap-3 border-b border-slate-800/80">
            <div>
              <p className="font-display font-bold text-3xl sm:text-4xl text-white tracking-tight">{originCode}</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Origin</p>
            </div>
            <div className="flex-1 flex flex-col items-center px-2">
              <div className="relative w-full max-w-[110px] h-6">
                <svg viewBox="0 0 110 24" className="absolute inset-0 w-full h-full">
                  <path
                    d="M4 20 Q55 -4 106 20"
                    fill="none"
                    stroke="#38BDF8"
                    strokeWidth="1.2"
                    strokeDasharray="3 3"
                    opacity="0.8"
                  />
                  <circle cx="4" cy="20" r="2" fill="#38BDF8" />
                  <circle cx="106" cy="20" r="2" fill="#38BDF8" />
                </svg>
                <Plane className="absolute left-1/2 -top-1 -translate-x-1/2 w-4 h-4 text-[#38BDF8] fill-[#38BDF8]" />
              </div>
              <p className="font-mono text-[10px] text-[#38BDF8] mt-1.5">DIRECT</p>
            </div>
            <div className="text-right">
              <p className="font-display font-bold text-3xl sm:text-4xl text-[#38BDF8] tracking-tight">{destCode}</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Destination</p>
            </div>
          </div>

          {/* Details */}
          <div className="px-5 py-4">
            <p className="font-mono text-[10px] tracking-widest text-slate-400 uppercase">PASSENGER NAME</p>
            <p className="font-mono text-base font-bold text-white mt-1 tracking-wide">{passengerName}</p>

            <dl className="grid grid-cols-2 gap-x-6 gap-y-4 mt-4">
              {[
                { label: 'FLIGHT', value: flightNumber, tone: 'text-white text-sm' },
                { label: 'DATE', value: departureDate, tone: 'text-white text-sm' },
                { label: 'GATE', value: gateCode, tone: 'text-[#38BDF8] text-lg' },
                { label: 'BOARDING TIME', value: boardingTime, tone: 'text-amber-400 text-lg' },
                { label: 'SEAT', value: seat, tone: 'text-[#38BDF8] text-lg' },
                { label: 'ZONE / GROUP', value: zoneLabel, tone: 'text-white text-xs' },
              ].map((item) => (
                <div key={item.label}>
                  <dt className="font-mono text-[10px] tracking-widest text-slate-400 uppercase">
                    {item.label}
                  </dt>
                  <dd className={`font-mono font-bold mt-1 ${item.tone}`}>{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Perforation */}
          <div className="relative h-6 flex items-center">
            <span className="absolute -left-3 w-6 h-6 rounded-full bg-[#080B11] border border-slate-700/70 [clip-path:inset(0_0_0_50%)]" />
            <span className="w-full mx-4 border-t border-dashed border-slate-700/80" />
            <span className="absolute -right-3 w-6 h-6 rounded-full bg-[#080B11] border border-slate-700/70 [clip-path:inset(0_50%_0_0)]" />
          </div>

          {/* QR */}
          <div className="px-5 pt-3 pb-5 flex flex-col items-center">
            <div className="w-[120px] h-[120px] rounded-xl bg-white p-2.5 shadow-[0_0_24px_rgba(255,255,255,0.06)]">
              <PassQrCode payload={qrPayload} />
            </div>
            <p className="font-mono text-[10px] tracking-wider text-slate-400 uppercase mt-3">
              SCAN AT AUTOMATED E-GATE · SEQ 048
            </p>
          </div>
        </motion.article>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-center gap-2 mt-5">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#151E2E] hover:bg-[#1E293B] border border-slate-700/70 text-slate-100 text-xs font-semibold transition-colors"
          >
            <FileDown className="w-4 h-4 text-[#38BDF8]" />
            Download PDF
          </button>
          <button
            type="button"
            onClick={() => {
              setWalletAdded(true);
              showToast('Boarding pass added to your wallet');
            }}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              walletAdded
                ? 'bg-emerald-500/15 border border-emerald-500/40 text-emerald-400'
                : 'bg-[#38BDF8] hover:bg-[#0EA5E9] text-[#080B11] shadow-[0_0_18px_rgba(56,189,248,0.22)]'
            }`}
          >
            {walletAdded ? <Check className="w-4 h-4" /> : <Wallet className="w-4 h-4" />}
            {walletAdded ? 'Added to Wallet' : 'Add to Wallet'}
          </button>
        </div>
        <button
          type="button"
          onClick={() => {
            const next = !alertsOn;
            setAlertsOn(next);
            showToast(next ? 'Gate alerts enabled for SQ 469' : 'Gate alerts turned off');
          }}
          className={`mt-2 inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold border transition-colors ${
            alertsOn
              ? 'bg-[#0B1B2B] border-sky-500/40 text-[#38BDF8]'
              : 'bg-[#0D131F] border-slate-700/70 text-slate-100 hover:bg-[#151E2E]'
          }`}
        >
          {alertsOn ? <BellRing className="w-4 h-4" /> : <Bell className="w-4 h-4" />}
          {alertsOn ? 'Subscribed to Gate Alerts' : 'Subscribe to Gate Alerts'}
        </button>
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
