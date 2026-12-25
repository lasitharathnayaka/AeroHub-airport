import { useMemo, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  CheckCheck,
  CheckCircle2,
  Clock,
  DoorOpen,
  Luggage,
  Megaphone,
  Radio,
  Trash2,
  X,
} from 'lucide-react';
import StaffSidebar from '@/components/layout/StaffSidebar';
import GlassCard from '@/components/ui/GlassCard';
import {
  useNotifications,
  type AlertCategory,
} from '@/store/NotificationContext';

type FilterKey = 'ALL' | 'UNREAD' | AlertCategory;

export default function StaffNotificationsPage() {
  const {
    alerts,
    unreadCount,
    markAllRead,
    markAsRead,
    dismissAlert,
    clearAll,
    pushCustomAlert,
    triggerSimulatedAlert,
  } = useNotifications();

  const [filter, setFilter] = useState<FilterKey>('ALL');
  const [title, setTitle] = useState<string>('LH 455 · Gate Change B24 → B28');
  const [message, setMessage] = useState<string>(
    'Passengers for Frankfurt please proceed to Gate B28 in North Concourse B.'
  );
  const [category, setCategory] = useState<AlertCategory>('gate');

  const filteredAlerts = useMemo(() => {
    return alerts.filter((a) => {
      if (filter === 'ALL') return true;
      if (filter === 'UNREAD') return a.unread;
      return a.category === filter;
    });
  }, [alerts, filter]);

  const handleBroadcastSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;
    pushCustomAlert(title.trim(), message.trim(), category);
  };

  return (
    <div className="h-screen overflow-hidden bg-[#080B11] text-slate-100 flex">
      <StaffSidebar />

      <main className="flex-1 min-w-0 h-screen px-6 py-6 overflow-y-auto">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 font-mono text-[10px] font-semibold tracking-wider text-emerald-400 uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                REAL-TIME DISPATCH FEED
              </span>
              <span className="font-mono text-[11px] text-slate-400 uppercase">
                {unreadCount} UNREAD
              </span>
            </div>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-white tracking-tight mt-1.5">
              Staff Notifications &amp; Broadcasts
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={triggerSimulatedAlert}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#102438] hover:bg-[#16324E] border border-sky-500/35 text-[#38BDF8] text-xs font-semibold transition-colors"
            >
              <Radio className="w-3.5 h-3.5" />
              Simulate Ops Alert
            </button>
            <button
              type="button"
              disabled={unreadCount === 0}
              onClick={markAllRead}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0D131F] hover:bg-[#151E2E] border border-slate-800 text-xs font-semibold text-slate-200 transition-colors disabled:opacity-40"
            >
              <CheckCheck className="w-3.5 h-3.5 text-[#38BDF8]" />
              Mark All Read
            </button>
            <button
              type="button"
              disabled={alerts.length === 0}
              onClick={clearAll}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0D131F] hover:bg-red-500/10 border border-slate-800 hover:border-red-500/35 text-xs font-semibold text-slate-300 hover:text-red-400 transition-colors disabled:opacity-40"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear All
            </button>
          </div>
        </header>

        <section className="mt-6 grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left: Live Notifications Stream (8 cols) */}
          <GlassCard className="xl:col-span-8 p-5">
            {/* Filter Pills */}
            <div className="flex flex-wrap items-center gap-2 pb-4 border-b border-slate-800/80">
              {(
                [
                  { id: 'ALL', label: `All (${alerts.length})` },
                  { id: 'UNREAD', label: `Unread (${unreadCount})` },
                  { id: 'gate', label: 'Gate' },
                  { id: 'boarding', label: 'Boarding' },
                  { id: 'delay', label: 'Delay' },
                  { id: 'baggage', label: 'Baggage' },
                ] as { id: FilterKey; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg font-mono text-[11px] font-semibold border transition-colors ${
                    filter === tab.id
                      ? 'bg-[#0E243B] border-sky-500/40 text-[#38BDF8]'
                      : 'bg-[#070A10] border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Alert List */}
            <div className="mt-4 space-y-3">
              <AnimatePresence initial={false}>
                {filteredAlerts.map((alert) => (
                  <motion.div
                    key={alert.id}
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: 24 }}
                    onClick={() => markAsRead(alert.id)}
                    className={`group cursor-pointer rounded-xl border p-4 transition-colors ${
                      alert.unread
                        ? 'bg-[#0C1826] border-sky-500/35 hover:border-sky-400/60'
                        : 'bg-[#070A10] border-slate-800/80 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-lg bg-[#101C2E] border border-slate-800 flex items-center justify-center shrink-0 mt-0.5">
                          {alert.category === 'gate' && (
                            <DoorOpen className="w-4 h-4 text-[#38BDF8]" />
                          )}
                          {alert.category === 'boarding' && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          )}
                          {alert.category === 'delay' && (
                            <Clock className="w-4 h-4 text-amber-400" />
                          )}
                          {alert.category === 'baggage' && (
                            <Luggage className="w-4 h-4 text-[#38BDF8]" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-white flex items-center gap-2">
                            <span className="truncate">{alert.title}</span>
                            {alert.unread && (
                              <span className="px-1.5 py-0.5 rounded bg-sky-500/15 text-[#38BDF8] font-mono text-[9px] font-bold uppercase">
                                NEW
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                            {alert.message}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-2 shrink-0">
                        <span className="font-mono text-[11px] text-slate-500 whitespace-nowrap">
                          {alert.time}
                        </span>
                        <button
                          type="button"
                          aria-label="Dismiss notification"
                          onClick={(e) => {
                            e.stopPropagation();
                            dismissAlert(alert.id);
                          }}
                          className="text-slate-500 hover:text-red-400 transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {filteredAlerts.length === 0 && (
                <div className="rounded-xl bg-[#070A10] border border-slate-800/80 py-14 text-center">
                  <Bell className="w-6 h-6 text-slate-600 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-slate-300">No notifications to display</p>
                  <p className="text-xs text-slate-500 mt-1">
                    Broadcast an operational update on the right or simulate an incoming ops alert.
                  </p>
                </div>
              )}
            </div>
          </GlassCard>

          {/* Right: Send Custom Staff Broadcast (4 cols) */}
          <GlassCard className="xl:col-span-4 p-5">
            <p className="font-mono text-[10px] font-bold tracking-widest text-[#38BDF8] uppercase">
              PUSH TELEMETRY BROADCAST
            </p>
            <h2 className="font-display font-bold text-lg text-white mt-1">
              Send Live Passenger Alert
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Syncs instantly to the global AeroHub Notification Center across Passenger &amp; Staff
              screens.
            </p>

            <form onSubmit={handleBroadcastSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block font-mono text-[10px] font-semibold tracking-widest text-slate-400 uppercase mb-1.5">
                  CATEGORY
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as AlertCategory)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#070A10] border border-slate-800 text-xs font-mono font-semibold text-white focus:outline-none focus:border-sky-500/60"
                >
                  <option value="gate">GATE CHANGE</option>
                  <option value="boarding">BOARDING CALL</option>
                  <option value="delay">DELAY / SCHEDULE</option>
                  <option value="baggage">BAGGAGE CAROUSEL</option>
                </select>
              </div>

              <div>
                <label className="block font-mono text-[10px] font-semibold tracking-widest text-slate-400 uppercase mb-1.5">
                  ALERT TITLE
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#070A10] border border-slate-800 text-xs text-white focus:outline-none focus:border-sky-500/60"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] font-semibold tracking-widest text-slate-400 uppercase mb-1.5">
                  PASSENGER MESSAGE
                </label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#070A10] border border-slate-800 text-xs text-slate-200 leading-relaxed focus:outline-none focus:border-sky-500/60 resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[#38BDF8] hover:bg-[#0EA5E9] text-[#080B11] text-xs font-bold shadow-[0_0_20px_rgba(56,189,248,0.25)] transition-all"
              >
                <Megaphone className="w-4 h-4" />
                Broadcast Live Alert Now
              </button>
            </form>
          </GlassCard>
        </section>
      </main>
    </div>
  );
}
