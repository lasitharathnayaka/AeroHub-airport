import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  AlertTriangle,
  Building2,
  CheckCircle2,
  Clock,
  Plane,
  Plus,
  RotateCcw,
  Trash2,
  Wand2,
  X,
} from 'lucide-react';
import AdminSidebar from '@/components/layout/AdminSidebar';
import GlassCard from '@/components/ui/GlassCard';
import { useAuditLog } from '@/store/AuditLogContext';
import { gateApi } from '@/api/gateApi';
import { websocketClient } from '@/api/websocketClient';

type BlockTone = 'onTime' | 'delay' | 'scheduled';

interface GateFlightBlock {
  id: string;
  gate: string;
  label: string;
  startHour: number;
  endHour: number;
  tone: BlockTone;
}

const GATES = [
  'A1',
  'A2',
  'A3',
  'A4',
  'A5',
  'A6',
  'A7',
  'A8',
  'A9',
  'A10',
  'A11',
  'A12',
] as const;

const HOURS = [
  '00:00',
  '02:00',
  '04:00',
  '06:00',
  '08:00',
  '10:00',
  '12:00',
  '14:00',
  '16:00',
  '18:00',
  '20:00',
  '22:00',
] as const;

const INITIAL_BLOCKS: GateFlightBlock[] = [
  { id: 'lx-160', gate: 'A1', label: 'LX 160 · NRT', startHour: 2.0, endHour: 5.5, tone: 'onTime' },
  { id: 'ba-713', gate: 'A1', label: 'BA 713 · LHR', startHour: 13.0, endHour: 16.0, tone: 'delay' },
  { id: 'sk-604', gate: 'A1', label: 'SK 604 · CPH', startHour: 18.5, endHour: 22.0, tone: 'scheduled' },

  { id: 'ek-088', gate: 'A2', label: 'EK 088 · DXB', startHour: 6.0, endHour: 9.8, tone: 'onTime' },
  { id: 'qr-096', gate: 'A2', label: 'QR 096 · DOH', startHour: 15.5, endHour: 19.0, tone: 'scheduled' },

  { id: 'ua-053', gate: 'A3', label: 'UA 053 · IAD', startHour: 8.5, endHour: 12.2, tone: 'onTime' },
  { id: 'kl-1958', gate: 'A3', label: 'KL 1958 · AMS', startHour: 19.5, endHour: 22.8, tone: 'scheduled' },

  { id: 'sq-469', gate: 'A4', label: 'SQ 469 · SIN', startHour: 3.8, endHour: 7.2, tone: 'onTime' },
  { id: 'lh-455', gate: 'A4', label: 'LH 455 · FRA', startHour: 13.5, endHour: 16.0, tone: 'delay' },
  { id: 'af-1115', gate: 'A4', label: 'AF 1115 · CDG', startHour: 15.0, endHour: 17.5, tone: 'scheduled' },

  { id: 'lx-138', gate: 'A5', label: 'LX 138 · HKG', startHour: 7.2, endHour: 10.6, tone: 'onTime' },

  { id: 'ul-504', gate: 'A6', label: 'UL 504 · CMB', startHour: 11.4, endHour: 14.6, tone: 'scheduled' },
  { id: 'tk-1910', gate: 'A6', label: 'TK 1910 · IST', startHour: 17.2, endHour: 20.6, tone: 'scheduled' },

  { id: 'dl-067', gate: 'A7', label: 'DL 067 · JFK', startHour: 4.8, endHour: 8.4, tone: 'onTime' },
  { id: 'ib-3473', gate: 'A7', label: 'IB 3473 · MAD', startHour: 14.0, endHour: 16.8, tone: 'delay' },

  { id: 'ac-881', gate: 'A8', label: 'AC 881 · YYZ', startHour: 10.0, endHour: 13.4, tone: 'onTime' },
  { id: 'lx-288', gate: 'A8', label: 'LX 288 · JNB', startHour: 16.5, endHour: 20.4, tone: 'scheduled' },

  { id: 'os-562', gate: 'A9', label: 'OS 562 · VIE', startHour: 2.8, endHour: 5.8, tone: 'onTime' },
  { id: 'tp-931', gate: 'A9', label: 'TP 931 · LIS', startHour: 18.2, endHour: 21.4, tone: 'scheduled' },

  { id: 'lh-1191', gate: 'A10', label: 'LH 1191 · MUC', startHour: 12.4, endHour: 15.0, tone: 'onTime' },

  { id: 'cx-382', gate: 'A11', label: 'CX 382 · HKG', startHour: 8.0, endHour: 11.5, tone: 'onTime' },
  { id: 'ey-074', gate: 'A11', label: 'EY 074 · AUH', startHour: 20.0, endHour: 23.2, tone: 'scheduled' },

  { id: 'aa-065', gate: 'A12', label: 'AA 065 · PHL', startHour: 10.5, endHour: 13.9, tone: 'onTime' },
  { id: 'jl-044', gate: 'A12', label: 'JL 044 · HND', startHour: 15.6, endHour: 19.2, tone: 'scheduled' },
];

