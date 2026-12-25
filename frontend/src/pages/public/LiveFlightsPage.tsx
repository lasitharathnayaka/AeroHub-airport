import { Fragment, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BellRing,
  ChevronDown,
  PlaneLanding,
  PlaneTakeoff,
  Search,
} from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import StatusBadge from '@/components/ui/StatusBadge';
import type { FlightStatus } from '@/types/flight';

type BoardMode = 'departures' | 'arrivals';
type StatusFilter = 'ALL' | FlightStatus;

interface LiveFlight {
  id: string;
  flightNumber: string;
  city: string;
  code: string;
  airline: string;
  airlineCode: string;
  scheduled: string;
  estimated: string | null;
  terminal: string;
  gate: string;
  status: FlightStatus;
  duration: string;
  distance: string;
  aircraftModel: string;
  registration: string;
  gateAccess: string;
}

const DEPARTURES: LiveFlight[] = [
  {
    id: 'ul-504', flightNumber: 'UL 504', city: 'Colombo', code: 'CMB',
    airline: 'SriLankan Airlines', airlineCode: 'UL', scheduled: '14:25', estimated: '14:25',
    terminal: 'T2', gate: 'B18', status: 'BOARDING', duration: '10h 15m', distance: '7,840 km',
    aircraftModel: 'Airbus A330-300', registration: '4R-ALL', gateAccess: '7 min walk from Security B',
  },
  {
    id: 'sq-469', flightNumber: 'SQ 469', city: 'Singapore', code: 'SIN',
    airline: 'Singapore Airlines', airlineCode: 'SQ', scheduled: '14:50', estimated: '14:50',
    terminal: 'T3', gate: 'E12', status: 'ON_TIME', duration: '12h 15m', distance: '10,300 km',
    aircraftModel: 'Airbus A350-900', registration: '9V-SMF', gateAccess: '12 min via Skymetro from Security E',
  },
  {
    id: 'lh-455', flightNumber: 'LH 455', city: 'Frankfurt', code: 'FRA',
    airline: 'Lufthansa', airlineCode: 'LH', scheduled: '15:10', estimated: '15:10',
    terminal: 'T2', gate: 'B24', status: 'ON_TIME', duration: '1h 05m', distance: '287 km',
    aircraftModel: 'Boeing 787-9', registration: 'D-ABPA', gateAccess: '6 min walk from Security B',
  },
  {
    id: 'ba-117', flightNumber: 'BA 117', city: 'London', code: 'LHR',
    airline: 'British Airways', airlineCode: 'BA', scheduled: '15:35', estimated: '16:15',
    terminal: 'T1', gate: 'A04', status: 'DELAYED', duration: '1h 50m', distance: '788 km',
    aircraftModel: 'Airbus A320neo', registration: 'G-TTNA', gateAccess: '4 min walk from Security A',
  },
  {
    id: 'ek-215', flightNumber: 'EK 215', city: 'Dubai', code: 'DXB',
    airline: 'Emirates', airlineCode: 'EK', scheduled: '16:00', estimated: '16:00',
    terminal: 'T3', gate: 'E08', status: 'ON_TIME', duration: '6h 20m', distance: '4,770 km',
    aircraftModel: 'Boeing 777-300ER', registration: 'A6-EGO', gateAccess: '10 min via Skymetro from Security E',
  },
  {
    id: 'af-865', flightNumber: 'AF 865', city: 'Paris', code: 'CDG',
    airline: 'Air France', airlineCode: 'AF', scheduled: '16:30', estimated: null,
    terminal: 'T1', gate: 'A11', status: 'CANCELLED', duration: '1h 15m', distance: '488 km',
    aircraftModel: 'Airbus A220-300', registration: 'F-HZUA', gateAccess: 'Rebooking at Transfer Desk A',
  },
];

