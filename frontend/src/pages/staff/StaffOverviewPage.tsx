import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  CheckCircle2,
  Clock,
  DoorOpen,
  Luggage,
  MonitorCheck,
  Plane,
  Radio,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import StaffSidebar from '@/components/layout/StaffSidebar';
import { useNotifications } from '@/store/NotificationContext';
import { flightApi } from '@/api/flightApi';

interface TurnaroundItem {
  id: string;
  flight: string;
  route: string;
  aircraft: string;
  gate: string;
  etd: string;
  status: 'BOARDING' | 'DELAYED' | 'FUELING' | 'READY';
  stageIndex: number; // 0: Catering, 1: Fueling, 2: Baggage, 3: Boarding, 4: Ready
  loadPct: number;
}

const TURNAROUND_STAGES = ['Catering', 'Fueling', 'Baggage', 'Boarding', 'Pushback'] as const;

const INITIAL_TURNAROUNDS: TurnaroundItem[] = [
  {
    id: 'ah514',
    flight: 'AH 514',
    route: 'ZRH → DXB',
    aircraft: 'B787-9 Dreamliner',
    gate: 'B18',
    etd: '14:30 UTC',
    status: 'BOARDING',
    stageIndex: 3,
    loadPct: 97,
  },
  {
    id: 'lx138',
    flight: 'LX 138',
    route: 'ZRH → HKG',
    aircraft: 'A350-900 XWB',
    gate: 'B19',
    etd: '14:45 UTC',
    status: 'BOARDING',
    stageIndex: 3,
    loadPct: 91,
  },
  {
    id: 'lh455',
    flight: 'LH 455',
    route: 'ZRH → FRA',
    aircraft: 'B787-9 Dreamliner',
    gate: 'B24',
    etd: '15:05 UTC',
    status: 'DELAYED',
    stageIndex: 1,
    loadPct: 86,
  },
  {
    id: 'sq469',
    flight: 'SQ 469',
    route: 'ZRH → SIN',
    aircraft: 'A350-900',
    gate: 'B28',
    etd: '15:10 UTC',
    status: 'FUELING',
    stageIndex: 2,
    loadPct: 94,
  },
];

interface ShiftTask {
  id: string;
  label: string;
  meta: string;
  done: boolean;
}

const INITIAL_SHIFT_TASKS: ShiftTask[] = [
  {
    id: 't1',
    label: 'Confirm Counter 24 baggage scale calibration',
    meta: 'Desk 24A · Verified 0.0 kg',
    done: true,
  },
  {
    id: 't2',
    label: 'Verify Gate B24 turnaround delay passenger brief',
    meta: 'LH 455 · 184 subscribed passengers',
    done: true,
  },
  {
    id: 't3',
    label: 'Review biometric e-Gate throughput at B18–B19',
    meta: 'Target < 18 sec / pax',
    done: false,
  },
  {
    id: 't4',
    label: 'Approve standby Club upgrade list for AH-514',
    meta: '2 Club seats available',
    done: false,
  },
];

const GATE_COUNTERS = [
  { code: 'GATE B18', sub: 'AH 514 · Counter 24', status: 'BOARDING', tone: 'sky' as const },
  { code: 'GATE B19', sub: 'LX 138 · C02-06', status: 'BOARDING', tone: 'sky' as const },
  { code: 'GATE B24', sub: 'LH 455 · C14-18', status: 'DELAYED', tone: 'amber' as const },
  { code: 'GATE B28', sub: 'SQ 469 · C20-24', status: 'ON TIME', tone: 'emerald' as const },
];

