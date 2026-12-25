import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowUpCircle,
  ClipboardList,
  Clock,
  Luggage,
  Megaphone,
  Monitor,
  Printer,
  Scale,
  Search,
  X,
} from 'lucide-react';
import GlassCard from '@/components/ui/GlassCard';
import CountdownTimer from '@/components/ui/CountdownTimer';
import { manifestApi } from '@/api/manifestApi';
import { baggageApi } from '@/api/baggageApi';

type PassengerStatus = 'BOARDED' | 'CHECKED_IN' | 'PENDING';
type CabinTier = 'Business' | 'Premium' | 'Economy';

interface ManifestPassenger {
  id: string;
  name: string;
  pnr: string;
  zone: 'Zone 1' | 'Zone 2' | 'Zone 3';
  cabin: CabinTier;
  seat: string;
  status: PassengerStatus;
  bags: number;
  secondaryAction: 'Print Bag Tag' | 'Reassign Seat' | 'View Details';
}

const INITIAL_PASSENGERS: ManifestPassenger[] = [
  {
    id: 'p-1',
    name: 'Alistair Finch',
    pnr: 'Q4R91T',
    zone: 'Zone 1',
    cabin: 'Business',
    seat: '02A',
    status: 'BOARDED',
    bags: 2,
    secondaryAction: 'Print Bag Tag',
  },
  {
    id: 'p-2',
    name: 'Diana Sterling',
    pnr: 'AX78R3',
    zone: 'Zone 2',
    cabin: 'Premium',
    seat: '14F',
    status: 'CHECKED_IN',
    bags: 1,
    secondaryAction: 'Reassign Seat',
  },
  {
    id: 'p-3',
    name: 'Tariq Al-Mansoor',
    pnr: 'K92M1P',
    zone: 'Zone 3',
    cabin: 'Economy',
    seat: '26C',
    status: 'PENDING',
    bags: 0,
    secondaryAction: 'Print Bag Tag',
  },
  {
    id: 'p-4',
    name: 'Claire Moreau',
    pnr: 'M18W7L',
    zone: 'Zone 1',
    cabin: 'Business',
    seat: '04K',
    status: 'CHECKED_IN',
    bags: 2,
    secondaryAction: 'View Details',
  },
  {
    id: 'p-5',
    name: 'Kenji Takahashi',
    pnr: 'Z55B2N',
    zone: 'Zone 2',
    cabin: 'Economy',
    seat: '21A',
    status: 'BOARDED',
    bags: 1,
    secondaryAction: 'Reassign Seat',
  },
];

const PA_PRESETS = [
  'Zone 1 & 2 Priority Boarding — Gate B18',
  'Final Boarding Call — Flight AH-514 to Dubai',
  'Priority Lane A Open for Business & SkyTier Gold',
];

function RingKpi({
  percent,
  color,
  label,
  value,
  valueClass = 'text-white',
}: {
  percent: number;
  color: string;
  label: string;
  value: string;
  valueClass?: string;
}) {
  const r = 18;
  const circ = 2 * Math.PI * r;
  const dash = (percent / 100) * circ;

  return (
    <GlassCard className="p-4 flex items-center gap-4">
      <div className="relative w-12 h-12 shrink-0">
        <svg viewBox="0 0 44 44" className="w-full h-full -rotate-90">
          <circle
            cx="22"
            cy="22"
            r={r}
            fill="transparent"
            stroke="#1E293B"
            strokeWidth="3.5"
          />
          <circle
            cx="22"
            cy="22"
            r={r}
            fill="transparent"
            stroke={color}
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray={`${dash} ${circ - dash}`}
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center font-mono text-[10px] font-bold text-slate-200">
          {percent}%
        </span>
      </div>
      <div>
        <p className="font-mono text-[10px] font-semibold tracking-widest text-slate-400 uppercase">
          {label}
        </p>
        <p className={`font-mono text-xl font-bold mt-0.5 ${valueClass}`}>{value}</p>
      </div>
    </GlassCard>
  );
}

const PASSENGER_STATUS_STYLE: Record<
  PassengerStatus,
  { label: string; badge: string; dot: string }
