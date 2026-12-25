import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Clock,
  DoorOpen,
  Megaphone,
  Plane,
  Radio,
  SlidersHorizontal,
  Users,
  X,
} from 'lucide-react';
import StaffSidebar from '@/components/layout/StaffSidebar';
import GlassCard from '@/components/ui/GlassCard';
import StatusBadge from '@/components/ui/StatusBadge';
import type { FlightStatus } from '@/types/flight';

interface DispatchFlight {
  id: string;
  flightNumber: string;
  aircraftShort: string;
  aircraftFull: string;
  destination: string;
  routeCode: string;
  std: string;
  etd: string;
  varianceLabel: string;
  counters: string;
  gate: string;
  terminal: 'Terminal A' | 'Terminal B';
  status: FlightStatus;
  subscribers: number;
  note: string;
}

const INITIAL_DISPATCH_FLIGHTS: DispatchFlight[] = [
  {
    id: 'lh-455',
    flightNumber: 'LH 455',
    aircraftShort: 'B787-9',
    aircraftFull: 'Boeing 787-9 Dreamliner',
    destination: 'Frankfurt',
    routeCode: 'ZRH → FRA',
    std: '14:35',
    etd: '15:05',
    varianceLabel: '+30m variance',
    counters: 'C14-18',
    gate: 'B24',
    terminal: 'Terminal B',
    status: 'DELAYED',
    subscribers: 184,
    note: 'Inbound aircraft turnaround delay at Gate B24. Boarding expected to commence at 14:40 UTC.',
  },
  {
    id: 'lx-138',
    flightNumber: 'LX 138',
    aircraftShort: 'A350-900',
    aircraftFull: 'Airbus A350-900 XWB',
    destination: 'Hong Kong',
    routeCode: 'ZRH → HKG',
    std: '14:45',
    etd: '14:45',
    varianceLabel: 'On schedule',
    counters: 'C02-06',
    gate: 'B19',
    terminal: 'Terminal B',
    status: 'BOARDING',
    subscribers: 246,
    note: 'Groups 1 and 2 currently boarding via biometric e-Gates at Gate B19.',
  },
  {
    id: 'sq-469',
    flightNumber: 'SQ 469',
    aircraftShort: 'A350-900',
    aircraftFull: 'Airbus A350-900 XWB',
    destination: 'Singapore (SIN)',
    routeCode: 'ZRH → SIN',
    std: '15:10',
    etd: '15:10',
    varianceLabel: 'On schedule',
    counters: 'C20-24',
    gate: 'B28',
    terminal: 'Terminal B',
    status: 'ON_TIME',
    subscribers: 312,
    note: 'Aircraft fueling complete. Cabin crew briefing underway at Stand B28.',
  },
  {
    id: 'lh-1191',
    flightNumber: 'LH 1191',
    aircraftShort: 'A321neo',
    aircraftFull: 'Airbus A321neo',
    destination: 'Munich (MUC)',
    routeCode: 'ZRH → MUC',
    std: '15:40',
    etd: '15:40',
    varianceLabel: 'On schedule',
    counters: 'C08-10',
    gate: 'A12',
    terminal: 'Terminal A',
    status: 'ON_TIME',
    subscribers: 129,
    note: 'Turnaround on track. Boarding starts 35 minutes before departure.',
  },
  {
    id: 'ul-504',
    flightNumber: 'UL 504',
    aircraftShort: 'A330-300 · 212 PAX',
    aircraftFull: 'Airbus A330-300',
    destination: 'Colombo (CMB)',
    routeCode: 'ZRH → CMB',
    std: '16:05',
    etd: '--:--',
    varianceLabel: 'Flight cancelled',
    counters: 'C11-13',
    gate: '--',
    terminal: 'Terminal B',
    status: 'CANCELLED',
    subscribers: 212,
    note: 'Cancelled due to crew duty limitations. Passengers directed to Transfer Desk B.',
  },
  {
    id: 'lx-288',
    flightNumber: 'LX 288',
    aircraftShort: 'B777-300ER',
    aircraftFull: 'Boeing 777-300ER',
    destination: 'Johannesburg',
    routeCode: 'ZRH → JNB',
    std: '16:30',
    etd: '16:30',
    varianceLabel: 'On schedule',
    counters: 'C01-05',
    gate: 'B22',
    terminal: 'Terminal B',
    status: 'ON_TIME',
    subscribers: 278,
    note: 'Widebody catering and cargo loading progressing normally at Stand B22.',
  },
];