export default function StaffOverviewPage() {
  const { alerts, unreadCount, triggerSimulatedAlert } = useNotifications();
  const [turnarounds, setTurnarounds] = useState<TurnaroundItem[]>(INITIAL_TURNAROUNDS);
  const [tasks, setTasks] = useState<ShiftTask[]>(INITIAL_SHIFT_TASKS);
  const [utcTime, setUtcTime] = useState('');

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setUtcTime(
        now.toLocaleTimeString('en-GB', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          timeZone: 'UTC',
        }) + ' UTC'
      );
    };
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleAdvanceStage = (id: string) => {
    const target = turnarounds.find((t) => t.id === id);
    if (target) {
      void flightApi.advanceTurnaround(target.flight).catch(() => {});
    }
    setTurnarounds((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextStage = Math.min(TURNAROUND_STAGES.length - 1, item.stageIndex + 1);
        const nextStatus: TurnaroundItem['status'] =
          nextStage === 4 ? 'READY' : nextStage === 3 ? 'BOARDING' : item.status;
        return { ...item, stageIndex: nextStage, status: nextStatus };
      })
    );
  };

  const toggleTask = (id: string) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const completedTasks = tasks.filter((t) => t.done).length;
  const recentAlerts = alerts.slice(0, 4);

  return (
    <div className="h-screen bg-[#080B11] text-slate-100 flex overflow-hidden">
      <StaffSidebar />

      <main className="flex-1 min-w-0 h-screen overflow-y-auto px-5 sm:px-8 py-6">
        <div className="max-w-[1380px] mx-auto space-y-6">
          {/* Header */}
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 font-mono text-[10px] font-bold tracking-wider text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  SHIFT ALPHA ACTIVE
                </span>
                <span className="font-mono text-[11px] text-slate-500 tracking-wider">
                  ZRH INTL · TERMINAL B COMMAND
                </span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
                Operations Overview
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Executive shift summary for Elena Vance · Turnaround progress, gate readiness, and live alerts.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[#0D131F] border border-slate-800/80 font-mono text-xs text-slate-300">
                <Clock className="w-3.5 h-3.5 text-[#38BDF8]" />
                {utcTime || '14:22:08 UTC'}
              </div>
              <Link
                to="/staff/flights"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#38BDF8] hover:bg-sky-300 text-[#080B11] text-xs font-bold transition-colors shadow-[0_0_20px_rgba(56,189,248,0.2)]"
              >
                <Plane className="w-3.5 h-3.5" />
                Dispatch Queue
              </Link>
              <Link
                to="/staff/manifest"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#0D131F] hover:bg-[#151E2E] border border-slate-800 text-xs font-medium text-slate-200 transition-colors"
              >
                <Users className="w-3.5 h-3.5 text-[#38BDF8]" />
                Manifest
              </Link>
            </div>
          </div>

          {/* 4 Executive Shift KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-[#0D131F] border border-slate-800/80 p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="font-mono text-[10px] tracking-widest uppercase text-slate-400">
                  On-Time Performance
                </span>
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="flex items-end justify-between">
                <span className="font-display text-3xl font-bold text-white">94.2%</span>
                <span className="font-mono text-[11px] font-semibold text-emerald-400">
                  +1.8% VS TARGET
                </span>
              </div>
            </div>

            <div className="rounded-2xl bg-[#0D131F] border border-slate-800/80 p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="font-mono text-[10px] tracking-widest uppercase text-slate-400">
                  Active Turnarounds
                </span>
                <Plane className="w-4 h-4 text-[#38BDF8]" />
              </div>
              <div className="flex items-end justify-between">
                <span className="font-display text-3xl font-bold text-white">
                  {turnarounds.length}
                </span>
                <span className="font-mono text-[11px] font-semibold text-[#38BDF8]">
                  2 BOARDING · 1 DELAYED
                </span>
              </div>
            </div>

            <div className="rounded-2xl bg-[#0D131F] border border-slate-800/80 p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="font-mono text-[10px] tracking-widest uppercase text-slate-400">
                  Open Check-In Desks
                </span>
                <MonitorCheck className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="flex items-end justify-between">
                <span className="font-display text-3xl font-bold text-white">12/14</span>
                <span className="font-mono text-[11px] font-semibold text-slate-400">
                  AVG QUEUE 4M
                </span>
              </div>
            </div>

            <Link
              to="/staff/notifications"
              className="rounded-2xl bg-[#0D131F] hover:bg-[#111A2B] border border-slate-800/80 hover:border-amber-500/40 p-5 transition-colors group"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="font-mono text-[10px] tracking-widest uppercase text-slate-400">
                  Unread Ops Alerts
                </span>
                <Bell className="w-4 h-4 text-amber-400" />
              </div>
              <div className="flex items-end justify-between">
                <span className="font-display text-3xl font-bold text-amber-400">
                  {unreadCount}
                </span>
                <span className="font-mono text-[11px] font-semibold text-amber-400/90 inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                  OPEN FEED <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </Link>
          </div>

          {/* Main 2-Column Operational Grid */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            {/* Left 7 Columns: Turnaround Progress + Gate Readiness */}
            <div className="xl:col-span-7 space-y-5">
              {/* Active Aircraft Turnaround Tracker */}
              <div className="rounded-2xl bg-[#0D131F] border border-slate-800/80 overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-800/80 flex items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-base font-bold text-white">
                      Active Aircraft Turnaround Tracker
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Advance ground-handling milestones in real time across Terminal B stands.
                    </p>
                  </div>
                  <Link
                    to="/staff/flights"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#38BDF8] hover:text-sky-300 shrink-0"
                  >
                    Manage All 18 <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <div className="divide-y divide-slate-800/60">
                  {turnarounds.map((item) => {
                    const pct = Math.round(((item.stageIndex + 1) / TURNAROUND_STAGES.length) * 100);
                    return (
                      <div key={item.id} className="p-5 hover:bg-[#101827] transition-colors">
                        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-[#0A1322] border border-slate-800 flex items-center justify-center font-mono text-xs font-bold text-[#38BDF8]">
                              {item.gate}
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-sm font-bold text-white">
                                  {item.flight}
                                </span>
                                <span className="text-xs text-slate-400">{item.route}</span>
                                <span
                                  className={`px-2 py-0.5 rounded-full font-mono text-[10px] font-bold border ${
                                    item.status === 'DELAYED'
                                      ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                                      : item.status === 'READY'
                                      ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                                      : 'bg-sky-500/15 text-[#38BDF8] border-sky-500/30'
                                  }`}
                                >
                                  {item.status}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-500 mt-0.5">
                                {item.aircraft} · ETD {item.etd} · Load {item.loadPct}%
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={item.stageIndex >= TURNAROUND_STAGES.length - 1}
                              onClick={() => handleAdvanceStage(item.id)}
                              className="px-3 py-1.5 rounded-lg bg-[#142338] hover:bg-[#1A2F4B] disabled:opacity-40 disabled:cursor-not-allowed border border-sky-500/30 text-[11px] font-semibold text-[#38BDF8] transition-colors"
                            >
                              {item.stageIndex >= TURNAROUND_STAGES.length - 1
                                ? 'Ready for Pushback'
                                : `Advance → ${TURNAROUND_STAGES[item.stageIndex + 1]}`}
                            </button>
                          </div>
                        </div>

                        {/* Stage Stepper */}
                        <div className="space-y-2">
                          <div className="h-1.5 rounded-full bg-slate-800/90 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${
                                item.status === 'DELAYED'
                                  ? 'bg-amber-400'
                                  : item.status === 'READY'
                                  ? 'bg-emerald-400'
                                  : 'bg-[#38BDF8]'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <div className="grid grid-cols-5 gap-1">
                            {TURNAROUND_STAGES.map((stage, idx) => (
                              <div
                                key={stage}
                                className={`font-mono text-[10px] truncate ${
                                  idx <= item.stageIndex
                                    ? 'text-slate-200 font-semibold'
                                    : 'text-slate-600'
                                }`}
                              >
                                {idx <= item.stageIndex ? '✓ ' : '· '}
                                {stage}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Gate & Counter Readiness Strip */}
              <div className="rounded-2xl bg-[#0D131F] border border-slate-800/80 p-5">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <DoorOpen className="w-4 h-4 text-[#38BDF8]" />
                    <h2 className="font-display text-base font-bold text-white">
                      Assigned Gates & Check-In Desks
                    </h2>
                  </div>
                  <Link
                    to="/staff/manifest"
                    className="text-xs font-semibold text-[#38BDF8] hover:text-sky-300"
                  >
                    Open Counter 24 →
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {GATE_COUNTERS.map((g) => (
                    <Link
                      key={g.code}
                      to={g.code === 'GATE B18' ? '/staff/manifest' : '/staff/flights'}
                      className="p-3.5 rounded-xl bg-[#090E18] hover:bg-[#111A2B] border border-slate-800/80 hover:border-slate-700 flex items-center justify-between transition-colors"
                    >
                      <div>
                        <p className="font-mono text-xs font-bold text-white">{g.code}</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">{g.sub}</p>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full font-mono text-[10px] font-bold border ${
                          g.tone === 'amber'
                            ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                            : g.tone === 'emerald'
                            ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                            : 'bg-sky-500/15 text-[#38BDF8] border-sky-500/30'
                        }`}
                      >
                        {g.status}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* Right 5 Columns: Live Alerts Feed + Shift Handover Checklist */}
            <div className="xl:col-span-5 space-y-5">
              {/* Live Operations Alert Feed */}
              <div className="rounded-2xl bg-[#0D131F] border border-slate-800/80 overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-800/80 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Radio className="w-4 h-4 text-[#38BDF8]" />
                    <h2 className="font-display text-base font-bold text-white">
                      Live Operations Feed
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={triggerSimulatedAlert}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#112238] hover:bg-[#18304E] border border-sky-500/30 text-[11px] font-semibold text-[#38BDF8] transition-colors"
                  >
                    <Sparkles className="w-3 h-3" />
                    Simulate
                  </button>
                </div>

                <div className="p-4 space-y-2.5">
                  {recentAlerts.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-500">
                      No active alerts in the feed.
                    </div>
                  ) : (
                    recentAlerts.map((alert) => (
                      <div
                        key={alert.id}
                        className="p-3 rounded-xl bg-[#090E18] border border-slate-800/80 flex items-start gap-3"
                      >
                        <div className="mt-0.5 shrink-0">
                          {alert.category === 'delay' ? (
                            <AlertTriangle className="w-4 h-4 text-amber-400" />
                          ) : alert.category === 'baggage' ? (
                            <Luggage className="w-4 h-4 text-sky-400" />
                          ) : alert.category === 'boarding' ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          ) : (
                            <Bell className="w-4 h-4 text-[#38BDF8]" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-semibold text-white truncate">
                              {alert.title}
                            </p>
                            <span className="font-mono text-[10px] text-slate-500 shrink-0">
                              {alert.time}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-2">
                            {alert.message}
                          </p>
                        </div>
                      </div>
                    ))
                  )}

                  <Link
                    to="/staff/notifications"
                    className="mt-2 w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#090E18] hover:bg-[#111A2B] border border-slate-800 text-xs font-semibold text-slate-300 hover:text-white transition-colors"
                  >
                    Open Full Notifications & Broadcast Center
                    <ArrowRight className="w-3.5 h-3.5 text-[#38BDF8]" />
                  </Link>
                </div>
              </div>

              {/* Shift Handover Checklist */}
              <div className="rounded-2xl bg-[#0D131F] border border-slate-800/80 p-5">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h2 className="font-display text-base font-bold text-white">
                      Shift Handover Checklist
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {completedTasks} of {tasks.length} operational checks verified
                    </p>
                  </div>
                  <span className="font-mono text-xs font-bold text-emerald-400">
                    {Math.round((completedTasks / tasks.length) * 100)}%
                  </span>
                </div>

                <div className="h-1.5 rounded-full bg-slate-800 mb-4 overflow-hidden">
                  <div
                    className="h-full bg-emerald-400 transition-all duration-300"
                    style={{ width: `${(completedTasks / tasks.length) * 100}%` }}
                  />
                </div>

                <div className="space-y-2">
                  {tasks.map((task) => (
                    <button
                      key={task.id}
                      type="button"
                      onClick={() => toggleTask(task.id)}
                      className={`w-full text-left p-3 rounded-xl border transition-colors flex items-start gap-3 ${
                        task.done
                          ? 'bg-emerald-500/5 border-emerald-500/20'
                          : 'bg-[#090E18] hover:bg-[#111A2B] border-slate-800/80'
                      }`}
                    >
                      <span
                        className={`mt-0.5 w-4 h-4 rounded-md border flex items-center justify-center shrink-0 text-[10px] font-bold ${
                          task.done
                            ? 'bg-emerald-500 border-emerald-400 text-[#080B11]'
                            : 'border-slate-600 text-transparent'
                        }`}
                      >
                        ✓
                      </span>
                      <div className="min-w-0">
                        <p
                          className={`text-xs font-medium ${
                            task.done ? 'text-slate-400 line-through' : 'text-slate-200'
                          }`}
                        >
                          {task.label}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">{task.meta}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
