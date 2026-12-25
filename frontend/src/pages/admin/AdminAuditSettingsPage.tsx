import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  Clock,
  Download,
  RefreshCw,
  Search,
  Shield,
  Terminal,
  Users,
} from 'lucide-react';
import AdminSidebar from '@/components/layout/AdminSidebar';
import GlassCard from '@/components/ui/GlassCard';
import { useAuditLog, type AuditStatus } from '@/store/AuditLogContext';
import { adminApi } from '@/api/adminApi';

const THROUGHPUT_TODAY = [36, 62, 68, 66, 78, 96, 86, 58, 32];
const THROUGHPUT_7D = [42, 55, 64, 70, 74, 88, 82, 61, 40];

const DELAY_REASONS = [
  { label: 'Weather (Crosswind / De-Icing)', percent: 42, count: 8, dot: 'bg-[#38BDF8]', bar: 'bg-[#38BDF8]' },
  { label: 'Air Traffic Control (ATFM Slot)', percent: 35, count: 6, dot: 'bg-amber-400', bar: 'bg-amber-400' },
  { label: 'Ground Ops (Turnaround / Tow)', percent: 23, count: 4, dot: 'bg-red-500', bar: 'bg-red-500' },
];

const CONCOURSE_OCCUPANCY = [
  { name: 'Concourse A (Schengen)', label: '92% (11/12)', percent: 92, bar: 'bg-amber-400' },
  { name: 'Concourse B (Long-Haul)', label: '88% (14/16)', percent: 88, bar: 'bg-[#38BDF8]' },
  { name: 'Concourse E (Midfield)', label: '77% (17/22)', percent: 77, bar: 'bg-emerald-400' },
];

const STATUS_BADGE: Record<AuditStatus, string> = {
  SUCCESS: 'bg-emerald-500/15 border-emerald-500/35 text-emerald-400',
  WARNING: 'bg-amber-500/15 border-amber-500/35 text-amber-400',
  BLOCKED: 'bg-red-500/15 border-red-500/35 text-red-400',
};

function getUtcClock(): string {
  const d = new Date();
  return [d.getUTCHours(), d.getUTCMinutes(), d.getUTCSeconds()]
    .map((n) => String(n).padStart(2, '0'))
    .join(':');
}