const BLOCK_STYLES: Record<BlockTone | 'conflict', string> = {
  onTime: 'bg-emerald-500/15 border-emerald-500/45 text-emerald-300 hover:border-emerald-400',
  delay: 'bg-amber-500/15 border-amber-500/50 text-amber-300 hover:border-amber-400',
  scheduled: 'bg-sky-500/15 border-sky-500/45 text-sky-300 hover:border-sky-400',
  conflict:
    'bg-red-500/25 border-red-500/80 text-red-200 shadow-[0_0_16px_rgba(239,68,68,0.4)] z-20',
};

const DELAY_BREAKDOWN = [
  { label: 'Inbound Turnaround', percent: 42, count: 6, color: '#F59E0B', textClass: 'text-amber-400' },
  { label: 'ATC Slot & Flow Control', percent: 28, count: 4, color: '#38BDF8', textClass: 'text-[#38BDF8]' },
  { label: 'Weather & De-Icing', percent: 18, count: 2, color: '#94A3B8', textClass: 'text-slate-300' },
  { label: 'Crew & Technical', percent: 12, count: 2, color: '#EF4444', textClass: 'text-red-400' },
];

const BUSIEST_GATES = [
  { gate: 'A4', detail: '14 Turnarounds · Widebody', percent: 94, barClass: 'bg-amber-400', textClass: 'text-amber-400' },
  { gate: 'A1', detail: '12 Turnarounds · International', percent: 88, barClass: 'bg-[#38BDF8]', textClass: 'text-[#38BDF8]' },
  { gate: 'A8', detail: '11 Turnarounds · Long-Haul', percent: 82, barClass: 'bg-[#38BDF8]', textClass: 'text-[#38BDF8]' },
  { gate: 'A3', detail: '10 Turnarounds · Mixed', percent: 76, barClass: 'bg-emerald-400', textClass: 'text-emerald-400' },
  { gate: 'A11', detail: '9 Turnarounds · Regional', percent: 68, barClass: 'bg-emerald-400', textClass: 'text-emerald-400' },
];

