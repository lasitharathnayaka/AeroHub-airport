import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  DoorOpen,
  Luggage,
  Minus,
  Plane,
  Plus,
  Search,
} from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import StatusBadge from '@/components/ui/StatusBadge';
import CountdownTimer from '@/components/ui/CountdownTimer';
import { bookingApi } from '@/api/bookingApi';
import { flightApi } from '@/api/flightApi';
import { useAuth } from '@/store/AuthContext';
import type { ApiFlightDto } from '@/types/flight';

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

const STEPS = ['Select Flight', 'Select Seat', 'Boarding Pass'];

const FALLBACK_DEPARTURES: ApiFlightDto[] = [
  {
    id: 1,
    flightNumber: 'AH 514',
    airline: 'AeroHub / British Airways',
    origin: 'Zurich (ZRH)',
    destination: 'Dubai (DXB)',
    routeCode: 'ZRH → DXB',
    direction: 'DEPARTURE',
    stdTime: '14:30',
    etdTime: '14:30',
    terminal: 'T3',
    gateCode: 'B18',
    counterRange: 'Counter 24',
    status: 'BOARDING',
    aircraftModel: 'Boeing 787-9 Dreamliner',
    turnaroundStage: 3,
    loadPct: 97,
    subscribedPassengers: 242,
  },
  {
    id: 2,
    flightNumber: 'LH 455',
    airline: 'Lufthansa',
    origin: 'Zurich (ZRH)',
    destination: 'Frankfurt (FRA)',
    routeCode: 'ZRH → FRA',
    direction: 'DEPARTURE',
    stdTime: '14:35',
    etdTime: '15:05',
    terminal: 'T2',
    gateCode: 'B24',
    counterRange: 'C14-18',
    status: 'DELAYED',
    aircraftModel: 'Boeing 787-9 Dreamliner',
    turnaroundStage: 1,
    loadPct: 86,
    subscribedPassengers: 184,
  },
  {
    id: 3,
    flightNumber: 'LX 138',
    airline: 'Swiss International',
    origin: 'Zurich (ZRH)',
    destination: 'Hong Kong (HKG)',
    routeCode: 'ZRH → HKG',
    direction: 'DEPARTURE',
    stdTime: '14:45',
    etdTime: '14:45',
    terminal: 'T2',
    gateCode: 'B19',
    counterRange: 'C02-06',
    status: 'BOARDING',
    aircraftModel: 'Airbus A350-900 XWB',
    turnaroundStage: 3,
    loadPct: 91,
    subscribedPassengers: 246,
  },
  {
    id: 4,
    flightNumber: 'SQ 469',
    airline: 'Singapore Airlines',
    origin: 'Zurich (ZRH)',
    destination: 'Singapore (SIN)',
    routeCode: 'ZRH → SIN',
    direction: 'DEPARTURE',
    stdTime: '15:10',
    etdTime: '15:10',
    terminal: 'T3',
    gateCode: 'B28',
    counterRange: 'C20-24',
    status: 'ON TIME',
    aircraftModel: 'Airbus A350-900',
    turnaroundStage: 2,
    loadPct: 94,
    subscribedPassengers: 212,
  },
  {
    id: 5,
    flightNumber: 'AH 302',
    airline: 'AeroHub Flagship',
    origin: 'Zurich (ZRH)',
    destination: 'New York (JFK)',
    routeCode: 'ZRH → JFK',
    direction: 'DEPARTURE',
    stdTime: '21:45',
    etdTime: '21:45',
    terminal: 'T2',
    gateCode: 'B12',
    counterRange: 'C01-05',
    status: 'ON TIME',
    aircraftModel: 'Airbus A350-900',
    turnaroundStage: 2,
    loadPct: 95,
    subscribedPassengers: 268,
  },
  {
    id: 6,
    flightNumber: 'EK 088',
    airline: 'Emirates',
    origin: 'Zurich (ZRH)',
    destination: 'Dubai (DXB)',
    routeCode: 'ZRH → DXB',
    direction: 'DEPARTURE',
    stdTime: '15:25',
    etdTime: '15:25',
    terminal: 'T3',
    gateCode: 'A2',
    counterRange: 'C30-36',
    status: 'ON TIME',
    aircraftModel: 'Airbus A380-800',
    turnaroundStage: 2,
    loadPct: 93,
    subscribedPassengers: 410,
  },
];