const ARRIVALS: LiveFlight[] = [
  {
    id: 'ul-503', flightNumber: 'UL 503', city: 'Colombo', code: 'CMB',
    airline: 'SriLankan Airlines', airlineCode: 'UL', scheduled: '13:40', estimated: '13:32',
    terminal: 'T2', gate: 'B16', status: 'ON_TIME', duration: '10h 40m', distance: '7,840 km',
    aircraftModel: 'Airbus A330-300', registration: '4R-ALN', gateAccess: 'Baggage Belt 21 • Arrivals Hall 2',
  },
  {
    id: 'lx-015', flightNumber: 'LX 015', city: 'New York', code: 'JFK',
    airline: 'Swiss', airlineCode: 'LX', scheduled: '14:05', estimated: '14:05',
    terminal: 'T3', gate: 'E22', status: 'BOARDING', duration: '7h 55m', distance: '6,320 km',
    aircraftModel: 'Boeing 777-300ER', registration: 'HB-JNA', gateAccess: 'Baggage Belt 28 • Arrivals Hall 3',
  },
  {
    id: 'qr-093', flightNumber: 'QR 093', city: 'Doha', code: 'DOH',
    airline: 'Qatar Airways', airlineCode: 'QR', scheduled: '14:45', estimated: '15:20',
    terminal: 'T3', gate: 'E05', status: 'DELAYED', duration: '6h 05m', distance: '4,520 km',
    aircraftModel: 'Airbus A350-1000', registration: 'A7-ANA', gateAccess: 'Baggage Belt 26 • Arrivals Hall 3',
  },
  {
    id: 'kl-1959', flightNumber: 'KL 1959', city: 'Amsterdam', code: 'AMS',
    airline: 'KLM', airlineCode: 'KL', scheduled: '15:15', estimated: '15:15',
    terminal: 'T1', gate: 'A09', status: 'ON_TIME', duration: '1h 25m', distance: '610 km',
    aircraftModel: 'Embraer E195-E2', registration: 'PH-NXA', gateAccess: 'Baggage Belt 12 • Arrivals Hall 1',
  },
];

const STATUS_FILTERS: { id: StatusFilter; label: string }[] = [
  { id: 'ALL', label: 'ALL' },
  { id: 'ON_TIME', label: 'ON TIME' },
  { id: 'BOARDING', label: 'BOARDING' },
  { id: 'DELAYED', label: 'DELAYED' },
  { id: 'CANCELLED', label: 'CANCELLED' },
];

const TERMINALS = ['All Terminals', 'T1', 'T2', 'T3'];