> = {
  BOARDED: {
    label: 'BOARDED',
    badge: 'bg-sky-500/10 border-sky-500/35 text-[#38BDF8]',
    dot: 'bg-[#38BDF8]',
  },
  CHECKED_IN: {
    label: 'CHECKED IN',
    badge: 'bg-emerald-500/10 border-emerald-500/35 text-emerald-400',
    dot: 'bg-emerald-400',
  },
  PENDING: {
    label: 'PENDING',
    badge: 'bg-amber-500/10 border-amber-500/35 text-amber-400',
    dot: 'bg-amber-400',
  },
};

export default function StaffManifestPage() {
  const [passengers, setPassengers] = useState<ManifestPassenger[]>(INITIAL_PASSENGERS);
  const [counterOpen, setCounterOpen] = useState<boolean>(true);
  const [paMessage, setPaMessage] = useState<string>(PA_PRESETS[0]);
  const [upgradeProcessed, setUpgradeProcessed] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [zoneFilter, setZoneFilter] = useState<string>('ALL');
  const [classFilter, setClassFilter] = useState<string>('ALL');
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    manifestApi
      .getManifest('AH 514')
      .then((rows) => {
        if (rows.length > 0) {
          setPassengers(
            rows.map((r, idx) => ({
              id: String(r.id),
              name: r.passengerName,
              pnr: r.pnr,
              zone: (['Zone 1', 'Zone 2', 'Zone 3'].includes(r.boardingZone)
                ? r.boardingZone
                : 'Zone 2') as ManifestPassenger['zone'],
              cabin: (['Business', 'Premium', 'Economy'].includes(r.cabinClass)
                ? r.cabinClass
                : 'Economy') as CabinTier,
              seat: r.seatNumber,
              status:
                r.status === 'BOARDED'
                  ? 'BOARDED'
                  : r.status === 'PENDING'
                  ? 'PENDING'
                  : 'CHECKED_IN',
              bags: r.bagCount,
              secondaryAction:
                idx % 3 === 0 ? 'Print Bag Tag' : idx % 3 === 1 ? 'Reassign Seat' : 'View Details',
            }))
          );
        }
      })
      .catch(() => {
        // Keep seeded defaults when backend is offline
      });
  }, []);

  // Interactive modals for Passenger Manifest staff actions
  const [activeModal, setActiveModal] = useState<{
    type: 'details' | 'reassign' | 'bagtag';
    passengerId: string;
  } | null>(null);
  const [draftSeat, setDraftSeat] = useState<string>('');
  const [draftCabin, setDraftCabin] = useState<CabinTier>('Economy');
  const [bagWeight, setBagWeight] = useState<string>('21.4');

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2600);
  };

  const extraBoarded = useMemo(
    () =>
      passengers.filter((p) => p.status === 'BOARDED').length -
      INITIAL_PASSENGERS.filter((p) => p.status === 'BOARDED').length,
    [passengers]
  );

  const extraBags = useMemo(
    () =>
      passengers.reduce((sum, p) => sum + p.bags, 0) -
      INITIAL_PASSENGERS.reduce((sum, p) => sum + p.bags, 0),
    [passengers]
  );

  const boardedCount = 74 + extraBoarded;
  const boardedPct = Math.min(100, Math.round((boardedCount / 242) * 100));
  const totalBagsCount = 210 + extraBags;
  const bagsPct = Math.min(100, Math.round((totalBagsCount / 242) * 100));

  const modalPassenger = useMemo(
    () =>
      activeModal
        ? passengers.find((p) => p.id === activeModal.passengerId) ?? null
        : null,
    [activeModal, passengers]
  );

  const openModal = (type: 'details' | 'reassign' | 'bagtag', p: ManifestPassenger) => {
    setDraftSeat(p.seat);
    setDraftCabin(p.cabin);
    setBagWeight((16 + (p.pnr.charCodeAt(0) % 7) + 0.4).toFixed(1));
    setActiveModal({ type, passengerId: p.id });
  };

  const handleSaveSeat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalPassenger) return;
    const cleanSeat = draftSeat.trim().toUpperCase() || modalPassenger.seat;
    setPassengers((prev) =>
      prev.map((p) =>
        p.id === modalPassenger.id ? { ...p, seat: cleanSeat, cabin: draftCabin } : p
      )
    );
    void manifestApi.reassignSeat(modalPassenger.pnr, cleanSeat, draftCabin).catch(() => {});
    showToast(`Reassigned ${modalPassenger.name} to Seat ${cleanSeat} (${draftCabin})`);
    setActiveModal(null);
  };

  const handlePrintBagTag = () => {
    if (!modalPassenger) return;
    setPassengers((prev) =>
      prev.map((p) => (p.id === modalPassenger.id ? { ...p, bags: p.bags + 1 } : p))
    );
    void manifestApi.incrementBagCount(modalPassenger.pnr).catch(() => {});
    void baggageApi
      .issueBagTag({
        pnr: modalPassenger.pnr,
        passengerName: modalPassenger.name,
        flightNumber: 'AH 514',
        weightKg: Number(bagWeight) || 21.4,
      })
      .then((tag) => {
        showToast(`Issued RFID tag ${tag.tagNumber} (${bagWeight} KG) for ${modalPassenger.name}`);
      })
      .catch(() => {
        showToast(`Dispatched RFID bag tag (${bagWeight} KG) for ${modalPassenger.name}`);
      });
    setActiveModal(null);
  };

  const filteredPassengers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return passengers.filter((p) => {
      const matchZone = zoneFilter === 'ALL' || p.zone === zoneFilter;
      const matchClass = classFilter === 'ALL' || p.cabin === classFilter;
      const matchQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.pnr.toLowerCase().includes(q) ||
        p.seat.toLowerCase().includes(q);
      return matchZone && matchClass && matchQ;
    });
  }, [passengers, searchQuery, zoneFilter, classFilter]);

  const handleMarkBoarded = (passenger: ManifestPassenger) => {
    setPassengers((prev) =>
      prev.map((p) => (p.id === passenger.id ? { ...p, status: 'BOARDED' } : p))
    );
    void manifestApi.markBoarded(passenger.pnr).catch(() => {});
    showToast(`${passenger.name} (${passenger.seat}) marked as BOARDED`);
  };

  const handleProcessUpgrade = () => {
    if (upgradeProcessed) return;
    setUpgradeProcessed(true);
    const target = passengers.find((p) => p.cabin !== 'Business') ?? passengers[1];
    if (target) {
      setPassengers((prev) =>
        prev.map((p) =>
          p.id === target.id ? { ...p, cabin: 'Business', seat: '03A', zone: 'Zone 1' } : p
        )
      );
      void manifestApi.upgradePassenger(target.pnr, '03A', 'Business').catch(() => {});
      showToast(`Gate Upgrade confirmed: ${target.name} moved to 03A (Business)`);
    }
  };

  return (
    <div className="min-h-screen bg-[#080B11] text-slate-100 flex flex-col">
      {/* Top Manifest Header */}
      <header className="sticky top-0 z-40 w-full bg-[#080B11]/95 backdrop-blur-md border-b border-slate-800/80">
        <div className="max-w-[1440px] mx-auto px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <Link
              to="/staff"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#101622] hover:bg-[#172133] border border-slate-800 text-xs font-semibold text-slate-200 transition-colors shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Staff Portal
            </Link>
            <div className="w-10 h-10 rounded-xl bg-[#101C2E] border border-sky-500/25 flex items-center justify-center shrink-0">
              <ClipboardList className="w-5 h-5 text-[#38BDF8]" />
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="font-display font-bold text-lg sm:text-xl text-white tracking-tight">
                  AH-514 to DXB
                </h1>
                <span className="px-2.5 py-0.5 rounded-md bg-[#0C2136] border border-sky-500/30 font-mono text-[11px] font-bold text-[#38BDF8]">
                  GATE B18
                </span>
                <span className="px-2.5 py-0.5 rounded-md bg-[#111827] border border-slate-700 font-mono text-[11px] font-semibold text-slate-200">
                  COUNTER 24
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                British Airways / Partner · Boeing 787-9 Dreamliner · Terminal T3
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#0D131F] border border-slate-800 font-mono text-xs">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-slate-400 uppercase text-[10px]">DEPARTURE</span>
              <CountdownTimer
                initialSeconds={38 * 60 + 15}
                className="font-bold text-amber-400"
              />
            </div>

            <span className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-amber-500/10 border border-amber-500/35 font-mono text-xs font-semibold text-amber-400">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
              BOARDING NOW
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-[1440px] w-full mx-auto px-6 py-6 pb-16 flex-1">
        {/* Top 4 Circular Progress KPI Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <RingKpi percent={97} color="#38BDF8" label="TOTAL BOOKED" value="242/250" />
          <RingKpi
            percent={82}
            color="#22C55E"
            label="CHECKED IN"
            value="198"
            valueClass="text-emerald-400"
          />
          <RingKpi
            percent={boardedPct}
            color="#38BDF8"
            label="BOARDED"
            value={String(boardedCount)}
            valueClass="text-[#38BDF8]"
          />
          <RingKpi
            percent={bagsPct}
            color="#F59E0B"
            label="BAGGAGE CHECKED"
            value={`${totalBagsCount} bags`}
          />
        </section>

        {/* Main Split: Counter 24 Controls (Left 4) + Passenger Manifest (Right 8) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-5 items-start">
          {/* Left: Counter 24 Controls */}
          <GlassCard className="lg:col-span-4 p-5 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Monitor className="w-4 h-4 text-[#38BDF8]" />
                <h2 className="font-display font-bold text-base text-white">
                  Counter 24 Controls
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  const next = !counterOpen;
                  setCounterOpen(next);
                  showToast(`Counter 24 marked ${next ? 'OPEN' : 'CLOSED'}`);
                }}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border font-mono text-[10px] font-bold uppercase transition-colors ${
                  counterOpen
                    ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-400'
                    : 'bg-red-500/10 border-red-500/35 text-red-400'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    counterOpen ? 'bg-emerald-400' : 'bg-red-400'
                  }`}
                />
                {counterOpen ? 'OPEN' : 'CLOSED'}
              </button>
            </div>

            {/* Assigned Counter Staff */}
            <div>
              <p className="font-mono text-[10px] font-semibold tracking-widest text-slate-400 uppercase mb-2.5">
                ASSIGNED COUNTER STAFF
              </p>
              <div className="space-y-2.5">
                <div className="rounded-xl bg-[#111827]/80 border border-slate-800 px-3.5 py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-full bg-[#102438] border border-sky-500/30 flex items-center justify-center font-mono text-[11px] font-bold text-[#38BDF8]">
                      SJ
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-white">Sarah Jenkins</p>
                      <p className="text-[11px] text-slate-400">Lead Agent · Desk 24A</p>
                    </div>
                  </div>
                  <span className="font-mono text-[10px] font-bold text-emerald-400 uppercase">
                    ACTIVE
                  </span>
                </div>

                <div className="rounded-xl bg-[#111827]/80 border border-slate-800 px-3.5 py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-full bg-[#161F30] border border-slate-700 flex items-center justify-center font-mono text-[11px] font-bold text-slate-300">
                      MC
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-white">Marcus Chen</p>
                      <p className="text-[11px] text-slate-400">Fast Bag Drop · Desk 24B</p>
                    </div>
                  </div>
                  <span className="font-mono text-[10px] font-bold text-emerald-400 uppercase">
                    ACTIVE
                  </span>
                </div>
              </div>
            </div>

            {/* Baggage Scale */}
            <div className="rounded-xl bg-[#070A10] border border-slate-800 px-3.5 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Scale className="w-4 h-4 text-emerald-400 shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-white">Baggage Scale #24A</p>
                  <p className="font-mono text-[10px] text-slate-400 mt-0.5">
                    CALIBRATED · 0.0 KG
                  </p>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30 font-mono text-[10px] font-bold text-emerald-400 uppercase">
                ONLINE
              </span>
            </div>

            {/* PA Announcement Broadcast */}
            <div>
              <p className="font-mono text-[10px] font-semibold tracking-widest text-slate-400 uppercase mb-2">
                PA ANNOUNCEMENT BROADCAST
              </p>
              <select
                value={paMessage}
                onChange={(e) => setPaMessage(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#070A10] border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-sky-500/50 cursor-pointer"
              >
                {PA_PRESETS.map((preset) => (
                  <option key={preset} value={preset}>
                    {preset}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => showToast(`PA Broadcast sent: "${paMessage}"`)}
                className="mt-2.5 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#38BDF8] hover:bg-[#0EA5E9] text-[#080B11] text-xs font-bold transition-all shadow-[0_0_18px_rgba(56,189,248,0.22)]"
              >
                <Megaphone className="w-4 h-4" />
                Trigger PA Announcement
              </button>
            </div>

            {/* Gate Upgrade Control */}
            <div className="rounded-xl bg-[#0A1320] border border-sky-500/25 p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-white">Gate Upgrade Control</p>
                <span className="font-mono text-[10px] font-bold text-[#38BDF8] uppercase">
                  {upgradeProcessed ? '1 CLUB SEAT' : '2 CLUB SEATS'}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1.5">
                {upgradeProcessed
                  ? 'Completed: D. Sterling upgraded to 03A (Club World)'
                  : 'Standby: D. Sterling (SkyTier Gold) · 14F → 03A'}
              </p>
              <button
                type="button"
                disabled={upgradeProcessed}
                onClick={handleProcessUpgrade}
                className={`mt-3 w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors ${
                  upgradeProcessed
                    ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-400 cursor-default'
                    : 'bg-[#0D1A2B] hover:bg-[#13263E] border-sky-500/40 text-[#38BDF8]'
                }`}
              >
                <ArrowUpCircle className="w-3.5 h-3.5" />
                {upgradeProcessed ? 'Gate Upgrade Processed' : 'Process Gate Upgrade'}
              </button>
            </div>
          </GlassCard>

          {/* Right: Passenger Manifest Table */}
          <GlassCard className="lg:col-span-8 overflow-hidden">
            <div className="p-5 border-b border-slate-800/80 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h2 className="font-display font-bold text-base text-white">
                  Passenger Manifest
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Real-time boarding &amp; bag-tag dispatch for AH-514
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search name or PNR..."
                    className="pl-8 pr-3 py-1.5 rounded-lg bg-[#070A10] border border-slate-800 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-500/50 w-44"
                  />
                </div>

                <select
                  value={zoneFilter}
                  onChange={(e) => setZoneFilter(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg bg-[#070A10] border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-sky-500/50 cursor-pointer"
                >
                  <option value="ALL">All Zones</option>
                  <option value="Zone 1">Zone 1</option>
                  <option value="Zone 2">Zone 2</option>
                  <option value="Zone 3">Zone 3</option>
                </select>

                <select
                  value={classFilter}
                  onChange={(e) => setClassFilter(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg bg-[#070A10] border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-sky-500/50 cursor-pointer"
                >
                  <option value="ALL">All Classes</option>
                  <option value="Business">Business</option>
                  <option value="Premium">Premium</option>
                  <option value="Economy">Economy</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[760px]">
                <thead>
                  <tr className="border-b border-slate-800/80 bg-[#0A0F18]/70 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    <th className="py-3 pl-5 pr-3">PASSENGER</th>
                    <th className="py-3 px-3">CLASS</th>
                    <th className="py-3 px-3">SEAT</th>
                    <th className="py-3 px-3">STATUS</th>
                    <th className="py-3 px-3">BAGS</th>
                    <th className="py-3 pl-3 pr-5 text-right">STAFF ACTIONS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-xs">
                  {filteredPassengers.map((p) => {
                    const st = PASSENGER_STATUS_STYLE[p.status];
                    const isBoarded = p.status === 'BOARDED';
                    return (
                      <tr key={p.id} className="hover:bg-[#101827]/70 transition-colors">
                        <td className="py-4 pl-5 pr-3 whitespace-nowrap">
                          <p className="font-semibold text-white text-sm">{p.name}</p>
                          <p className="font-mono text-[11px] text-slate-400 mt-0.5">
                            PNR {p.pnr} · {p.zone}
                          </p>
                        </td>

                        <td
                          className={`py-4 px-3 font-semibold whitespace-nowrap ${
                            p.cabin === 'Business'
                              ? 'text-[#38BDF8]'
                              : p.cabin === 'Premium'
                                ? 'text-white'
                                : 'text-slate-400'
                          }`}
                        >
                          {p.cabin}
                        </td>

                        <td className="py-4 px-3 font-mono font-bold text-white whitespace-nowrap">
                          {p.seat}
                        </td>

                        <td className="py-4 px-3 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border font-mono text-[10px] font-bold uppercase ${st.badge}`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                            {st.label}
                          </span>
                        </td>

                        <td className="py-4 px-3 font-mono text-slate-300 whitespace-nowrap">
                          {p.bags} {p.bags === 1 ? 'pc' : 'pcs'}
                        </td>

                        <td className="py-4 pl-3 pr-5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            {isBoarded ? (
                              <button
                                type="button"
                                onClick={() => openModal('details', p)}
                                className="px-3 py-1.5 rounded-lg bg-[#151E2E] hover:bg-[#1E293B] border border-slate-700/70 text-slate-200 text-[11px] font-semibold transition-colors"
                              >
                                View Details
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleMarkBoarded(p)}
                                className="px-3 py-1.5 rounded-lg bg-[#38BDF8] hover:bg-[#0EA5E9] text-[#080B11] text-[11px] font-bold transition-colors"
                              >
                                Mark Boarded
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => {
                                if (p.secondaryAction === 'Reassign Seat') {
                                  openModal('reassign', p);
                                } else if (p.secondaryAction === 'Print Bag Tag') {
                                  openModal('bagtag', p);
                                } else {
                                  openModal('details', p);
                                }
                              }}
                              className="px-3 py-1.5 rounded-lg bg-[#111827] hover:bg-[#1A2438] border border-slate-700/70 hover:border-sky-500/40 text-slate-300 hover:text-[#38BDF8] text-[11px] font-medium transition-colors"
                            >
                              {p.secondaryAction}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}

                  {filteredPassengers.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-xs text-slate-400">
                        No passengers match your current filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </GlassCard>
        </section>
      </main>

      {/* Interactive Staff Action Modals (Details / Reassign Seat / Print Bag Tag) */}
      <AnimatePresence>
        {activeModal && modalPassenger && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveModal(null)}
              className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
            >
              <div className="pointer-events-auto w-full max-w-[440px] rounded-2xl bg-[#0B111D] border border-slate-700/80 p-6 shadow-[0_24px_60px_rgba(0,0,0,0.75)]">
                {/* Modal Header */}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-[10px] font-bold tracking-widest text-[#38BDF8] uppercase">
                      {activeModal.type === 'details'
                        ? 'PASSENGER BOARDING RECORD'
                        : activeModal.type === 'reassign'
                          ? 'SEAT REASSIGNMENT'
                          : 'RFID BAG TAG DISPATCH'}
                    </p>
                    <h3 className="font-display font-bold text-lg text-white mt-1">
                      {modalPassenger.name}
                    </h3>
                    <p className="font-mono text-[11px] text-slate-400 mt-0.5">
                      PNR {modalPassenger.pnr} · {modalPassenger.zone} · AH-514 to DXB
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="w-8 h-8 rounded-lg bg-[#111827] hover:bg-[#1E293B] border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Modal Body by Type */}
                {activeModal.type === 'details' && (
                  <div className="mt-5 space-y-4">
                    <div className="grid grid-cols-2 gap-3 rounded-xl bg-[#070A10] border border-slate-800 p-4 font-mono text-xs">
                      <div>
                        <p className="text-[10px] text-slate-500 uppercase">CABIN CLASS</p>
                        <p className="font-bold text-[#38BDF8] mt-1">{modalPassenger.cabin}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-500 uppercase">ASSIGNED SEAT</p>
                        <p className="font-bold text-white mt-1">{modalPassenger.seat}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-500 uppercase">BOARDING STATUS</p>
                        <p className="font-bold text-emerald-400 mt-1">
                          {modalPassenger.status.replace('_', ' ')}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-500 uppercase">CHECKED BAGS</p>
                        <p className="font-bold text-white mt-1">
                          {modalPassenger.bags} {modalPassenger.bags === 1 ? 'pc' : 'pcs'}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => openModal('reassign', modalPassenger)}
                        className="px-3.5 py-2 rounded-xl bg-[#111827] hover:bg-[#1E293B] border border-slate-700 text-xs font-semibold text-slate-200"
                      >
                        Reassign Seat
                      </button>
                      <button
                        type="button"
                        onClick={() => openModal('bagtag', modalPassenger)}
                        className="px-3.5 py-2 rounded-xl bg-[#102438] hover:bg-[#16324E] border border-sky-500/35 text-xs font-semibold text-[#38BDF8]"
                      >
                        Print Bag Tag
                      </button>
                    </div>
                  </div>
                )}

                {activeModal.type === 'reassign' && (
                  <form onSubmit={handleSaveSeat} className="mt-5 space-y-4">
                    <div>
                      <label className="block font-mono text-[10px] font-semibold tracking-widest text-slate-400 uppercase mb-1.5">
                        CABIN TIER
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {(['Business', 'Premium', 'Economy'] as CabinTier[]).map((tier) => (
                          <button
                            key={tier}
                            type="button"
                            onClick={() => setDraftCabin(tier)}
                            className={`py-2 rounded-xl border text-xs font-semibold transition-colors ${
                              draftCabin === tier
                                ? 'bg-[#0E243B] border-sky-500/45 text-[#38BDF8]'
                                : 'bg-[#070A10] border-slate-800 text-slate-400 hover:text-white'
                            }`}
                          >
                            {tier}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block font-mono text-[10px] font-semibold tracking-widest text-slate-400 uppercase mb-1.5">
                        NEW SEAT NUMBER
                      </label>
                      <input
                        type="text"
                        required
                        value={draftSeat}
                        onChange={(e) => setDraftSeat(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#070A10] border border-slate-800 font-mono text-sm font-bold text-[#38BDF8] uppercase focus:outline-none focus:border-sky-500/60"
                      />
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {['03A', '04D', '12A', '14A', '18F', '22C'].map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => setDraftSeat(s)}
                            className={`px-2.5 py-1 rounded-md font-mono text-[11px] font-semibold border transition-colors ${
                              draftSeat.toUpperCase() === s
                                ? 'bg-[#38BDF8] border-[#38BDF8] text-[#080B11]'
                                : 'bg-[#070A10] border-slate-800 text-slate-300 hover:border-slate-600'
                            }`}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2.5 pt-2">
                      <button
                        type="button"
                        onClick={() => setActiveModal(null)}
                        className="px-4 py-2 rounded-xl bg-[#111827] border border-slate-800 text-xs font-semibold text-slate-300"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-xl bg-[#38BDF8] hover:bg-[#0EA5E9] text-[#080B11] text-xs font-bold"
                      >
                        Confirm Seat
                      </button>
                    </div>
                  </form>
                )}

                {activeModal.type === 'bagtag' && (
                  <div className="mt-5 space-y-4">
                    <div className="rounded-xl bg-[#070A10] border border-slate-800 p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-2 font-mono text-xs font-bold text-[#38BDF8]">
                          <Luggage className="w-4 h-4" />
                          TAG BG-{modalPassenger.pnr.slice(0, 4)}92
                        </span>
                        <span className="font-mono text-[10px] font-bold text-emerald-400">
                          SCALE #24A READY
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-slate-300 pt-2 border-t border-slate-800/80">
                        <span>Logged Weight</span>
                        <span className="font-mono font-bold text-white">{bagWeight} KG</span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-slate-300">
                        <span>Routing</span>
                        <span className="font-mono font-bold text-white">AH-514 → DXB (T3)</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2.5">
                      <button
                        type="button"
                        onClick={() => setActiveModal(null)}
                        className="px-4 py-2 rounded-xl bg-[#111827] border border-slate-800 text-xs font-semibold text-slate-300"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handlePrintBagTag}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#38BDF8] hover:bg-[#0EA5E9] text-[#080B11] text-xs font-bold"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        Print &amp; Log Bag (+1 pc)
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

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