function getUtcTimeString(): string {
  const now = new Date();
  const hh = String(now.getUTCHours()).padStart(2, '0');
  const mm = String(now.getUTCMinutes()).padStart(2, '0');
  const ss = String(now.getUTCSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss} UTC`;
}

function formatHour(h: number): string {
  const hrs = Math.floor(h);
  const mins = Math.round((h - hrs) * 60);
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

function blocksOverlap(a: GateFlightBlock, b: GateFlightBlock): boolean {
  return a.gate === b.gate && a.id !== b.id && a.startHour < b.endHour && b.startHour < a.endHour;
}

export default function AdminControlCenterPage() {
  const { logAuditEvent } = useAuditLog();
  const [blocks, setBlocks] = useState<GateFlightBlock[]>(INITIAL_BLOCKS);
  const [autoClearEnabled, setAutoClearEnabled] = useState<boolean>(true);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverGate, setDragOverGate] = useState<string | null>(null);
  const [utcTime, setUtcTime] = useState<string>(getUtcTimeString);
  const [toast, setToast] = useState<string | null>(null);

  // Modal state for adding or editing a flight block
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    label: '',
    gate: 'A5',
    startHour: 14.0,
    endHour: 17.0,
    tone: 'scheduled' as BlockTone,
  });

  useEffect(() => {
    const id = window.setInterval(() => setUtcTime(getUtcTimeString()), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Load persisted gate blocks from Spring Boot + subscribe to STOMP /topic/gates
  useEffect(() => {
    gateApi
      .getTimeline()
      .then((rows) => {
        if (rows.length > 0) {
          setBlocks(rows.map((r) => ({ ...r, id: String(r.id) })));
        }
      })
      .catch(() => {
        // Keep seeded defaults when backend is offline
      });

    const unsub = websocketClient.subscribe<Array<GateFlightBlock & { id: string | number }>>(
      '/topic/gates',
      (rows) => {
        if (Array.isArray(rows) && rows.length > 0) {
          setBlocks(rows.map((r) => ({ ...r, id: String(r.id) })));
        }
      }
    );

    return unsub;
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2800);
  };

  // Detect all overlapping flight pairs dynamically
  const conflictMap = useMemo(() => {
    const ids = new Set<string>();
    const pairs: Array<{ gate: string; first: GateFlightBlock; second: GateFlightBlock }> = [];
    for (let i = 0; i < blocks.length; i++) {
      for (let j = i + 1; j < blocks.length; j++) {
        if (blocksOverlap(blocks[i], blocks[j])) {
          ids.add(blocks[i].id);
          ids.add(blocks[j].id);
          pairs.push({ gate: blocks[i].gate, first: blocks[i], second: blocks[j] });
        }
      }
    }
    return { ids, pairs };
  }, [blocks]);

  const activeConflicts = conflictMap.pairs.length;

  // Automatic conflict-clearing system
  useEffect(() => {
    if (!autoClearEnabled || conflictMap.pairs.length === 0) return;

    const timer = window.setTimeout(() => {
      const updated = [...blocks];
      const moves: string[] = [];

      for (const pair of conflictMap.pairs) {
        const idx = updated.findIndex((b) => b.id === pair.second.id);
        if (idx === -1) continue;
        const candidate = updated[idx];

        // Check if still overlapping in updated array
        const stillConflicts = updated.some(
          (other) =>
            other.id !== candidate.id &&
            other.gate === candidate.gate &&
            candidate.startHour < other.endHour &&
            other.startHour < candidate.endHour
        );
        if (!stillConflicts) continue;

        const freeGate = GATES.find(
          (g) =>
            !updated.some(
              (other) =>
                other.id !== candidate.id &&
                other.gate === g &&
                candidate.startHour < other.endHour &&
                other.startHour < candidate.endHour
            )
        );

        if (freeGate) {
          const prevGate = candidate.gate;
          updated[idx] = { ...candidate, gate: freeGate };
          moves.push(`${candidate.label} (${prevGate} → ${freeGate})`);
        }
      }

      if (moves.length > 0) {
        setBlocks(updated);
        logAuditEvent(`Auto-cleared gate conflict: ${moves.join(', ')}`, 'Gate Assignment', 'SUCCESS', 'Sys_AutoClear', '127.0.0.1');
        showToast(`System auto-cleared conflict: ${moves.join(', ')}`);
      }
    }, 1400);

    return () => window.clearTimeout(timer);
  }, [autoClearEnabled, blocks, conflictMap.pairs]);

  const occupiedGateCount = useMemo(
    () => new Set(blocks.map((b) => b.gate)).size,
    [blocks]
  );

  const handleDropOnGate = (targetGate: string) => {
    if (!draggingId) return;
    const block = blocks.find((b) => b.id === draggingId);
    setDraggingId(null);
    setDragOverGate(null);
    if (!block || block.gate === targetGate) return;

    setBlocks((prev) =>
      prev.map((b) => (b.id === draggingId ? { ...b, gate: targetGate } : b))
    );
    if (/^\d+$/.test(block.id)) {
      gateApi
        .updateBlock(block.id, {
          gate: targetGate,
          label: block.label,
          startHour: block.startHour,
          endHour: block.endHour,
          tone: block.tone,
        })
        .catch(() => {
          logAuditEvent(`Reassigned ${block.label} from Gate ${block.gate} to Gate ${targetGate}`, 'Gate Assignment');
        });
    } else {
      logAuditEvent(`Reassigned ${block.label} from Gate ${block.gate} to Gate ${targetGate}`, 'Gate Assignment');
    }
    showToast(`Moved ${block.label} to Gate ${targetGate}`);
  };

  const handleAutoResolve = () => {
    if (activeConflicts === 0) {
      setBlocks(INITIAL_BLOCKS);
      showToast('Restored default Gate A4 overlap demo schedule');
      return;
    }

    const updated = [...blocks];
    let resolvedCount = 0;

    for (const pair of conflictMap.pairs) {
      const idx = updated.findIndex((b) => b.id === pair.second.id);
      if (idx === -1) continue;
      const candidate = updated[idx];

      // Find first gate with no overlap for candidate's window
      const freeGate = GATES.find(
        (g) => !updated.some((other) => other.id !== candidate.id && other.gate === g && candidate.startHour < other.endHour && other.startHour < candidate.endHour)
      );
      if (freeGate) {
        updated[idx] = { ...candidate, gate: freeGate };
        resolvedCount++;
      }
    }

    setBlocks(updated);
    showToast(
      resolvedCount > 0
        ? `Auto-resolved ${resolvedCount} gate conflict${resolvedCount > 1 ? 's' : ''}`
        : 'No free gate available for overlap window'
    );
  };

  const openAddFlightModal = () => {
    setEditingId(null);
    setForm({
      label: '',
      gate: 'A5',
      startHour: 13.0,
      endHour: 16.0,
      tone: 'scheduled',
    });
    setModalOpen(true);
  };

  const openEditFlightModal = (b: GateFlightBlock) => {
    setEditingId(b.id);
    setForm({
      label: b.label,
      gate: b.gate,
      startHour: b.startHour,
      endHour: b.endHour,
      tone: b.tone,
    });
    setModalOpen(true);
  };

  const handleSaveBlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.label.trim()) return;
    const start = Math.max(0, Math.min(22, form.startHour));
    const end = Math.max(start + 1, Math.min(24, form.endHour));

    if (editingId) {
      setBlocks((prev) =>
        prev.map((b) =>
          b.id === editingId
            ? { ...b, label: form.label.trim(), gate: form.gate, startHour: start, endHour: end, tone: form.tone }
            : b
        )
      );
      if (/^\d+$/.test(editingId)) {
        void gateApi
          .updateBlock(editingId, {
            gate: form.gate,
            label: form.label.trim(),
            startHour: start,
            endHour: end,
            tone: form.tone,
          })
          .catch(() => {});
      }
      showToast(`Updated ${form.label.trim()} on Gate ${form.gate}`);
    } else {
      gateApi
        .createBlock({
          gate: form.gate,
          label: form.label.trim().toUpperCase(),
          startHour: start,
          endHour: end,
          tone: form.tone,
        })
        .then((saved) => {
          setBlocks((prev) => [...prev, { ...saved, id: String(saved.id) }]);
        })
        .catch(() => {
          setBlocks((prev) => [
            ...prev,
            {
              id: `flt-${Date.now()}`,
              label: form.label.trim().toUpperCase(),
              gate: form.gate,
              startHour: start,
              endHour: end,
              tone: form.tone,
            },
          ]);
          logAuditEvent(`Assigned ${form.label.trim().toUpperCase()} to Gate ${form.gate}`, 'Gate Assignment');
        });
      showToast(`Assigned ${form.label.trim().toUpperCase()} to Gate ${form.gate}`);
    }
    setModalOpen(false);
  };

  const handleDeleteBlock = () => {
    if (!editingId) return;
    const target = blocks.find((b) => b.id === editingId);
    setBlocks((prev) => prev.filter((b) => b.id !== editingId));
    if (/^\d+$/.test(editingId)) {
      void gateApi.deleteBlock(editingId).catch(() => {});
    }
    setModalOpen(false);
    if (target) showToast(`Removed ${target.label} from Gate ${target.gate}`);
  };

  // Donut chart stroke math
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  let cumulativePercent = 0;

  return (
    <div className="h-screen bg-[#080B11] text-slate-100 flex overflow-hidden">
      <AdminSidebar />

      <main className="flex-1 min-w-0 h-screen overflow-y-auto px-5 sm:px-8 py-6">
        <div className="max-w-[1380px] mx-auto space-y-5 pb-12">
          {/* Top Command Header */}
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 font-mono text-[10px] font-semibold tracking-wider text-emerald-400 uppercase">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  AODB SYNC LIVE
                </span>
                <span className="font-mono text-[11px] text-slate-400 uppercase tracking-wider">
                  CONCOURSE A · GATES A1–A12
                </span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
                Gate &amp; Apron Control Center
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Drag any flight block across gates A1–A12 or click a block to reassign stands and resolve conflicts.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[#0D131F] border border-slate-800/80 font-mono text-xs font-semibold text-white">
                <Clock className="w-3.5 h-3.5 text-[#38BDF8]" />
                <span className="tabular-nums">{utcTime}</span>
              </div>

              <button
                type="button"
                onClick={() => {
                  const next = !autoClearEnabled;
                  setAutoClearEnabled(next);
                  showToast(
                    next
                      ? 'Auto-Clear Conflicts enabled — overlaps will resolve automatically'
                      : 'Auto-Clear Conflicts paused — manual gate resolution mode'
                  );
                }}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                  autoClearEnabled
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/20'
                    : 'bg-[#0D131F] border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    autoClearEnabled
                      ? 'bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.8)]'
                      : 'bg-slate-500'
                  }`}
                />
                Auto-Clear: {autoClearEnabled ? 'ON' : 'OFF'}
              </button>

              <button
                type="button"
                onClick={openAddFlightModal}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0D131F] hover:bg-[#151E2E] border border-slate-700/80 text-xs font-semibold text-slate-100 transition-colors"
              >
                <Plus className="w-3.5 h-3.5 text-[#38BDF8]" />
                Assign Flight
              </button>

              <button
                type="button"
                onClick={handleAutoResolve}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  activeConflicts === 0
                    ? 'bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/20'
                    : 'bg-[#38BDF8] hover:bg-[#0EA5E9] text-[#080B11] shadow-[0_0_20px_rgba(56,189,248,0.25)]'
                }`}
              >
                {activeConflicts === 0 ? (
                  <>
                    <RotateCcw className="w-3.5 h-3.5" />
                    0 Conflicts (Reset Demo)
                  </>
                ) : (
                  <>
                    <Wand2 className="w-3.5 h-3.5" />
                    Auto-Resolve ({activeConflicts})
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Top 4 KPI Cards */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <GlassCard className="p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-semibold tracking-widest text-slate-400 uppercase">
                  SCHEDULED BLOCKS
                </span>
                <Plane className="w-4 h-4 text-[#38BDF8] -rotate-45" />
              </div>
              <div className="mt-3 flex items-baseline justify-between gap-2">
                <span className="font-mono text-2xl font-bold text-white">{blocks.length}</span>
                <span className="font-mono text-[11px] font-semibold text-[#38BDF8] uppercase">
                  CONCOURSE A
                </span>
              </div>
            </GlassCard>

            <GlassCard className="p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-semibold tracking-widest text-slate-400 uppercase">
                  ON-TIME PERFORMANCE
                </span>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="mt-3 flex items-baseline justify-between gap-2">
                <span className="font-mono text-2xl font-bold text-emerald-400">91.4%</span>
                <span className="font-mono text-[11px] font-medium text-slate-400 uppercase">
                  TARGET 90.0%
                </span>
              </div>
            </GlassCard>

            <GlassCard className="p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-semibold tracking-widest text-slate-400 uppercase">
                  ACTIVE GATES OCCUPIED
                </span>
                <Building2 className="w-4 h-4 text-[#38BDF8]" />
              </div>
              <div className="mt-3 flex items-baseline justify-between gap-2">
                <span className="font-mono text-2xl font-bold text-white">
                  {occupiedGateCount} / {GATES.length}
                </span>
                <span className="font-mono text-[11px] font-semibold text-[#38BDF8] uppercase">
                  {Math.round((occupiedGateCount / GATES.length) * 100)}% CAPACITY
                </span>
              </div>
            </GlassCard>

            <GlassCard className="p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-semibold tracking-widest text-slate-400 uppercase">
                  GATE CONFLICTS
                </span>
                <AlertTriangle
                  className={`w-4 h-4 ${activeConflicts > 0 ? 'text-red-400' : 'text-emerald-400'}`}
                />
              </div>
              <div className="mt-3 flex items-baseline justify-between gap-2">
                <span
                  className={`font-mono text-2xl font-bold ${
                    activeConflicts > 0 ? 'text-red-400' : 'text-emerald-400'
                  }`}
                >
                  {activeConflicts}
                </span>
                <span
                  className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold uppercase border ${
                    activeConflicts === 0
                      ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-400'
                      : 'bg-red-500/15 border-red-500/35 text-red-400'
                  }`}
                >
                  {activeConflicts === 0 ? 'CLEAR' : `${activeConflicts} OVERLAP`}
                </span>
              </div>
            </GlassCard>
          </section>

          {/* Gate Assignment Timeline Gantt */}
          <GlassCard className="overflow-hidden">
            {/* Header & Legend */}
            <div className="px-5 py-4 border-b border-slate-800/80 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-3 flex-wrap">
                  <h2 className="font-display font-bold text-lg text-white tracking-tight">
                    Gate Assignment Timeline
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-md bg-[#0C2136] border border-sky-500/25 font-mono text-[11px] font-semibold text-[#38BDF8]">
                    00:00 – 24:00 UTC
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Drag any flight block onto another gate row to reassign, or click a block to edit time &amp; status.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-300">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  ON TIME
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-400" />
                  BOARDING / DELAY
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#38BDF8]" />
                  SCHEDULED
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-red-500" />
                  CONFLICT
                </span>
              </div>
            </div>

            {/* Dynamic Conflict Alert Banner */}
            <AnimatePresence initial={false}>
              {conflictMap.pairs.length > 0 && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.22 }}
                  className="overflow-hidden border-b border-red-500/30 bg-red-950/45"
                >
                  <div className="px-5 py-2.5 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 text-xs text-red-200">
                      <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                      <span>
                        <strong className="font-mono text-red-300">
                          GATE {conflictMap.pairs[0].gate} OVERLAP DETECTED:
                        </strong>{' '}
                        {conflictMap.pairs[0].first.label} ({formatHour(conflictMap.pairs[0].first.startHour)}–
                        {formatHour(conflictMap.pairs[0].first.endHour)}) conflicts with{' '}
                        {conflictMap.pairs[0].second.label} ({formatHour(conflictMap.pairs[0].second.startHour)}–
                        {formatHour(conflictMap.pairs[0].second.endHour)}).
                        {autoClearEnabled && (
                          <span className="ml-2 font-mono text-[11px] text-emerald-300">
                            · Auto-clearing to free stand...
                          </span>
                        )}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleAutoResolve}
                      className="px-3.5 py-1.5 rounded-lg bg-red-500 hover:bg-red-400 text-white text-xs font-semibold transition-colors shrink-0"
                    >
                      Auto-Reassign Conflict
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Gantt Chart Matrix */}
            <div className="overflow-x-auto">
              <div className="min-w-[920px]">
                {/* Time Header Row */}
                <div className="grid grid-cols-[84px_1fr] border-b border-slate-800/80 bg-[#0A0F18]/80 font-mono text-[10px] font-semibold text-slate-400">
                  <div className="py-2.5 pl-5 pr-3 border-r border-slate-800/70">GATE</div>
                  <div className="grid grid-cols-12">
                    {HOURS.map((hour) => (
                      <div
                        key={hour}
                        className={`py-2.5 pl-2 border-l border-slate-800/50 first:border-l-0 ${
                          hour === '14:00' ? 'text-[#38BDF8] font-bold' : ''
                        }`}
                      >
                        {hour}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Gate Rows */}
                <div className="relative divide-y divide-slate-800/60">
                  {/* 14:00 Current-Time Vertical Indicator Line */}
                  <div
                    className="pointer-events-none absolute top-0 bottom-0 z-10 border-l border-[#38BDF8]/80"
                    style={{ left: 'calc(84px + (100% - 84px) * 0.58333)' }}
                  />

                  {GATES.map((gate) => {
                    const rowBlocks = blocks.filter((b) => b.gate === gate);
                    const isConflictGate = rowBlocks.some((b) => conflictMap.ids.has(b.id));
                    const isDropTarget = dragOverGate === gate;

                    return (
                      <div
                        key={gate}
                        onDragOver={(e) => {
                          e.preventDefault();
                          if (dragOverGate !== gate) setDragOverGate(gate);
                        }}
                        onDragLeave={() => {
                          if (dragOverGate === gate) setDragOverGate(null);
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          handleDropOnGate(gate);
                        }}
                        className={`grid grid-cols-[84px_1fr] h-11 items-center transition-colors ${
                          isDropTarget
                            ? 'bg-sky-500/15 ring-1 ring-inset ring-sky-400/50'
                            : isConflictGate
                            ? 'bg-red-950/20'
                            : 'hover:bg-[#101827]/60'
                        }`}
                      >
                        {/* Gate Label Cell */}
                        <div className="h-full pl-5 pr-3 border-r border-slate-800/70 flex items-center justify-between">
                          <span
                            className={`font-mono text-xs font-bold ${
                              isConflictGate ? 'text-red-400' : 'text-white'
                            }`}
                          >
                            {gate}
                          </span>
                          {isConflictGate ? (
                            <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
                          ) : (
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                rowBlocks.length === 0 ? 'bg-slate-600' : 'bg-emerald-400'
                              }`}
                            />
                          )}
                        </div>

                        {/* Timeline Track */}
                        <div className="relative h-full">
                          <div className="absolute inset-0 grid grid-cols-12 pointer-events-none">
                            {HOURS.map((h) => (
                              <div
                                key={h}
                                className="border-l border-slate-800/35 first:border-l-0 h-full"
                              />
                            ))}
                          </div>

                          {/* Draggable & Clickable Flight Blocks */}
                          {rowBlocks.map((block) => {
                            const isConflict = conflictMap.ids.has(block.id);
                            const leftPct = (block.startHour / 24) * 100;
                            const widthPct = ((block.endHour - block.startHour) / 24) * 100;
                            const toneKey = isConflict ? 'conflict' : block.tone;

                            return (
                              <div
                                key={block.id}
                                draggable
                                onDragStart={() => setDraggingId(block.id)}
                                onDragEnd={() => {
                                  setDraggingId(null);
                                  setDragOverGate(null);
                                }}
                                onClick={() => openEditFlightModal(block)}
                                style={{
                                  left: `${leftPct}%`,
                                  width: `${widthPct}%`,
                                }}
                                title={`${block.label} (${formatHour(block.startHour)}–${formatHour(block.endHour)}) · Drag to move or click to edit`}
                                className={`absolute cursor-grab active:cursor-grabbing ${
                                  isConflict ? 'top-2 bottom-1' : 'top-1.5 bottom-1.5'
                                } rounded-md border px-2 flex items-center overflow-hidden font-mono text-[10px] font-bold tracking-tight whitespace-nowrap transition-all ${
                                  BLOCK_STYLES[toneKey]
                                } ${draggingId === block.id ? 'opacity-40' : ''}`}
                              >
                                <span className="truncate">
                                  {isConflict ? `${block.label} · OVERLAP` : block.label}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </GlassCard>

          {/* Bottom 2 Analytics Cards */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Delay Breakdown Chart */}
            <GlassCard className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-display font-bold text-base text-white">
                    Delay Breakdown Chart
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Root-cause distribution across 14 delayed departures today
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-md bg-amber-500/10 border border-amber-500/30 font-mono text-[11px] font-bold text-amber-400 shrink-0">
                  AVG +24 MIN
                </span>
              </div>

              <div className="mt-6 flex flex-col sm:flex-row items-center gap-7">
                <div className="relative w-32 h-32 shrink-0">
                  <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                    {DELAY_BREAKDOWN.map((seg) => {
                      const dash = (seg.percent / 100) * circumference;
                      const offset = -(cumulativePercent / 100) * circumference;
                      cumulativePercent += seg.percent;
                      return (
                        <circle
                          key={seg.label}
                          cx="50"
                          cy="50"
                          r={radius}
                          fill="transparent"
                          stroke={seg.color}
                          strokeWidth="12"
                          strokeDasharray={`${dash} ${circumference - dash}`}
                          strokeDashoffset={offset}
                        />
                      );
                    })}
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="font-mono text-xl font-bold text-white leading-none">14</span>
                    <span className="font-mono text-[9px] tracking-widest text-slate-400 uppercase mt-1">
                      DELAYS
                    </span>
                  </div>
                </div>

                <div className="flex-1 w-full space-y-3.5">
                  {DELAY_BREAKDOWN.map((item) => (
                    <div key={item.label}>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="font-medium text-slate-200">{item.label}</span>
                        <span className={`font-mono font-bold ${item.textClass}`}>
                          {item.percent}% <span className="text-slate-500">·</span> {item.count}
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-slate-800/90 overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${item.percent}%`, backgroundColor: item.color }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </GlassCard>

            {/* Busiest Terminal Gates */}
            <GlassCard className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-display font-bold text-base text-white">
                    Busiest Terminal Gates
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    24-hour stand utilization &amp; turnaround volume
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-md bg-[#0C2136] border border-sky-500/30 font-mono text-[11px] font-bold text-[#38BDF8] shrink-0">
                  CONCOURSE A
                </span>
              </div>

              <div className="mt-6 space-y-4">
                {BUSIEST_GATES.map((item) => (
                  <div key={item.gate} className="flex items-center gap-4">
                    <span className={`font-mono text-xs font-bold w-7 shrink-0 ${item.textClass}`}>
                      {item.gate}
                    </span>
                    <div className="flex-1">
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="font-medium text-slate-200">{item.detail}</span>
                        <span className={`font-mono font-bold ${item.textClass}`}>
                          {item.percent}%
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-slate-800/90 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${item.barClass}`}
                          style={{ width: `${item.percent}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>
          </section>
        </div>
      </main>

      {/* Assign / Edit Flight Block Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl bg-[#0D131F] border border-slate-700/80 shadow-2xl overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
                <h2 className="font-display font-bold text-base text-white">
                  {editingId ? 'Edit Gate Assignment' : 'Assign Flight to Gate'}
                </h2>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveBlock} className="p-6 space-y-4">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">
                    Flight &amp; Destination *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.label}
                    onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))}
                    placeholder="e.g. LX 304 · JFK"
                    className="w-full px-3 py-2 rounded-xl bg-[#070A10] border border-slate-800 font-mono text-xs text-white focus:outline-none focus:border-sky-500/50"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">
                      Gate
                    </label>
                    <select
                      value={form.gate}
                      onChange={(e) => setForm((f) => ({ ...f, gate: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl bg-[#070A10] border border-slate-800 font-mono text-xs text-white focus:outline-none focus:border-sky-500/50"
                    >
                      {GATES.map((g) => (
                        <option key={g} value={g}>
                          Gate {g}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">
                      Status
                    </label>
                    <select
                      value={form.tone}
                      onChange={(e) => setForm((f) => ({ ...f, tone: e.target.value as BlockTone }))}
                      className="w-full px-3 py-2 rounded-xl bg-[#070A10] border border-slate-800 text-xs text-white focus:outline-none focus:border-sky-500/50"
                    >
                      <option value="onTime">On Time</option>
                      <option value="delay">Boarding / Delay</option>
                      <option value="scheduled">Scheduled</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">
                      Start Hour (UTC 0–22)
                    </label>
                    <input
                      type="number"
                      step={0.5}
                      min={0}
                      max={22}
                      value={form.startHour}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, startHour: Number(e.target.value) }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#070A10] border border-slate-800 font-mono text-xs text-white focus:outline-none focus:border-sky-500/50"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">
                      End Hour (UTC 1–24)
                    </label>
                    <input
                      type="number"
                      step={0.5}
                      min={1}
                      max={24}
                      value={form.endHour}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, endHour: Number(e.target.value) }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#070A10] border border-slate-800 font-mono text-xs text-white focus:outline-none focus:border-sky-500/50"
                    />
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between gap-2">
                  {editingId ? (
                    <button
                      type="button"
                      onClick={handleDeleteBlock}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-xs font-semibold text-red-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  ) : (
                    <span />
                  )}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setModalOpen(false)}
                      className="px-4 py-2 rounded-xl bg-[#070A10] hover:bg-slate-800 border border-slate-800 text-xs font-medium text-slate-300"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-[#38BDF8] hover:bg-sky-300 text-[#080B11] text-xs font-bold transition-colors"
                    >
                      {editingId ? 'Save Changes' : 'Assign Flight'}
                    </button>
                  </div>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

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