export default function LiveFlightsPage() {
  const [searchParams] = useSearchParams();
  const [mode, setMode] = useState<BoardMode>(
    searchParams.get('mode') === 'arrivals' ? 'arrivals' : 'departures'
  );
  const [query, setQuery] = useState<string>(searchParams.get('q') ?? '');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [terminal, setTerminal] = useState<string>('All Terminals');
  const [expandedId, setExpandedId] = useState<string | null>('ul-504');

  const flights = useMemo(() => {
    const source = mode === 'departures' ? DEPARTURES : ARRIVALS;
    const q = query.trim().toLowerCase();
    return source.filter((f) => {
      const matchesStatus = statusFilter === 'ALL' || f.status === statusFilter;
      const matchesTerminal = terminal === 'All Terminals' || f.terminal === terminal;
      const matchesQuery =
        !q ||
        f.flightNumber.toLowerCase().includes(q) ||
        f.city.toLowerCase().includes(q) ||
        f.code.toLowerCase().includes(q) ||
        f.airline.toLowerCase().includes(q);
      return matchesStatus && matchesTerminal && matchesQuery;
    });
  }, [mode, query, statusFilter, terminal]);

  return (
    <div className="min-h-screen bg-[#080B11] text-slate-100 flex flex-col">
      <Navbar variant="home" />

      <main className="max-w-[1380px] w-full mx-auto px-6 py-8 pb-16 flex-1">
        {/* Header */}
        <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 flex-wrap">
            <h1 className="font-display font-bold text-3xl sm:text-[40px] leading-tight tracking-tight text-white">
              Live Flight Board
            </h1>
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 font-mono text-[11px] font-semibold tracking-wider text-emerald-400 uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              AUTO-UPDATING
            </span>
          </div>

          <div className="inline-flex items-center p-1 rounded-xl bg-[#0D131F] border border-slate-800/80 self-start sm:self-auto">
            <Link
              to="/departures"
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                mode === 'departures'
                  ? 'bg-[#38BDF8] text-[#080B11] font-semibold shadow-[0_0_14px_rgba(56,189,248,0.3)] hover:bg-[#0EA5E9]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <PlaneTakeoff className="w-4 h-4" />
              Departures
            </Link>
            <button
              type="button"
              onClick={() => {
                setMode('arrivals');
                setExpandedId(null);
              }}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                mode === 'arrivals'
                  ? 'bg-[#38BDF8] text-[#080B11] font-semibold shadow-[0_0_14px_rgba(56,189,248,0.3)]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <PlaneLanding className="w-4 h-4" />
              Arrivals
            </button>
          </div>
        </section>

        {/* Filter Bar */}
        <section className="mt-6 rounded-2xl bg-[#0D131F] border border-slate-800/80 p-3 flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by flight number, city, or airline..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#070A10] border border-slate-800/90 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-500/50 transition-colors"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {STATUS_FILTERS.map((f) => {
              const active = statusFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setStatusFilter(f.id)}
                  className={`px-3 py-1.5 rounded-full font-mono text-[11px] font-semibold tracking-wider transition-colors border ${
                    active
                      ? 'bg-[#38BDF8] border-[#38BDF8] text-[#080B11]'
                      : 'bg-[#070A10] border-slate-800 text-slate-300 hover:text-white hover:border-slate-600'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}

            <span className="font-mono text-[11px] font-semibold tracking-wider text-slate-400 uppercase ml-1">
              TERMINAL
            </span>
            <select
              value={terminal}
              onChange={(e) => setTerminal(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-[#070A10] border border-slate-800 font-mono text-xs font-semibold text-white focus:outline-none focus:border-sky-500/50 cursor-pointer"
            >
              {TERMINALS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </section>

        {/* Flight Table */}
        <section className="mt-5 rounded-2xl bg-[#0D131F] border border-slate-800/80 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[900px]">
              <thead>
                <tr className="border-b border-slate-800/80 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <th className="py-4 pl-5 pr-3">FLIGHT</th>
                  <th className="py-4 px-3">{mode === 'departures' ? 'DESTINATION' : 'ORIGIN'}</th>
                  <th className="py-4 px-3">AIRLINE</th>
                  <th className="py-4 px-3">SCHEDULED</th>
                  <th className="py-4 px-3">ESTIMATED</th>
                  <th className="py-4 px-3">TERMINAL / GATE</th>
                  <th className="py-4 px-3">STATUS</th>
                  <th className="py-4 pl-3 pr-5 w-10" />
                </tr>
              </thead>
              <tbody className="text-sm">
                {flights.map((f) => {
                  const expanded = expandedId === f.id;
                  const isDelayed = f.status === 'DELAYED';
                  const isCancelled = f.status === 'CANCELLED';
                  const originCode = mode === 'departures' ? 'ZRH' : f.code;
                  const destCode = mode === 'departures' ? f.code : 'ZRH';
                  return (
                    <Fragment key={f.id}>
                      <tr
                        onClick={() => setExpandedId(expanded ? null : f.id)}
                        className={`cursor-pointer border-b border-slate-800/60 transition-colors ${
                          expanded ? 'bg-[#111A2A]' : 'hover:bg-[#101827]'
                        }`}
                      >
                        <td className="py-3.5 pl-5 pr-3">
                          <span className="inline-block px-2.5 py-1 rounded-md bg-[#070A10] border border-slate-700/80 font-mono text-xs font-bold text-white whitespace-nowrap">
                            {f.flightNumber}
                          </span>
                        </td>
                        <td className="py-3.5 px-3 font-semibold text-white whitespace-nowrap">
                          {f.city} ({f.code})
                        </td>
                        <td className="py-3.5 px-3 whitespace-nowrap">
                          <div className="flex items-center gap-2.5">
                            <span className="w-7 h-7 rounded-md bg-[#102336] border border-sky-500/20 flex items-center justify-center font-mono text-[10px] font-bold text-[#38BDF8]">
                              {f.airlineCode}
                            </span>
                            <span className="text-xs text-slate-400">{f.airline}</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-3">
                          <span className="inline-block px-2.5 py-1 rounded-md bg-[#070A10] border border-slate-800 font-mono text-xs font-bold text-white">
                            {f.scheduled}
                          </span>
                        </td>
                        <td
                          className={`py-3.5 px-3 font-mono text-xs font-bold ${
                            isDelayed ? 'text-amber-400' : isCancelled ? 'text-slate-500' : 'text-white'
                          }`}
                        >
                          {f.estimated ?? '—'}
                        </td>
                        <td className="py-3.5 px-3">
                          <span className="inline-block px-2.5 py-1 rounded-md bg-[#0C1B2E] border border-sky-500/20 font-mono text-[11px] font-semibold text-[#38BDF8] whitespace-nowrap">
                            {f.terminal} · {f.gate}
                          </span>
                        </td>
                        <td className="py-3.5 px-3">
                          <StatusBadge status={f.status} />
                        </td>
                        <td className="py-3.5 pl-3 pr-5 text-slate-400">
                          <ChevronDown
                            className={`w-4 h-4 transition-transform duration-200 ${
                              expanded ? 'rotate-180 text-white' : ''
                            }`}
                          />
                        </td>
                      </tr>

                      <AnimatePresence initial={false}>
                        {expanded && (
                          <tr className="border-b border-slate-800/60 bg-[#0A101A]">
                            <td colSpan={8} className="p-0">
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.22 }}
                                className="overflow-hidden"
                              >
                                <div className="px-5 py-4 flex flex-col lg:flex-row lg:items-center gap-6">
                                  {/* Route Arc Card */}
                                  <div className="rounded-xl bg-[#070A10] border border-slate-800 px-4 py-3 flex items-center gap-4 min-w-[290px]">
                                    <div>
                                      <p className="font-mono text-xs font-bold text-white">{originCode}</p>
                                      <p className="text-[10px] text-slate-500 mt-0.5">Origin</p>
                                    </div>
                                    <div className="flex-1 flex flex-col items-center">
                                      <svg viewBox="0 0 160 36" className="w-full h-8">
                                        <path
                                          d="M6 30 Q80 -6 154 30"
                                          fill="none"
                                          stroke="#334155"
                                          strokeWidth="1.5"
                                          strokeDasharray="3 4"
                                        />
                                        <path
                                          d="M6 30 Q55 0 108 16"
                                          fill="none"
                                          stroke="#38BDF8"
                                          strokeWidth="1.8"
                                          strokeLinecap="round"
                                        />
                                        <circle cx="108" cy="16" r="3.2" fill="#38BDF8" />
                                        <circle cx="108" cy="16" r="6" fill="#38BDF8" opacity="0.25" />
                                      </svg>
                                      <p className="font-mono text-[10px] text-[#38BDF8] -mt-0.5">
                                        {f.duration} · {f.distance}
                                      </p>
                                    </div>
                                    <div className="text-right">
                                      <p className="font-mono text-xs font-bold text-[#38BDF8]">{destCode}</p>
                                      <p className="text-[10px] text-slate-500 mt-0.5">Dest</p>
                                    </div>
                                  </div>

                                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                      <p className="font-mono text-[10px] font-semibold tracking-widest text-slate-400 uppercase">
                                        AIRCRAFT MODEL
                                      </p>
                                      <p className="text-sm font-semibold text-white mt-1">
                                        {f.aircraftModel} · Reg. {f.registration}
                                      </p>
                                    </div>
                                    <div>
                                      <p className="font-mono text-[10px] font-semibold tracking-widest text-slate-400 uppercase">
                                        {mode === 'departures' ? 'GATE ACCESS' : 'ARRIVAL INFO'}
                                      </p>
                                      <p className="text-sm text-[#38BDF8] mt-1">{f.gateAccess}</p>
                                    </div>
                                  </div>

                                  <Link
                                    to={`/flights/${encodeURIComponent(f.flightNumber.replace(/\s+/g, '-'))}`}
                                    onClick={(e) => e.stopPropagation()}
                                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#38BDF8] hover:bg-[#0EA5E9] text-[#080B11] text-sm font-semibold transition-all shadow-[0_0_18px_rgba(56,189,248,0.22)] shrink-0"
                                  >
                                    <BellRing className="w-4 h-4" />
                                    Track Flight
                                  </Link>
                                </div>
                              </motion.div>
                            </td>
                          </tr>
                        )}
                      </AnimatePresence>
                    </Fragment>
                  );
                })}

                {flights.length === 0 && (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-sm text-slate-400">
                      No flights match your current filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
