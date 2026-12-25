import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BellRing, CheckCircle2, Clock, DoorOpen, Luggage, X } from 'lucide-react';
import { alertApi, type BackendAlertDto } from '@/api/alertApi';
import { websocketClient } from '@/api/websocketClient';
import { useAuth } from '@/store/AuthContext';

export type AlertChannelTab = 'ah302' | 'lx138';
export type AlertCategory = 'gate' | 'delay' | 'boarding' | 'baggage';

export interface LiveAlertItem {
  id: string;
  title: string;
  message: string;
  time: string;
  category: AlertCategory;
  unread: boolean;
}

interface NotificationContextValue {
  alerts: LiveAlertItem[];
  unreadCount: number;
  channelTab: AlertChannelTab;
  setChannelTab: (tab: AlertChannelTab) => void;
  prefs: Record<AlertChannelTab, Record<AlertCategory, boolean>>;
  togglePref: (category: AlertCategory, label: string) => void;
  markAllRead: () => void;
  markAsRead: (id: string) => void;
  dismissAlert: (id: string) => void;
  clearAll: () => void;
  pushCustomAlert: (title: string, message: string, category: AlertCategory) => void;
  triggerSimulatedAlert: () => void;
}

const NotificationContext = createContext<NotificationContextValue | null>(null);

function getCetClock(): string {
  const now = new Date();
  const hh = String((now.getUTCHours() + 1) % 24).padStart(2, '0');
  const mm = String(now.getUTCMinutes()).padStart(2, '0');
  return `${hh}:${mm} CET`;
}

const INITIAL_ALERTS: LiveAlertItem[] = [
  {
    id: 'init-1',
    title: 'AH-302 · Gate B12 Confirmed',
    message: 'Boarding begins at 21:10 CET in Concourse B (8 min walk from Security).',
    time: '17:38 CET',
    category: 'gate',
    unread: true,
  },
  {
    id: 'init-2',
    title: 'AH-302 · Digital Pass Issued',
    message: 'Seat 12F confirmed. Pass synced to Apple Wallet and SMS backup.',
    time: '15:10 CET',
    category: 'boarding',
    unread: true,
  },
  {
    id: 'init-3',
    title: 'LX 138 · Check-In Window Open',
    message: 'Select your preferred cabin seat for SIN → ZRH before departure.',
    time: '12:00 CET',
    category: 'delay',
    unread: false,
  },
];

const SIMULATED_STREAM: Omit<LiveAlertItem, 'id' | 'time' | 'unread'>[] = [
  {
    title: 'AH-302 · Priority Boarding Call',
    message: 'Zones 1 & 2 invited to Gate B12 biometric e-Gates. Fast Track open.',
    category: 'boarding',
  },
  {
    title: 'AH-302 · Gate Telemetry Verified',
    message: 'Aircraft A350-900 docked at Stand B12. Jet-bridge connected.',
    category: 'gate',
  },
  {
    title: 'LX 138 · Schedule On-Time Update',
    message: 'Favorable tailwinds reported; estimated arrival ahead by 12 minutes.',
    category: 'delay',
  },
  {
    title: 'BG-884920 · Baggage Loaded',
    message: 'Smart-tagged luggage confirmed inside Forward Hold ULD-2.',
    category: 'baggage',
  },
];