function getUtcTimeString(): string {
  const now = new Date();
  const hh = String(now.getUTCHours()).padStart(2, '0');
  const mm = String(now.getUTCMinutes()).padStart(2, '0');
  const ss = String(now.getUTCSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss} UTC`;
}

export default function StaffDashboardPage() {
  const [flights, setFlights] = useState<DispatchFlight[]>(INITIAL_DISPATCH_FLIGHTS);
  const [selectedId, setSelectedId] = useState<string>(INITIAL_DISPATCH_FLIGHTS[0].id);
  const [terminalFilter, setTerminalFilter] = useState<'ALL' | 'Terminal A' | 'Terminal B'>('ALL');
  const [drawerOpen, setDrawerOpen] = useState<boolean>(true);
  const [utcTime, setUtcTime] = useState<string>(getUtcTimeString);
  const [toast, setToast] = useState<string | null>(null);

  const selectedFlight = useMemo(
    () => flights.find((f) => f.id === selectedId) ?? flights[0],
    [flights, selectedId]
  );

  // Local draft form state for the right dispatch drawer
  const [draftStatus, setDraftStatus] = useState<FlightStatus>(selectedFlight.status);
  const [draftEtd, setDraftEtd] = useState<string>(
    selectedFlight.etd === '--:--' ? selectedFlight.std : selectedFlight.etd
  );
  const [draftNote, setDraftNote] = useState<string>(selectedFlight.note);

  useEffect(() => {
    setDraftStatus(selectedFlight.status);
    setDraftEtd(selectedFlight.etd === '--:--' ? selectedFlight.std : selectedFlight.etd);
    setDraftNote(selectedFlight.note);
  }, [selectedFlight]);

  useEffect(() => {
    const id = window.setInterval(() => setUtcTime(getUtcTimeString()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const visibleFlights = useMemo(() => {
    if (terminalFilter === 'ALL') return flights;
    return flights.filter((f) => f.terminal === terminalFilter);
  }, [flights, terminalFilter]);

  const delayedCount = useMemo(
    () => flights.filter((f) => f.status === 'DELAYED').length,
    [flights]
  );

  const boardingCount = useMemo(
    () => flights.filter((f) => f.status === 'BOARDING').length + 3,
    [flights]
  );

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2600);
  };

  const handleSelectFlight = (id: string) => {
    setSelectedId(id);
    setDrawerOpen(true);
  };

  const handleCycleTerminal = () => {
    setTerminalFilter((prev) =>
      prev === 'ALL' ? 'Terminal B' : prev === 'Terminal B' ? 'Terminal A' : 'ALL'
    );
  };

  const handleBroadcastUpdate = () => {
    setFlights((prev) =>
      prev.map((f) =>
        f.id === selectedFlight.id
          ? {
              ...f,
              status: draftStatus,
              etd: draftStatus === 'CANCELLED' ? '--:--' : draftEtd,
              note: draftNote,
            }
          : f
      )
    );
    showToast(
      `Broadcasted ${draftStatus.replace('_', ' ')} update for ${selectedFlight.flightNumber} to ${selectedFlight.subscribers} passengers`
    );
  };

  const handleDiscard = () => {
    setDraftStatus(selectedFlight.status);
    setDraftEtd(selectedFlight.etd === '--:--' ? selectedFlight.std : selectedFlight.etd);
    setDraftNote(selectedFlight.note);
    showToast('Changes discarded');
  };

  return (
    <div className="min-h-screen bg-[#080B11] text-slate-100 flex">
      {/* Left Staff Sidebar */}
      <StaffSidebar />

      {/* Center Operations Workspace */}
      <main className="flex-1 min-w-0 px-6 py-6 overflow-y-auto">
        {/* Top Bar */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 font-mono text-[10px] font-semibold tracking-wider text-emerald-400 uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                OPS SYNC LIVE
              </span>
              <span className="font-mono text-[11px] text-slate-400 uppercase tracking-wider">
                ZRH INTL · {terminalFilter === 'ALL' ? 'TERMINAL B' : terminalFilter.toUpperCase()}
              </span>
            </div>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-white tracking-tight mt-1.5">
              My Airline Flights
            </h1>
          </div>

          <div className="flex items-center gap-2.5 self-start sm:self-auto">
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#0D131F] border border-slate-800/80 font-mono text-xs font-semibold text-white">
              <Clock className="w-3.5 h-3.5 text-[#38BDF8]" />
              <span className="tabular-nums">{utcTime}</span>
            </div>
            <button
              type="button"
              onClick={handleCycleTerminal}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#0D131F] hover:bg-[#151E2E] border border-slate-800/80 text-xs font-medium text-slate-200 transition-colors"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
              {terminalFilter === 'ALL' ? 'Filter Terminal' : terminalFilter}
            </button>
          </div>
        </header>

        {/* 2x2 KPI Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
          <GlassCard className="p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-semibold tracking-widest text-slate-400 uppercase">
                ACTIVE FLIGHTS
              </span>
              <Plane className="w-4 h-4 text-[#38BDF8] -rotate-45" />
            </div>
            <div className="mt-3 flex items-baseline justify-between gap-2">
              <span className="font-mono text-2xl font-bold text-white">18</span>
              <span className="font-mono text-[11px] font-semibold text-emerald-400 uppercase">
                14 ON SCHEDULE
              </span>
            </div>
          </GlassCard>

          <GlassCard className="p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-semibold tracking-widest text-slate-400 uppercase">
                BOARDING NOW
              </span>
              <DoorOpen className="w-4 h-4 text-[#38BDF8]" />
            </div>
            <div className="mt-3 flex items-baseline justify-between gap-2">
              <span className="font-mono text-2xl font-bold text-white">{boardingCount}</span>
              <span className="font-mono text-[11px] font-semibold text-[#38BDF8] uppercase">
                GATES B18–B29
              </span>
            </div>
          </GlassCard>

          <GlassCard className="p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-semibold tracking-widest text-slate-400 uppercase">
                DELAYED
              </span>
              <AlertTriangle className="w-4 h-4 text-amber-400" />
            </div>
            <div className="mt-3 flex items-baseline justify-between gap-2">
              <span className="font-mono text-2xl font-bold text-amber-400">{delayedCount}</span>
              <span className="font-mono text-[11px] font-semibold text-amber-400 uppercase">
                AVG +28 MIN
              </span>
            </div>
          </GlassCard>

          <GlassCard className="p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-semibold tracking-widest text-slate-400 uppercase">
                PASSENGERS CHECKED IN
              </span>
              <Users className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="mt-3 flex items-baseline justify-between gap-2">
              <span className="font-mono text-2xl font-bold text-white">3,412</span>
              <span className="font-mono text-[11px] font-semibold text-emerald-400 uppercase">
                91.4% LOAD
              </span>
            </div>
          </GlassCard>
        </section>

        {/* Departure Dispatch Queue */}
        <GlassCard className="mt-6 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display font-bold text-base text-white">
                Departure Dispatch Queue
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Select a flight row to update status, gate assignment, or broadcast passenger alerts.
              </p>
            </div>
            <span className="font-mono text-[11px] text-slate-400 uppercase">
              SHOWING {visibleFlights.length} OF 18
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[740px]">
              <thead>
                <tr className="border-b border-slate-800/80 bg-[#0A0F18]/70 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  <th className="py-3 pl-5 pr-3">FLIGHT</th>
                  <th className="py-3 px-3">ROUTE</th>
                  <th className="py-3 px-3">STD / ETD</th>
                  <th className="py-3 px-3">COUNTER / GATE</th>
                  <th className="py-3 px-3">STATUS</th>
                  <th className="py-3 pl-3 pr-5 text-right">ACTIONS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-xs">
                {visibleFlights.map((flight) => {
                  const isSelected = flight.id === selectedFlight.id;
                  const isDelayed = flight.status === 'DELAYED';
                  const isCancelled = flight.status === 'CANCELLED';
                  return (
                    <tr
                      key={flight.id}
                      onClick={() => handleSelectFlight(flight.id)}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-[#121D30]/85' : 'hover:bg-[#101827]/70'
                      }`}
                    >
                      <td
                        className={`py-4 pl-5 pr-3 border-l-2 whitespace-nowrap ${
                          isSelected ? 'border-l-[#38BDF8]' : 'border-l-transparent'
                        }`}
                      >
                        <p className="font-mono font-bold text-white text-sm">
                          {flight.flightNumber}
                        </p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {flight.aircraftShort}
                        </p>
                      </td>

                      <td className="py-4 px-3 whitespace-nowrap">
                        <p className="font-semibold text-white">{flight.destination}</p>
                        <p className="font-mono text-[11px] text-slate-400 mt-0.5">
                          {flight.routeCode}
                        </p>
                      </td>

                      <td className="py-4 px-3 font-mono whitespace-nowrap">
                        <p
                          className={`font-bold text-sm ${
                            isDelayed
                              ? 'text-amber-400'
                              : isCancelled
                                ? 'text-red-400'
                                : 'text-white'
                          }`}
                        >
                          {flight.etd}
                        </p>
                        <p
                          className={`text-[11px] text-slate-500 mt-0.5 ${
                            isDelayed || isCancelled ? 'line-through' : ''
                          }`}
                        >
                          {isDelayed || isCancelled ? flight.std : `STD ${flight.std}`}
                        </p>
                      </td>

                      <td className="py-4 px-3 whitespace-nowrap">
                        <span className="inline-block px-2 py-0.5 rounded bg-[#070A10] border border-slate-800 font-mono text-[10px] font-semibold text-slate-300">
                          {flight.counters}
                        </span>
                        <p
                          className={`font-mono font-bold text-xs mt-1 ${
                            isCancelled ? 'text-slate-500' : 'text-[#38BDF8]'
                          }`}
                        >
                          {flight.gate}
                        </p>
                      </td>

                      <td className="py-4 px-3 whitespace-nowrap">
                        <StatusBadge status={flight.status} />
                      </td>

                      <td className="py-4 pl-3 pr-5 text-right whitespace-nowrap">
                        <div className="inline-flex flex-col items-end gap-1.5">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSelectFlight(flight.id);
                            }}
                            className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-colors ${
                              isSelected
                                ? 'bg-[#38BDF8] text-[#080B11]'
                                : 'bg-[#151E2E] hover:bg-[#1E293B] border border-slate-700/70 text-slate-200'
                            }`}
                          >
                            Update Status
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSelectFlight(flight.id);
                              showToast(`Gate & counter editor focused for ${flight.flightNumber}`);
                            }}
                            className="px-2.5 py-1 rounded-md bg-[#0A0F18] hover:bg-[#151E2E] border border-slate-800 text-[10px] font-medium text-slate-300 transition-colors"
                          >
                            Edit Counter/Gate
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </GlassCard>
      </main>

      {/* Right Live Dispatch Control Drawer */}
      {drawerOpen && (
        <aside className="w-full xl:w-[350px] shrink-0 bg-[#0A0E17] border-l border-slate-800/80 p-6 flex flex-col justify-between">
          <div>
            {/* Drawer Header */}
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] font-bold tracking-widest text-[#38BDF8] uppercase">
                  LIVE DISPATCH CONTROL
                </p>
                <h2 className="font-display font-bold text-xl text-white mt-1">
                  Update Flight Status
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close dispatch panel"
                onClick={() => setDrawerOpen(false)}
                className="w-8 h-8 rounded-lg bg-[#111827] hover:bg-[#1E293B] border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Selected Flight Summary Box */}
            <div className="mt-5 rounded-xl bg-[#101622] border border-slate-800/80 p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-base text-white">
                    {selectedFlight.flightNumber}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#0C2136] border border-sky-500/25 font-mono text-[10px] font-bold text-[#38BDF8]">
                    {selectedFlight.routeCode}
                  </span>
                </div>
                <span className="font-mono text-[11px] font-semibold text-slate-400">
                  GATE {selectedFlight.gate}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 mt-2 text-xs text-slate-400">
                <span>{selectedFlight.aircraftFull}</span>
                <span className="font-mono text-[11px]">{selectedFlight.counters}</span>
              </div>
            </div>

            {/* Dispatch Form */}
            <div className="mt-5 space-y-4">
              <div>
                <label className="block font-mono text-[10px] font-semibold tracking-widest text-slate-400 uppercase mb-1.5">
                  FLIGHT STATUS
                </label>
                <select
                  value={draftStatus}
                  onChange={(e) => setDraftStatus(e.target.value as FlightStatus)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#101622] border border-slate-800 text-xs font-mono font-semibold text-white focus:outline-none focus:border-sky-500/50 cursor-pointer"
                >
                  <option value="ON_TIME">ON TIME</option>
                  <option value="BOARDING">BOARDING</option>
                  <option value="DELAYED">DELAYED</option>
                  <option value="CANCELLED">CANCELLED</option>
                </select>
              </div>

              <div>
                <label className="block font-mono text-[10px] font-semibold tracking-widest text-slate-400 uppercase mb-1.5">
                  NEW ESTIMATED DEPARTURE (UTC)
                </label>
                <input
                  type="time"
                  value={draftEtd}
                  onChange={(e) => setDraftEtd(e.target.value)}
                  disabled={draftStatus === 'CANCELLED'}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#101622] border border-slate-800 font-mono text-xs font-semibold text-white focus:outline-none focus:border-sky-500/50 disabled:opacity-50"
                />
                <p className="text-[11px] text-slate-400 mt-1.5">
                  Scheduled departure:{' '}
                  <span className="font-mono font-semibold text-slate-200">
                    {selectedFlight.std} UTC
                  </span>{' '}
                  ({selectedFlight.varianceLabel})
                </p>
              </div>

              <div>
                <label className="block font-mono text-[10px] font-semibold tracking-widest text-slate-400 uppercase mb-1.5">
                  OPERATIONAL REASON / PASSENGER NOTE
                </label>
                <textarea
                  rows={4}
                  value={draftNote}
                  onChange={(e) => setDraftNote(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#101622] border border-slate-800 text-xs text-slate-200 leading-relaxed focus:outline-none focus:border-sky-500/50 resize-none"
                />
              </div>

              {/* Subscriber Impact Box */}
              <div className="rounded-xl bg-[#0B1B2B] border border-sky-500/35 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-white">
                  <Radio className="w-4 h-4 text-[#38BDF8]" />
                  <span>{selectedFlight.subscribers} Subscribed Passengers</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed mt-1.5">
                  Push alert will sync to Wallet Passes, Gate Screens, and AeroHub Live Board.
                </p>
              </div>
            </div>
          </div>

          {/* Bottom Drawer Actions */}
          <div className="mt-6 pt-4 border-t border-slate-800/70 space-y-2.5">
            <button
              type="button"
              onClick={handleBroadcastUpdate}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#38BDF8] hover:bg-[#0EA5E9] text-[#080B11] text-xs font-bold transition-all shadow-[0_0_20px_rgba(56,189,248,0.25)]"
            >
              <Megaphone className="w-4 h-4" />
              Broadcast Live Update
            </button>
            <button
              type="button"
              onClick={handleDiscard}
              className="w-full px-4 py-2.5 rounded-xl bg-[#111827] hover:bg-[#1A2438] border border-slate-800 text-slate-300 text-xs font-semibold transition-colors"
            >
              Discard Changes
            </button>
          </div>
        </aside>
      )}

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
