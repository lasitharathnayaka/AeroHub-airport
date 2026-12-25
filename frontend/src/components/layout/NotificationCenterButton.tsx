import { useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  Check,
  CheckCircle2,
  Clock,
  DoorOpen,
  Luggage,
  Radio,
  Trash2,
  X,
} from 'lucide-react';
import {
  useNotifications,
  type AlertCategory,
} from '@/store/NotificationContext';

const PREF_OPTIONS: { key: AlertCategory; label: string }[] = [
  { key: 'gate', label: 'Gate Change Alerts' },
  { key: 'delay', label: 'Delay Notifications' },
  { key: 'boarding', label: 'Boarding Status' },
  { key: 'baggage', label: 'Baggage Carousel Ready' },
];

export default function NotificationCenterButton() {
  const [open, setOpen] = useState(false);
  const {
    alerts,
    unreadCount,
    channelTab,
    setChannelTab,
    prefs,
    togglePref,
    markAllRead,
    markAsRead,
    dismissAlert,
    clearAll,
    triggerSimulatedAlert,
  } = useNotifications();

  const currentPrefs = prefs[channelTab];

  return (
    <>
      {/* Separate Navbar Notification Bell Button */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open Notification Center"
        className="relative w-10 h-10 rounded-xl bg-[#0D131F] hover:bg-[#151E2E] border border-slate-800/90 hover:border-sky-500/40 flex items-center justify-center text-slate-300 hover:text-[#38BDF8] transition-colors shrink-0"
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#38BDF8] text-[#080B11] font-mono text-[10px] font-bold flex items-center justify-center shadow-[0_0_10px_rgba(56,189,248,0.75)]">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Slide-Over Real-Time Notification Center Drawer (Portaled to document.body for full 100vh height) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {open && (
              <>
                {/* Backdrop */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  onClick={() => setOpen(false)}
                  className="fixed inset-0 z-[90] bg-black/65 backdrop-blur-xs"
                />

                {/* Drawer Panel */}
                <motion.aside
                  initial={{ x: '100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '100%' }}
                  transition={{ type: 'spring', stiffness: 360, damping: 34 }}
                  className="fixed top-0 right-0 bottom-0 h-screen z-[100] w-full max-w-[440px] bg-[#0A0F19] border-l border-slate-800/90 shadow-[0_0_60px_rgba(0,0,0,0.85)] flex flex-col"
                >
              {/* Drawer Header */}
              <div className="px-6 py-5 border-b border-slate-800/80 flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#102438] border border-sky-500/30 flex items-center justify-center shrink-0">
                    <Bell className="w-4 h-4 text-[#38BDF8]" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-display font-bold text-base text-white">
                        Notification Center
                      </h2>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 font-mono text-[9px] font-bold text-emerald-400 uppercase">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        LIVE
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      SMS, Email &amp; Push subscriptions for AH-302 &amp; LX 138
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  aria-label="Close Notification Center"
                  onClick={() => setOpen(false)}
                  className="w-8 h-8 rounded-lg bg-[#111827] hover:bg-[#1E293B] border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Scrollable Body */}
              <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
                {/* Flight Subscription Switcher */}
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setChannelTab('ah302')}
                        className={`px-3 py-1.5 rounded-full border font-mono text-[10px] font-bold transition-colors ${
                          channelTab === 'ah302'
                            ? 'bg-[#0E243B] border-sky-500/40 text-[#38BDF8]'
                            : 'bg-[#070A10] border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        AH-302 · SMS + PUSH
                      </button>
                      <button
                        type="button"
                        onClick={() => setChannelTab('lx138')}
                        className={`px-3 py-1.5 rounded-full border font-mono text-[10px] font-bold transition-colors ${
                          channelTab === 'lx138'
                            ? 'bg-[#0E243B] border-sky-500/40 text-[#38BDF8]'
                            : 'bg-[#070A10] border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        LX 138 · EMAIL + PUSH
                      </button>
                    </div>
                  </div>

                  {/* 2x2 Preference Toggles */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {PREF_OPTIONS.map((item) => {
                      const enabled = currentPrefs[item.key];
                      return (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() => togglePref(item.key, item.label)}
                          className="rounded-xl bg-[#070A10] hover:bg-[#101827] border border-slate-800/90 px-3.5 py-2.5 flex items-center justify-between gap-2 text-left transition-colors"
                        >
                          <span className="text-xs font-semibold text-slate-100">
                            {item.label}
                          </span>
                          <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center transition-colors shrink-0 ${
                              enabled
                                ? 'bg-[#38BDF8] text-[#080B11]'
                                : 'bg-[#161F30] border border-slate-700'
                            }`}
                          >
                            {enabled && <Check className="w-3 h-3 stroke-[3]" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Recent Live Alerts Feed */}
                <div>
                  <div className="flex items-center justify-between mb-3 gap-2">
                    <span className="font-mono text-[10px] font-semibold tracking-widest text-slate-400 uppercase">
                      RECENT LIVE ALERTS ({alerts.length})
                    </span>
                    <div className="flex items-center gap-3">
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={markAllRead}
                          className="text-[11px] font-semibold text-[#38BDF8] hover:text-sky-300 transition-colors"
                        >
                          Mark all read
                        </button>
                      )}
                      {alerts.length > 0 && (
                        <button
                          type="button"
                          onClick={clearAll}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 hover:text-red-400 transition-colors"
                        >
                          <Trash2 className="w-3 h-3" />
                          Clear all
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <AnimatePresence initial={false}>
                      {alerts.map((alert) => (
                        <motion.div
                          key={alert.id}
                          initial={{ opacity: 0, y: -8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, x: 24 }}
                          onClick={() => markAsRead(alert.id)}
                          className={`group cursor-pointer rounded-xl border p-3.5 transition-colors ${
                            alert.unread
                              ? 'bg-[#0C1826] border-sky-500/35 hover:border-sky-400/60'
                              : 'bg-[#070A10] border-slate-800/80 hover:border-slate-700'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-start gap-2.5 min-w-0">
                              {alert.category === 'gate' && (
                                <DoorOpen className="w-4 h-4 text-[#38BDF8] mt-0.5 shrink-0" />
                              )}
                              {alert.category === 'boarding' && (
                                <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                              )}
                              {alert.category === 'delay' && (
                                <Clock className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
                              )}
                              {alert.category === 'baggage' && (
                                <Luggage className="w-4 h-4 text-[#38BDF8] mt-0.5 shrink-0" />
                              )}

                              <div className="min-w-0">
                                <p className="text-xs font-bold text-white flex items-center gap-2">
                                  <span className="truncate">{alert.title}</span>
                                  {alert.unread && (
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#38BDF8] shrink-0" />
                                  )}
                                </p>
                                <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                                  {alert.message}
                                </p>
                              </div>
                            </div>
                            <div className="flex flex-col items-end gap-1.5 shrink-0">
                              <span className="font-mono text-[10px] text-slate-500 whitespace-nowrap">
                                {alert.time}
                              </span>
                              <button
                                type="button"
                                aria-label="Dismiss alert"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  dismissAlert(alert.id);
                                }}
                                className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400 transition-all"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>

                    {alerts.length === 0 && (
                      <div className="rounded-xl bg-[#070A10] border border-slate-800/80 py-10 px-4 text-center">
                        <Bell className="w-5 h-5 text-slate-600 mx-auto mb-2" />
                        <p className="text-xs font-semibold text-slate-300">All caught up</p>
                        <p className="text-[11px] text-slate-500 mt-1">
                          New gate, delay, and baggage alerts will stream here in real time.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Drawer Footer: Clear & Instant Real-Time Test Trigger */}
              <div className="px-6 py-4 border-t border-slate-800/80 bg-[#080C14] flex items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={alerts.length === 0}
                  onClick={clearAll}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#111827] hover:bg-red-500/10 border border-slate-800 hover:border-red-500/35 text-slate-300 hover:text-red-400 text-xs font-semibold transition-colors disabled:opacity-40 disabled:pointer-events-none"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Clear All
                </button>
                <button
                  type="button"
                  onClick={triggerSimulatedAlert}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#102438] hover:bg-[#16324E] border border-sky-500/35 text-[#38BDF8] text-xs font-semibold transition-colors"
                >
                  <Radio className="w-3.5 h-3.5" />
                  Simulate Live Alert
                </button>
              </div>
              </motion.aside>
              </>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}