export function NotificationProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  const [alerts, setAlerts] = useState<LiveAlertItem[]>(INITIAL_ALERTS);
  const [channelTab, setChannelTab] = useState<AlertChannelTab>('ah302');
  const [streamCursor, setStreamCursor] = useState<number>(0);
  const [liveToast, setLiveToast] = useState<LiveAlertItem | null>(null);

  const [prefs, setPrefs] = useState<Record<AlertChannelTab, Record<AlertCategory, boolean>>>({
    ah302: {
      gate: true,
      delay: true,
      boarding: true,
      baggage: true,
    },
    lx138: {
      gate: true,
      delay: true,
      boarding: false,
      baggage: true,
    },
  });

  const pushAlert = useCallback((incoming: Omit<LiveAlertItem, 'id' | 'time' | 'unread'> & { id?: string; time?: string }) => {
    const newAlert: LiveAlertItem = {
      ...incoming,
      id: incoming.id || `live-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      time: incoming.time || getCetClock(),
      unread: true,
    };
    setAlerts((prev) => {
      if (prev.some((a) => a.id === newAlert.id)) return prev;
      return [newAlert, ...prev].slice(0, 30);
    });
    setLiveToast(newAlert);
  }, []);

  // Load persisted alerts from Spring Boot + subscribe to STOMP /topic/alerts
  useEffect(() => {
    alertApi
      .list()
      .then((rows) => {
        if (rows.length > 0) {
          setAlerts(
            rows.map((r, idx) => ({
              id: String(r.id),
              title: r.title,
              message: r.message,
              time: r.time,
              category: r.category || 'gate',
              unread: idx < 2,
            }))
          );
        }
      })
      .catch(() => {
        // Fallback to local seed alerts when backend is offline
      });

    const unsub = websocketClient.subscribe<BackendAlertDto>('/topic/alerts', (dto) => {
      pushAlert({
        id: String(dto.id),
        title: dto.title,
        message: dto.message,
        time: dto.time,
        category: dto.category || 'gate',
      });
    });

    return unsub;
  }, [pushAlert]);

  // Auto-dismiss live incoming toast after 4.5s
  useEffect(() => {
    if (!liveToast) return;
    const id = window.setTimeout(() => setLiveToast(null), 4500);
    return () => window.clearTimeout(id);
  }, [liveToast]);

  // Real-time simulated WebSocket alert stream every 28 seconds (only when signed in)
  useEffect(() => {
    if (!isAuthenticated) {
      setLiveToast(null);
      return;
    }
    const id = window.setInterval(() => {
      setStreamCursor((cursor) => {
        const nextTemplate = SIMULATED_STREAM[cursor % SIMULATED_STREAM.length];
        const isAllowed =
          prefs.ah302[nextTemplate.category] || prefs.lx138[nextTemplate.category];
        if (isAllowed) {
          pushAlert(nextTemplate);
        }
        return cursor + 1;
      });
    }, 28000);
    return () => window.clearInterval(id);
  }, [isAuthenticated, prefs, pushAlert]);

  const triggerSimulatedAlert = useCallback(() => {
    const template = SIMULATED_STREAM[streamCursor % SIMULATED_STREAM.length];
    setStreamCursor((c) => c + 1);
    pushAlert(template);
  }, [streamCursor, pushAlert]);

  const pushCustomAlert = useCallback(
    (title: string, message: string, category: AlertCategory) => {
      alertApi
        .broadcast({ title, message, category })
        .then((saved) => {
          pushAlert({
            id: String(saved.id),
            title: saved.title,
            message: saved.message,
            time: saved.time,
            category: saved.category || category,
          });
        })
        .catch(() => {
          pushAlert({ title, message, category });
        });
    },
    [pushAlert]
  );

  const togglePref = useCallback(
    (category: AlertCategory, label: string) => {
      setPrefs((prev) => {
        const nextVal = !prev[channelTab][category];
        const updatedTab = {
          ...prev[channelTab],
          [category]: nextVal,
        };
        void alertApi
          .savePreferences({
            channelTab,
            gate: updatedTab.gate,
            delay: updatedTab.delay,
            boarding: updatedTab.boarding,
            baggage: updatedTab.baggage,
          })
          .catch(() => {});
        setLiveToast({
          id: `pref-${Date.now()}`,
          title: `${channelTab === 'ah302' ? 'AH-302' : 'LX 138'} · Preferences Saved`,
          message: `${label} ${nextVal ? 'enabled' : 'disabled'} for live push telemetry.`,
          time: getCetClock(),
          category,
          unread: false,
        });
        return {
          ...prev,
          [channelTab]: updatedTab,
        };
      });
    },
    [channelTab]
  );

  const markAllRead = useCallback(() => {
    setAlerts((prev) => prev.map((a) => ({ ...a, unread: false })));
  }, []);

  const markAsRead = useCallback((id: string) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, unread: false } : a)));
  }, []);

  const dismissAlert = useCallback((id: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
    void alertApi.dismiss(id).catch(() => {});
  }, []);

  const clearAll = useCallback(() => {
    setAlerts([]);
    setLiveToast(null);
    void alertApi.clearAll().catch(() => {});
  }, []);

  const unreadCount = useMemo(
    () => alerts.filter((a) => a.unread).length,
    [alerts]
  );

  const value = useMemo(
    () => ({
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
      pushCustomAlert,
      triggerSimulatedAlert,
    }),
    [
      alerts,
      unreadCount,
      channelTab,
      prefs,
      togglePref,
      markAllRead,
      markAsRead,
      dismissAlert,
      clearAll,
      pushCustomAlert,
      triggerSimulatedAlert,
    ]
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}

      {/* Global Real-Time Floating Live Alert Toast */}
      <AnimatePresence>
        {liveToast && (
          <motion.div
            key={liveToast.id}
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            className="fixed bottom-6 right-6 z-50 w-[340px] max-w-[calc(100vw-2rem)] rounded-2xl bg-[#0B1220]/95 backdrop-blur-xl border border-sky-500/35 p-4 shadow-[0_16px_48px_rgba(0,0,0,0.65)]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#102438] border border-sky-500/30 flex items-center justify-center shrink-0 mt-0.5">
                  {liveToast.category === 'gate' && <DoorOpen className="w-4 h-4 text-[#38BDF8]" />}
                  {liveToast.category === 'boarding' && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  )}
                  {liveToast.category === 'delay' && <Clock className="w-4 h-4 text-amber-400" />}
                  {liveToast.category === 'baggage' && <Luggage className="w-4 h-4 text-[#38BDF8]" />}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-white flex items-center gap-1.5">
                    <BellRing className="w-3 h-3 text-[#38BDF8] shrink-0" />
                    <span className="truncate">{liveToast.title}</span>
                  </p>
                  <p className="text-[11px] text-slate-300 leading-relaxed mt-1">
                    {liveToast.message}
                  </p>
                  <p className="font-mono text-[10px] text-slate-500 mt-1.5">{liveToast.time}</p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => setLiveToast(null)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return ctx;
}
