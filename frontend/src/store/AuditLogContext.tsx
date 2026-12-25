import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { adminApi } from '@/api/adminApi';
import { websocketClient } from '@/api/websocketClient';

export type AuditStatus = 'SUCCESS' | 'WARNING' | 'BLOCKED';

export interface AuditEvent {
  id: string;
  time: string;
  actor: string;
  action: string;
  resource: string;
  ip: string;
  status: AuditStatus;
}

interface AuditLogContextValue {
  logs: AuditEvent[];
  streamingEnabled: boolean;
  setStreamingEnabled: (enabled: boolean) => void;
  logAuditEvent: (
    action: string,
    resource: string,
    status?: AuditStatus,
    actor?: string,
    ip?: string
  ) => void;
  exportAuditCsv: (rows?: AuditEvent[]) => void;
}

const AuditLogContext = createContext<AuditLogContextValue | null>(null);

function getUtcClock(): string {
  const d = new Date();
  return [d.getUTCHours(), d.getUTCMinutes(), d.getUTCSeconds()]
    .map((n) => String(n).padStart(2, '0'))
    .join(':');
}

const INITIAL_AUDIT_LOGS: AuditEvent[] = [
  {
    id: 'ev-1',
    time: '17:46:12',
    actor: 'Admin_SarahK',
    action: 'Assigned Gate B12 to AH-514',
    resource: 'Gate Assignment',
    ip: '10.42.18.104',
    status: 'SUCCESS',
  },
  {
    id: 'ev-2',
    time: '17:44:58',
    actor: 'Sys_CronSync',
    action: 'Synced 142 AODB flight legs',
    resource: 'System Config',
    ip: '127.0.0.1',
    status: 'SUCCESS',
  },
  {
    id: 'ev-3',
    time: '17:41:09',
    actor: 'Ops_MarcusV',
    action: 'Updated T3 capacity to 4,200/hr',
    resource: 'System Config',
    ip: '10.42.19.88',
    status: 'SUCCESS',
  },
  {
    id: 'ev-4',
    time: '17:38:27',
    actor: 'API_LH_Feed',
    action: 'Rate limit threshold 85% reached',
    resource: 'API & Tokens',
    ip: '185.44.12.9',
    status: 'WARNING',
  },
  {
    id: 'ev-5',
    time: '17:33:14',
    actor: 'Sec_Gateway',
    action: 'Blocked expired mTLS client cert',
    resource: 'Auth Gateway',
    ip: '91.203.14.77',
    status: 'BLOCKED',
  },
  {
    id: 'ev-6',
    time: '17:29:03',
    actor: 'Admin_ElenaR',
    action: 'Rotated BA Partner API token',
    resource: 'API & Tokens',
    ip: '10.42.18.112',
    status: 'SUCCESS',
  },
  {
    id: 'ev-7',
    time: '17:21:45',
    actor: 'Admin_SarahK',
    action: 'Set Crosswind Advisory standby',
    resource: 'Alert Banner',
    ip: '10.42.18.104',
    status: 'SUCCESS',
  },
];

const BACKGROUND_SYSTEM_EVENTS: Array<Omit<AuditEvent, 'id' | 'time'>> = [
  {
    actor: 'Sys_CronSync',
    action: 'Verified AODB flight telemetry checksum (418 legs)',
    resource: 'System Config',
    ip: '127.0.0.1',
    status: 'SUCCESS',
  },
  {
    actor: 'Gate_Telemetry',
    action: 'Biometric e-Gate heartbeat OK across Concourse A',
    resource: 'Gate Assignment',
    ip: '10.42.10.22',
    status: 'SUCCESS',
  },
  {
    actor: 'RFID_Sortation',
    action: 'Polled 640 active baggage smart-tags on Carousel 4',
    resource: 'Baggage Ops',
    ip: '10.42.24.19',
    status: 'SUCCESS',
  },
  {
    actor: 'API_LX_Feed',
    action: 'Partner OAuth2 burst latency 180ms detected',
    resource: 'API & Tokens',
    ip: '194.209.88.14',
    status: 'WARNING',
  },
  {
    actor: 'Sec_Gateway',
    action: 'Rejected unsigned webhook attempt on /api/v1/gates',
    resource: 'Auth Gateway',
    ip: '45.134.12.91',
    status: 'BLOCKED',
  },
];