export default function CheckInSeatMapPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const initialPnr = searchParams.get('pnr')?.toUpperCase() || '';
  const initialFlightParam = searchParams.get('flight')?.replace('-', ' ') || '';

  const [step, setStep] = useState<'select_flight' | 'select_seat'>(
    initialPnr || initialFlightParam ? 'select_seat' : 'select_flight'
  );
  const [flightSearch, setFlightSearch] = useState<string>('');
  const [pnr, setPnr] = useState<string>(initialPnr || 'NEW');
  const [availableFlights, setAvailableFlights] = useState<ApiFlightDto[]>(FALLBACK_DEPARTURES);
  const [selectedSeat, setSelectedSeat] = useState<string>('14A');
  const [occupiedSeats, setOccupiedSeats] = useState<Set<string>>(() => new Set(OCCUPIED));
  const [passengerName, setPassengerName] = useState<string>(user?.fullName || 'Elena Vance');
  const [flightNumber, setFlightNumber] = useState<string>(initialFlightParam || 'AH 302');
  const [routeDisplay, setRouteDisplay] = useState<string>('ZRH → JFK');
  const [selectedAircraft, setSelectedAircraft] = useState<string>('Airbus A350-900');
  const [selectedGate, setSelectedGate] = useState<string>('B12');
  const [viewMode, setViewMode] = useState<ViewMode>('iso');
  const [zoom, setZoom] = useState<number>(1);
  const [confirmed, setConfirmed] = useState<boolean>(false);
  const [seatError, setSeatError] = useState<string | null>(null);

  useEffect(() => {
    if (user?.fullName) {
      setPassengerName(user.fullName);
    }
  }, [user?.fullName]);

  // Load live flights from Neon so passenger can select any flight to book & check in
  useEffect(() => {
    flightApi
      .list('DEPARTURE')
      .then((rows) => {
        if (rows.length > 0) {
          setAvailableFlights(rows);
          if (!initialPnr) {
            const matched =
              rows.find((f) => f.flightNumber.toLowerCase() === initialFlightParam.toLowerCase()) ||
              rows[0];
            setFlightNumber(matched.flightNumber);
            setRouteDisplay(matched.routeCode);
          }
        }
      })
      .catch(() => {});
  }, [initialPnr, initialFlightParam]);

  // Load existing PNR booking if ?pnr= was passed
  useEffect(() => {
    if (!initialPnr) return;
    bookingApi
      .lookup(initialPnr)
      .then((b) => {
        setPnr(b.pnr);
        setPassengerName(user?.fullName || b.passengerName);
        setFlightNumber(b.flightNumber);
        setRouteDisplay(`${b.originCode} → ${b.destinationCode}`);
        if (b.seatNumber) setSelectedSeat(b.seatNumber.replace(/^0/, ''));
      })
      .catch(() => {});
  }, [initialPnr, user?.fullName]);

  // Refresh occupied seats whenever the selected flight changes
  useEffect(() => {
    bookingApi
      .getOccupiedSeats(flightNumber)
      .then((serverOccupied) => {
        const merged = new Set(OCCUPIED);
        serverOccupied.forEach((s) => merged.add(s.replace(/^0/, '')));
        setOccupiedSeats(merged);
      })
      .catch(() => {
        setOccupiedSeats(new Set(OCCUPIED));
      });
  }, [flightNumber]);

  const handleSelectFlight = (nextFlightNum: string) => {
    const found = availableFlights.find((f) => f.flightNumber === nextFlightNum);
    setFlightNumber(nextFlightNum);
    if (found) {
      setRouteDisplay(found.routeCode);
      setSelectedAircraft(found.aircraftModel);
      setSelectedGate(found.gateCode);
    }
    setPnr('NEW');
    setConfirmed(false);
    setSeatError(null);
    setStep('select_seat');
  };

  const filteredFlights = availableFlights.filter((f) => {
    const q = flightSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      f.flightNumber.toLowerCase().includes(q) ||
      f.destination.toLowerCase().includes(q) ||
      f.airline.toLowerCase().includes(q) ||
      f.routeCode.toLowerCase().includes(q) ||
      f.gateCode.toLowerCase().includes(q)
    );
  });

  const currentStep = confirmed ? 3 : step === 'select_flight' ? 1 : 2;
  const cabinClass = getCabinClass(selectedSeat);
  const baggage =
    cabinClass === 'BUSINESS'
      ? '2 × 32 KG + 2 × 7 KG'
      : cabinClass === 'PREMIUM ECONOMY'
        ? '2 × 28 KG + 7 KG'
        : '2 × 23 KG + 7 KG';


  const handleSeatClick = (seatId: string) => {
    if (occupiedSeats.has(seatId) || confirmed) return;
    setSelectedSeat(seatId);
  };

  const renderSeat = (seatId: string) => {
    const occupied = occupiedSeats.has(seatId);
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
            <div className="flex items-center gap-3 flex-wrap">
              {step === 'select_seat' && !confirmed && (
                <button
                  type="button"
                  onClick={() => setStep('select_flight')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#070A10] hover:bg-[#131C2E] border border-slate-700/80 text-xs font-semibold text-slate-200 transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-[#38BDF8]" />
                  Change Flight
                </button>
              )}
              <h1 className="font-display font-bold text-xl sm:text-2xl text-white tracking-tight">
                {step === 'select_flight'
                  ? 'Select Your Flight for Check-In'
                  : 'Online Check-In & Seat Selection'}
              </h1>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              {step === 'select_flight'
                ? 'Choose your departing flight below to open the interactive cabin seat map and generate your digital boarding pass.'
                : `Select your preferred cabin position for ${flightNumber} (${routeDisplay}) before generating your digital boarding pass.`}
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

        {step === 'select_flight' ? (
          <section className="space-y-5">
            {/* Search Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={flightSearch}
                  onChange={(e) => setFlightSearch(e.target.value)}
                  placeholder="Search flight number, destination, or airline..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#0D131F] border border-slate-800 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-500/60"
                />
              </div>
              <span className="font-mono text-xs text-slate-400">
                {filteredFlights.length} DEPARTURES OPEN FOR CHECK-IN
              </span>
            </div>

            {/* Flight Selection Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredFlights.map((flight) => {
                const badgeStatus =
                  flight.status === 'BOARDING'
                    ? 'BOARDING'
                    : flight.status === 'DELAYED'
                    ? 'DELAYED'
                    : flight.status === 'CANCELLED'
                    ? 'CANCELLED'
                    : 'ON_TIME';

                return (
                  <motion.div
                    key={flight.id}
                    whileHover={{ y: -3 }}
                    transition={{ duration: 0.18 }}
                    className="rounded-2xl bg-[#0D131F] hover:bg-[#101929] border border-slate-800/85 hover:border-sky-500/45 p-5 flex flex-col justify-between gap-4 transition-colors shadow-[0_12px_30px_rgba(0,0,0,0.3)]"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-[#0A1526] border border-sky-500/25 flex items-center justify-center shrink-0">
                            <Plane className="w-4 h-4 text-[#38BDF8] -rotate-45" />
                          </div>
                          <div>
                            <p className="font-mono text-base font-bold text-white leading-none">
                              {flight.flightNumber}
                            </p>
                            <p className="text-xs text-slate-400 mt-1">{flight.airline}</p>
                          </div>
                        </div>
                        <StatusBadge status={badgeStatus} />
                      </div>

                      <div className="mt-4 rounded-xl bg-[#070A10] border border-slate-800/80 p-3.5">
                        <p className="font-mono text-lg font-bold text-[#38BDF8]">
                          {flight.routeCode}
                        </p>
                        <p className="text-xs text-slate-300 mt-0.5">{flight.destination}</p>
                        <div className="mt-3 pt-2.5 border-t border-slate-800/80 grid grid-cols-3 gap-2 font-mono text-[11px]">
                          <div className="flex items-center gap-1.5 text-slate-300">
                            <Clock className="w-3.5 h-3.5 text-[#38BDF8]" />
                            {flight.etdTime}
                          </div>
                          <div className="flex items-center gap-1.5 text-slate-300">
                            <DoorOpen className="w-3.5 h-3.5 text-emerald-400" />
                            Gate {flight.gateCode}
                          </div>
                          <div className="text-right text-slate-400">{flight.terminal}</div>
                        </div>
                      </div>

                      <p className="font-mono text-[10px] text-slate-500 uppercase tracking-wider mt-3">
                        {flight.aircraftModel} · {flight.loadPct}% BOOKED
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={flight.status === 'CANCELLED'}
                      onClick={() => handleSelectFlight(flight.flightNumber)}
                      className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#38BDF8] hover:bg-[#0EA5E9] disabled:opacity-40 text-[#080B11] text-xs font-bold transition-all shadow-[0_0_16px_rgba(56,189,248,0.2)]"
                    >
                      Select Flight &amp; Choose Seat
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </motion.div>
                );
              })}
            </div>
          </section>
        ) : (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Seat Map Card */}
          <div className="lg:col-span-8 rounded-2xl bg-[#0D131F] border border-slate-800/80 p-5 sm:p-6">
            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] font-semibold tracking-widest text-[#38BDF8] uppercase">
                  {selectedAircraft.toUpperCase()} · GATE {selectedGate} · CROSS-SECTION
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
                <h2 className="font-display font-bold text-xl text-white mt-1">{passengerName}</h2>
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
                  <p className="font-mono text-lg font-bold text-white mt-1">{flightNumber}</p>
                </div>
                <div>
                  <p className="font-mono text-[10px] tracking-widest text-slate-400 uppercase">
                    ROUTE
                  </p>
                  <p className="font-mono text-lg font-bold text-[#38BDF8] mt-1">{routeDisplay}</p>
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

            {seatError && (
              <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">
                {seatError}
              </p>
            )}

            <button
              type="button"
              onClick={async () => {
                setSeatError(null);
                setConfirmed(true);
                const mappedCabin =
                  cabinClass === 'BUSINESS'
                    ? 'Business'
                    : cabinClass === 'PREMIUM ECONOMY'
                    ? 'Premium'
                    : 'Economy';
                try {
                  let finalPnr = pnr;
                  if (!initialPnr || pnr === 'NEW') {
                    const created = await bookingApi.bookAndCheckIn({
                      flightNumber,
                      passengerName,
                      userEmail: user?.email,
                      seatNumber: selectedSeat,
                      cabinClass: mappedCabin,
                    });
                    finalPnr = created.pnr;
                    setPnr(created.pnr);
                  } else {
                    await bookingApi.checkIn(pnr, selectedSeat, mappedCabin);
                  }
                  window.setTimeout(() => {
                    navigate(
                      `/boarding-pass?seat=${encodeURIComponent(selectedSeat)}&pnr=${encodeURIComponent(finalPnr)}`
                    );
                  }, 350);
                } catch (err: unknown) {
                  setConfirmed(false);
                  const msg =
                    typeof err === 'object' &&
                    err !== null &&
                    'response' in err &&
                    (err as { response?: { data?: { message?: string } } }).response?.data?.message;
                  setSeatError(msg || 'Could not confirm seat. Please pick another available seat.');
                }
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
        )}
      </main>
      <Footer />
    </div>
  );
}