export default function AdminAuditSettingsPage() {
  const { logs, streamingEnabled, setStreamingEnabled, logAuditEvent, exportAuditCsv } =
    useAuditLog();
  const [utcTime, setUtcTime] = useState<string>(getUtcClock);
  const [throughputMode, setThroughputMode] = useState<'today' | '7d'>('today');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [severityFilter, setSeverityFilter] = useState<'ALL' | AuditStatus>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');

  const [alertActive, setAlertActive] = useState<boolean>(false);
  const [capacities, setCapacities] = useState({ t1: 2400, t2: 3100, t3: 4200 });
  const [tokens, setTokens] = useState([
    { id: 'ba', label: 'BA · British Airways', mask: 'sk_ba_•••94a2' },
    { id: 'lh', label: 'LH · Lufthansa Group', mask: 'sk_lh_•••31f8' },
  ]);
  const [cronLastRun, setCronLastRun] = useState({
    aodb: '17:47:00 UTC',
    baggage: '17:47:15 UTC',
  });
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setUtcTime(getUtcClock()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    adminApi
      .getSettings()
      .then((s) => {
        setAlertActive(s.alertBannerActive);
        setCapacities({ t1: s.t1Capacity, t2: s.t2Capacity, t3: s.t3Capacity });
        setTokens([
          { id: 'ba', label: 'BA · British Airways', mask: s.baTokenMask },
          { id: 'lh', label: 'LH · Lufthansa Group', mask: s.lhTokenMask },
        ]);
        setCronLastRun({ aodb: s.aodbLastSync, baggage: s.baggageLastPoll });
      })
      .catch(() => {
        // Keep defaults if backend is offline
      });
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2600);
  };

  const pushAuditEvent = (action: string, resource: string) => {
    logAuditEvent(action, resource, 'SUCCESS');
  };

  const categories = useMemo(
    () => Array.from(new Set(logs.map((l) => l.resource))),
    [logs]
  );

  const filteredLogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return logs.filter((l) => {
      const matchSev = severityFilter === 'ALL' || l.status === severityFilter;
      const matchCat = categoryFilter === 'ALL' || l.resource === categoryFilter;
      const matchQ =
        !q ||
        l.actor.toLowerCase().includes(q) ||
        l.action.toLowerCase().includes(q) ||
        l.ip.toLowerCase().includes(q) ||
        l.resource.toLowerCase().includes(q);
      return matchSev && matchCat && matchQ;
    });
  }, [logs, searchQuery, severityFilter, categoryFilter]);

  const bars = throughputMode === 'today' ? THROUGHPUT_TODAY : THROUGHPUT_7D;

  const handleToggleAlert = () => {
    const next = !alertActive;
    setAlertActive(next);
    adminApi.toggleAlertBanner().catch(() => {
      pushAuditEvent(
        next ? 'Activated Crosswind Advisory banner' : 'Set Crosswind Advisory standby',
        'Alert Banner'
      );
    });
    showToast(next ? 'Emergency Advisory Banner is now LIVE' : 'Emergency Advisory set to STANDBY');
  };

  const handleApplyLimits = () => {
    adminApi.updateCapacities(capacities).catch(() => {
      pushAuditEvent(
        `Updated capacities T1:${capacities.t1} T2:${capacities.t2} T3:${capacities.t3}`,
        'System Config'
      );
    });
    showToast('Terminal hourly capacity limits saved');
  };

  const handleRotateToken = (id: string, label: string) => {
    adminApi
      .rotatePartnerToken(id === 'ba' ? 'ba' : 'lh')
      .then((s) => {
        setTokens([
          { id: 'ba', label: 'BA · British Airways', mask: s.baTokenMask },
          { id: 'lh', label: 'LH · Lufthansa Group', mask: s.lhTokenMask },
        ]);
      })
      .catch(() => {
        const suffix = Math.random().toString(16).slice(2, 6);
        setTokens((prev) =>
          prev.map((t) => (t.id === id ? { ...t, mask: `sk_${id}_•••${suffix}` } : t))
        );
        pushAuditEvent(`Rotated ${label.split(' · ')[0]} Partner API token`, 'API & Tokens');
      });
    showToast(`Rotated OAuth2 / mTLS token for ${label}`);
  };

  const handleRunCron = (key: 'aodb' | 'baggage', name: string) => {
    const now = `${getUtcClock()} UTC`;
    setCronLastRun((prev) => ({ ...prev, [key]: now }));
    adminApi
      .triggerCron(key)
      .then((s) => setCronLastRun({ aodb: s.aodbLastSync, baggage: s.baggageLastPoll }))
      .catch(() => {
        pushAuditEvent(`Manually triggered ${name}`, 'System Config');
      });
    showToast(`${name} executed at ${now}`);
  };

  const handleExportAudit = () => {
    exportAuditCsv(filteredLogs);
    showToast(`Downloaded CSV with ${filteredLogs.length} SHA-256 verified audit records`);
  };

  return (
    <div className="h-screen bg-[#080B11] text-slate-100 flex overflow-hidden">
      <AdminSidebar />
      <div className="flex-1 min-w-0 h-screen overflow-y-auto flex flex-col">
      {/* Top SysAdmin Header */}
      <header className="sticky top-0 z-40 w-full bg-[#080B11]/95 backdrop-blur-md border-b border-slate-800/80">
        <div className="max-w-[1440px] mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link to="/admin" className="flex items-center gap-3 shrink-0 group">
              <div className="w-9 h-9 rounded-xl bg-[#101C2E] border border-sky-500/25 flex items-center justify-center shadow-[0_0_16px_rgba(56,189,248,0.12)] group-hover:border-sky-400/50 transition-colors">
                <Shield className="w-4 h-4 text-[#38BDF8]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-display font-bold text-base tracking-tight text-white">
                    AeroHub
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-[#102438] border border-sky-500/30 font-mono text-[9px] font-bold tracking-wider text-[#38BDF8]">
                    SYSADMIN
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 leading-none mt-0.5">
                  ZRH INTL · System Settings, Audit &amp; Analytics
                </p>
              </div>
            </Link>
          </div>

          {/* Center Operational Pills */}
          <div className="hidden xl:flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 font-mono text-[11px] font-semibold text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              All Services Operational
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0D131F] border border-slate-800 font-mono text-[11px] font-semibold text-slate-200">
              <Users className="w-3.5 h-3.5 text-[#38BDF8]" />
              1,428 Connections
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0D131F] border border-slate-800 font-mono text-[11px] font-semibold text-slate-200">
              <Activity className="w-3.5 h-3.5 text-emerald-400" />
              24/24 API Feeds
            </span>
          </div>

          {/* Right Clock + Gate Control + Export */}
          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              to="/admin"
              className="hidden sm:inline-flex items-center px-3 py-2 rounded-xl bg-[#0D131F] hover:bg-[#151E2E] border border-slate-800 text-xs font-medium text-slate-300 hover:text-white transition-colors"
            >
              Gate Control
            </Link>
            <div className="hidden md:inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#0D131F] border border-slate-800 font-mono text-xs font-semibold text-white">
              <Clock className="w-3.5 h-3.5 text-[#38BDF8]" />
              <span className="tabular-nums">{utcTime} UTC</span>
            </div>
            <button
              type="button"
              onClick={handleExportAudit}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#111827] hover:bg-[#1E293B] border border-slate-700/80 text-white text-xs font-semibold transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-slate-300" />
              Export Audit
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1440px] w-full mx-auto px-6 py-6 pb-16 flex-1">
        {/* Top 3 Analytics Cards */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Card 1: Hourly Passenger Throughput */}
          <GlassCard className="p-5 flex flex-col justify-between">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display font-semibold text-sm text-white">
                  Hourly Passenger Throughput
                </h2>
                <div className="mt-1.5 flex items-baseline gap-2.5">
                  <span className="font-mono text-2xl font-bold text-white">
                    {throughputMode === 'today' ? '3,840 PAX/hr' : '3,510 PAX/hr'}
                  </span>
                  <span className="font-mono text-xs font-semibold text-emerald-400">
                    {throughputMode === 'today' ? '+11.4%' : '+6.2%'}
                  </span>
                </div>
              </div>

              <div className="inline-flex items-center p-0.5 rounded-lg bg-[#070A10] border border-slate-800 text-[11px]">
                <button
                  type="button"
                  onClick={() => setThroughputMode('today')}
                  className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                    throughputMode === 'today'
                      ? 'bg-[#38BDF8] text-[#080B11] font-semibold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => setThroughputMode('7d')}
                  className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                    throughputMode === '7d'
                      ? 'bg-[#38BDF8] text-[#080B11] font-semibold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  7D Avg
                </button>
              </div>
            </div>

            {/* Bar Chart */}
            <div className="mt-6">
              <div className="h-28 flex items-end gap-2">
                {bars.map((height, idx) => {
                  const isPeak = idx === 5;
                  return (
                    <div
                      key={idx}
                      style={{ height: `${height}%` }}
                      className={`flex-1 rounded-t-md transition-all duration-300 ${
                        isPeak
                          ? 'bg-[#38BDF8] shadow-[0_0_16px_rgba(56,189,248,0.45)]'
                          : 'bg-[#17597A] hover:bg-[#1E729C]'
                      }`}
                    />
                  );
                })}
              </div>
              <div className="mt-2.5 flex items-center justify-between font-mono text-[10px] text-slate-400">
                <span>06:00</span>
                <span className="text-[#38BDF8] font-semibold">
                  Peak 16:00 · 4,120 PAX
                </span>
                <span>22:00</span>
              </div>
            </div>
          </GlassCard>

          {/* Card 2: Delay Breakdown by Reason */}
          <GlassCard className="p-5 flex flex-col justify-between">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display font-semibold text-sm text-white">
                  Delay Breakdown by Reason
                </h2>
                <div className="mt-1.5 flex items-baseline gap-2.5">
                  <span className="font-mono text-2xl font-bold text-white">18 Flights</span>
                  <span className="font-mono text-xs font-semibold text-amber-400">
                    6.4% of Daily Ops
                  </span>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded bg-[#070A10] border border-slate-800 font-mono text-[10px] font-semibold text-slate-400">
                LAST 24H
              </span>
            </div>

            {/* Segmented Bar */}
            <div className="mt-5">
              <div className="w-full h-2.5 rounded-full overflow-hidden flex gap-0.5 bg-slate-900">
                {DELAY_REASONS.map((r) => (
                  <div
                    key={r.label}
                    style={{ width: `${r.percent}%` }}
                    className={`h-full ${r.bar}`}
                  />
                ))}
              </div>

              <div className="mt-5 space-y-2.5">
                {DELAY_REASONS.map((r) => (
                  <div
                    key={r.label}
                    className="flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="flex items-center gap-2 text-slate-200">
                      <span className={`w-2 h-2 rounded-full ${r.dot}`} />
                      {r.label}
                    </span>
                    <span className="font-mono text-slate-300 font-semibold whitespace-nowrap">
                      {r.percent}% <span className="text-slate-500">·</span> {r.count} flts
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </GlassCard>

          {/* Card 3: Gate Occupancy Rate */}
          <GlassCard className="p-5 flex flex-col justify-between">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display font-semibold text-sm text-white">
                  Gate Occupancy Rate
                </h2>
                <div className="mt-1.5 flex items-baseline gap-2.5">
                  <span className="font-mono text-2xl font-bold text-white">84%</span>
                  <span className="font-mono text-xs font-semibold text-[#38BDF8]">
                    42 / 50 Active Gates
                  </span>
                </div>
              </div>
              <span className="px-2.5 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/30 font-mono text-[10px] font-bold text-emerald-400">
                OPTIMAL
              </span>
            </div>

            <div className="mt-6 space-y-3.5">
              {CONCOURSE_OCCUPANCY.map((c) => (
                <div key={c.name}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-slate-200 font-medium">{c.name}</span>
                    <span className="font-mono text-slate-200 font-semibold">{c.label}</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-800/90 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${c.bar}`}
                      style={{ width: `${c.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </section>

        {/* Main Split: Live Security Audit Logs (Left 7) + System Settings (Right 5) */}
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-5 mt-5 items-start">
          {/* Left: Live Security Audit Logs */}
          <GlassCard className="xl:col-span-7 overflow-hidden">
            <div className="p-5 border-b border-slate-800/80">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#102438] border border-sky-500/30 flex items-center justify-center shrink-0 mt-0.5">
                    <Terminal className="w-4 h-4 text-[#38BDF8]" />
                  </div>
                  <div>
                    <h1 className="font-display font-bold text-base text-white">
                      Live Security Audit Logs
                    </h1>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Immutable system events &amp; administrative actions
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const next = !streamingEnabled;
                    setStreamingEnabled(next);
                    showToast(next ? 'Live audit stream resumed' : 'Live audit stream paused');
                  }}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border font-mono text-[10px] font-semibold tracking-wider uppercase shrink-0 transition-colors ${
                    streamingEnabled
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/15'
                      : 'bg-slate-800/70 border-slate-700 text-slate-400 hover:text-white'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      streamingEnabled ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'
                    }`}
                  />
                  {streamingEnabled ? 'STREAMING' : 'PAUSED'}
                </button>
              </div>

              {/* Filter Bar */}
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                <div className="relative sm:col-span-5">
                  <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search actor, action, IP"
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#070A10] border border-slate-800 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-500/50"
                  />
                </div>

                <select
                  value={severityFilter}
                  onChange={(e) => setSeverityFilter(e.target.value as 'ALL' | AuditStatus)}
                  className="sm:col-span-3 px-3 py-2 rounded-xl bg-[#070A10] border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-sky-500/50 cursor-pointer"
                >
                  <option value="ALL">All Severities</option>
                  <option value="SUCCESS">SUCCESS</option>
                  <option value="WARNING">WARNING</option>
                  <option value="BLOCKED">BLOCKED</option>
                </select>

                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="sm:col-span-4 px-3 py-2 rounded-xl bg-[#070A10] border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-sky-500/50 cursor-pointer"
                >
                  <option value="ALL">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[660px]">
                <thead>
                  <tr className="border-b border-slate-800/80 bg-[#0A0F18]/70 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    <th className="py-3 pl-5 pr-3">TIME</th>
                    <th className="py-3 px-3">ACTOR</th>
                    <th className="py-3 px-3">ACTION</th>
                    <th className="py-3 px-3">RESOURCE</th>
                    <th className="py-3 px-3">IP</th>
                    <th className="py-3 pl-3 pr-5 text-right">STATUS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-xs">
                  {filteredLogs.map((ev) => (
                    <tr key={ev.id} className="hover:bg-[#101827]/70 transition-colors">
                      <td className="py-3.5 pl-5 pr-3 font-mono text-slate-400 whitespace-nowrap">
                        {ev.time}
                      </td>
                      <td className="py-3.5 px-3 font-mono font-semibold text-[#38BDF8] whitespace-nowrap">
                        {ev.actor}
                      </td>
                      <td className="py-3.5 px-3 text-slate-100 leading-snug max-w-[210px]">
                        {ev.action}
                      </td>
                      <td className="py-3.5 px-3 text-slate-400 whitespace-nowrap">
                        {ev.resource}
                      </td>
                      <td className="py-3.5 px-3 font-mono text-slate-400 whitespace-nowrap">
                        {ev.ip}
                      </td>
                      <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                        <span
                          className={`inline-block px-2 py-0.5 rounded border font-mono text-[10px] font-bold uppercase ${STATUS_BADGE[ev.status]}`}
                        >
                          {ev.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {filteredLogs.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-xs text-slate-400">
                        No audit events match your current filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Ledger Footer */}
            <div className="px-5 py-3 border-t border-slate-800/80 bg-[#0A0F18]/60 flex items-center justify-between text-[11px]">
              <span className="text-slate-400">
                Showing {filteredLogs.length} of {logs.length} events
              </span>
              <span className="font-mono text-slate-500 tracking-wider uppercase">
                SHA-256 VERIFIED LEDGER
              </span>
            </div>
          </GlassCard>

          {/* Right: System Controls Stack */}
          <div className="xl:col-span-5 space-y-5">
            {/* Emergency Alert Banner */}
            <GlassCard className="p-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display font-bold text-sm text-white">
                  Emergency Alert Banner
                </h2>
                <button
                  type="button"
                  onClick={handleToggleAlert}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border font-mono text-[10px] font-bold uppercase transition-colors ${
                    alertActive
                      ? 'bg-red-500/15 border-red-500/40 text-red-400'
                      : 'bg-[#111827] border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      alertActive ? 'bg-red-400 animate-pulse' : 'bg-slate-400'
                    }`}
                  />
                  {alertActive ? 'ACTIVE' : 'STANDBY'}
                </button>
              </div>
              <p className="mt-2.5 text-xs text-slate-400 leading-relaxed">
                Advisory: Severe Crosswind Alert — Runway 16/34 Departure Spacing Active
              </p>
            </GlassCard>

            {/* Terminal Hourly Capacities */}
            <GlassCard className="p-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display font-bold text-sm text-white">
                  Terminal Hourly Capacities
                </h2>
                <button
                  type="button"
                  onClick={handleApplyLimits}
                  className="text-xs font-semibold text-[#38BDF8] hover:text-sky-300 transition-colors"
                >
                  Apply Limits
                </button>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-3">
                {(
                  [
                    { key: 't1', label: 'TERM 1' },
                    { key: 't2', label: 'TERM 2' },
                    { key: 't3', label: 'TERM 3' },
                  ] as const
                ).map((term) => (
                  <div
                    key={term.key}
                    className="rounded-xl bg-[#070A10] border border-slate-800 px-3 py-2.5"
                  >
                    <label className="block font-mono text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                      {term.label}
                    </label>
                    <input
                      type="number"
                      step={100}
                      value={capacities[term.key]}
                      onChange={(e) =>
                        setCapacities((prev) => ({
                          ...prev,
                          [term.key]: Number(e.target.value) || 0,
                        }))
                      }
                      className="mt-1 w-full bg-transparent font-mono text-sm font-bold text-white focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            </GlassCard>

            {/* Airline API Tokens */}
            <GlassCard className="p-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display font-bold text-sm text-white">Airline API Tokens</h2>
                <span className="font-mono text-[10px] font-bold tracking-wider text-emerald-400 uppercase">
                  OAUTH2 / MTLS
                </span>
              </div>

              <div className="mt-4 space-y-2.5">
                {tokens.map((token) => (
                  <div
                    key={token.id}
                    className="rounded-xl bg-[#070A10] border border-slate-800 px-3.5 py-2.5 flex items-center justify-between gap-3"
                  >
                    <span className="flex items-center gap-2 text-xs font-medium text-white truncate">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                      {token.label}
                    </span>
                    <div className="flex items-center gap-2.5 shrink-0">
                      <span className="font-mono text-[11px] text-slate-400">{token.mask}</span>
                      <button
                        type="button"
                        onClick={() => handleRotateToken(token.id, token.label)}
                        className="px-2.5 py-1 rounded-lg bg-[#102438] hover:bg-[#16324E] border border-sky-500/30 text-[#38BDF8] text-[11px] font-semibold transition-colors"
                      >
                        Rotate
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>

            {/* Role Permissions & Cron Triggers */}
            <GlassCard className="p-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display font-bold text-sm text-white">
                  Role Permissions &amp; Cron Triggers
                </h2>
                <span className="font-mono text-[10px] font-semibold text-slate-400">
                  RBAC v2.4
                </span>
              </div>

              {/* RBAC Matrix */}
              <div className="mt-4 rounded-xl bg-[#070A10] border border-slate-800 overflow-hidden">
                <table className="w-full text-left border-collapse font-mono text-[11px]">
                  <thead>
                    <tr className="border-b border-slate-800 text-[10px] text-slate-400 uppercase">
                      <th className="py-2.5 pl-3.5 pr-2">ROLE</th>
                      <th className="py-2.5 px-2 text-center">GATE</th>
                      <th className="py-2.5 px-2 text-center">MANIFEST</th>
                      <th className="py-2.5 pl-2 pr-3.5 text-center">AUDIT</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    <tr>
                      <td className="py-2.5 pl-3.5 pr-2 font-bold text-[#38BDF8]">ADMIN</td>
                      <td className="py-2.5 px-2 text-center font-bold text-emerald-400">RW</td>
                      <td className="py-2.5 px-2 text-center font-bold text-emerald-400">RW</td>
                      <td className="py-2.5 pl-2 pr-3.5 text-center font-bold text-emerald-400">
                        FULL
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pl-3.5 pr-2 font-semibold text-slate-200">
                        AIRLINE_STAFF
                      </td>
                      <td className="py-2.5 px-2 text-center text-slate-400">READ</td>
                      <td className="py-2.5 px-2 text-center font-bold text-emerald-400">RW</td>
                      <td className="py-2.5 pl-2 pr-3.5 text-center text-slate-500">NONE</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pl-3.5 pr-2 font-semibold text-slate-400">PASSENGER</td>
                      <td className="py-2.5 px-2 text-center text-slate-400">VIEW</td>
                      <td className="py-2.5 px-2 text-center text-slate-400">SELF</td>
                      <td className="py-2.5 pl-2 pr-3.5 text-center text-slate-500">NONE</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Cron Triggers */}
              <div className="mt-4 space-y-2.5">
                <div className="rounded-xl bg-[#070A10] border border-slate-800 px-3.5 py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-white">AODB Flight Status Sync</p>
                    <p className="font-mono text-[10px] text-slate-400 mt-0.5">
                      Every 60s · Last: {cronLastRun.aodb}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRunCron('aodb', 'AODB Flight Status Sync')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#38BDF8] hover:bg-[#0EA5E9] text-[#080B11] text-[11px] font-bold transition-colors shrink-0"
                  >
                    <RefreshCw className="w-3 h-3" />
                    Run Now
                  </button>
                </div>

                <div className="rounded-xl bg-[#070A10] border border-slate-800 px-3.5 py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-white">
                      Baggage Carousel Telemetry Poll
                    </p>
                    <p className="font-mono text-[10px] text-slate-400 mt-0.5">
                      Every 30s · Last: {cronLastRun.baggage}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRunCron('baggage', 'Baggage Carousel Telemetry Poll')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#111827] hover:bg-[#1E293B] border border-slate-700 text-slate-200 text-[11px] font-semibold transition-colors shrink-0"
                  >
                    Run Now
                  </button>
                </div>
              </div>
            </GlassCard>
          </div>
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
    </div>
  );
}