export function AuditLogProvider({ children }: { children: ReactNode }) {
  const [logs, setLogs] = useState<AuditEvent[]>(INITIAL_AUDIT_LOGS);
  const [streamingEnabled, setStreamingEnabled] = useState<boolean>(true);

  useEffect(() => {
    adminApi
      .listAuditLogs()
      .then((rows) => {
        if (rows.length > 0) {
          setLogs(
            rows.map((r) => ({
              ...r,
              id: String(r.id),
            }))
          );
        }
      })
      .catch(() => {
        // Fallback to local seed logs when backend is offline
      });

    const unsub = websocketClient.subscribe<AuditEvent & { timeLabel?: string; ipAddress?: string }>(
      '/topic/audit',
      (incoming) => {
        const normalized: AuditEvent = {
          id: String(incoming.id),
          time: incoming.time || incoming.timeLabel || getUtcClock(),
          actor: incoming.actor,
          action: incoming.action,
          resource: incoming.resource,
          ip: incoming.ip || incoming.ipAddress || '10.42.18.104',
          status: (incoming.status as AuditStatus) || 'SUCCESS',
        };
        setLogs((prev) => {
          if (prev.some((l) => String(l.id) === normalized.id)) return prev;
          return [normalized, ...prev].slice(0, 100);
        });
      }
    );

    return unsub;
  }, []);

  const logAuditEvent = useCallback(
    (
      action: string,
      resource: string,
      status: AuditStatus = 'SUCCESS',
      actor = 'Admin_SarahK',
      ip = '10.42.18.104'
    ) => {
      adminApi
        .createAuditLog({ action, resource, status, actor, ip })
        .then((saved) => {
          const normalized: AuditEvent = {
            ...saved,
            id: String(saved.id),
          };
          setLogs((prev) => {
            if (prev.some((l) => String(l.id) === normalized.id)) return prev;
            return [normalized, ...prev].slice(0, 100);
          });
        })
        .catch(() => {
          const event: AuditEvent = {
            id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            time: getUtcClock(),
            actor,
            action,
            resource,
            ip,
            status,
          };
          setLogs((prev) => [event, ...prev].slice(0, 100));
        });
    },
    []
  );

  // Live background system event stream
  useEffect(() => {
    if (!streamingEnabled) return;
    let idx = 0;
    const interval = window.setInterval(() => {
      const sample = BACKGROUND_SYSTEM_EVENTS[idx % BACKGROUND_SYSTEM_EVENTS.length];
      idx += 1;
      setLogs((prev) =>
        [
          {
            id: `ev-live-${Date.now()}`,
            time: getUtcClock(),
            ...sample,
          },
          ...prev,
        ].slice(0, 100)
      );
    }, 18000);

    return () => window.clearInterval(interval);
  }, [streamingEnabled]);

  const exportAuditCsv = useCallback(
    (rows?: AuditEvent[]) => {
      const target = rows ?? logs;
      const header = ['Time (UTC)', 'Actor', 'Action', 'Resource', 'IP', 'Status'];
      const escape = (val: string) => `"${val.replace(/"/g, '""')}"`;
      const csvLines = [
        header.join(','),
        ...target.map((r) =>
          [r.time, r.actor, r.action, r.resource, r.ip, r.status].map(escape).join(',')
        ),
      ];
      const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const dateStr = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `aerohub-audit-log-${dateStr}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    },
    [logs]
  );

  const value = useMemo(
    () => ({
      logs,
      streamingEnabled,
      setStreamingEnabled,
      logAuditEvent,
      exportAuditCsv,
    }),
    [logs, streamingEnabled, logAuditEvent, exportAuditCsv]
  );

  return <AuditLogContext.Provider value={value}>{children}</AuditLogContext.Provider>;
}

export function useAuditLog(): AuditLogContextValue {
  const ctx = useContext(AuditLogContext);
  if (!ctx) {
    throw new Error('useAuditLog must be used within an AuditLogProvider');
  }
  return ctx;
}
