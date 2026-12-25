import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Edit3,
  ImagePlus,
  Plane,
  Plus,
  Search,
  Trash2,
  Upload,
  Wrench,
  X,
} from 'lucide-react';
import AdminSidebar from '@/components/layout/AdminSidebar';
import GlassCard from '@/components/ui/GlassCard';
import { useAuditLog } from '@/store/AuditLogContext';
import { adminApi } from '@/api/adminApi';

type AircraftStatus = 'ACTIVE' | 'BOARDING' | 'IN FLIGHT' | 'MAINTENANCE';

interface AircraftRecord {
  id: string | number;
  registration: string;
  airline: string;
  model: string;
  capacity: number;
  assignedGate: string;
  currentFlight: string;
  status: AircraftStatus;
  imageUrl: string;
}

const PRESET_AIRCRAFT_IMAGES = [
  { label: 'Dreamliner 787', url: '/images/boeing-787-9.jpg' },
  { label: 'Flagship A350', url: '/images/hero-jet-pro.png' },
] as const;

const INITIAL_FLEET: AircraftRecord[] = [
  {
    id: 'ac-1',
    registration: 'HB-JNA',
    airline: 'Swiss International',
    model: 'Airbus A350-900 XWB',
    capacity: 300,
    assignedGate: 'A5',
    currentFlight: 'LX 138',
    status: 'BOARDING',
    imageUrl: '/images/hero-jet-pro.png',
  },
  {
    id: 'ac-2',
    registration: 'D-ABPA',
    airline: 'Lufthansa',
    model: 'Boeing 787-9 Dreamliner',
    capacity: 294,
    assignedGate: 'A4',
    currentFlight: 'LH 455',
    status: 'ACTIVE',
    imageUrl: '/images/boeing-787-9.jpg',
  },
  {
    id: 'ac-3',
    registration: '9V-SMU',
    airline: 'Singapore Airlines',
    model: 'Airbus A350-900',
    capacity: 253,
    assignedGate: 'A4',
    currentFlight: 'SQ 469',
    status: 'ACTIVE',
    imageUrl: '/images/hero-jet-pro.png',
  },
  {
    id: 'ac-4',
    registration: 'G-ZBKB',
    airline: 'British Airways',
    model: 'Boeing 787-9 Dreamliner',
    capacity: 216,
    assignedGate: 'B18',
    currentFlight: 'AH 514',
    status: 'BOARDING',
    imageUrl: '/images/boeing-787-9.jpg',
  },
  {
    id: 'ac-5',
    registration: 'A6-EEW',
    airline: 'Emirates',
    model: 'Airbus A380-800',
    capacity: 489,
    assignedGate: 'A2',
    currentFlight: 'EK 088',
    status: 'IN FLIGHT',
    imageUrl: '/images/hero-jet-pro.png',
  },
  {
    id: 'ac-6',
    registration: 'F-HTYA',
    airline: 'Air France',
    model: 'Airbus A350-900',
    capacity: 324,
    assignedGate: 'A5',
    currentFlight: 'AF 1115',
    status: 'ACTIVE',
    imageUrl: '/images/hero-jet-pro.png',
  },
  {
    id: 'ac-7',
    registration: 'N825NW',
    airline: 'Delta Air Lines',
    model: 'Airbus A330-300',
    capacity: 282,
    assignedGate: 'A7',
    currentFlight: 'DL 067',
    status: 'IN FLIGHT',
    imageUrl: '/images/boeing-787-9.jpg',
  },
  {
    id: 'ac-8',
    registration: 'HB-JMD',
    airline: 'Swiss International',
    model: 'Airbus A340-300',
    capacity: 215,
    assignedGate: 'Hangar 3',
    currentFlight: '—',
    status: 'MAINTENANCE',
    imageUrl: '/images/boeing-787-9.jpg',
  },
];

const STATUS_STYLES: Record<AircraftStatus, string> = {
  ACTIVE: 'bg-emerald-500/15 border-emerald-500/35 text-emerald-400',
  BOARDING: 'bg-sky-500/15 border-sky-500/35 text-[#38BDF8]',
  'IN FLIGHT': 'bg-indigo-500/15 border-indigo-500/35 text-indigo-300',
  MAINTENANCE: 'bg-amber-500/15 border-amber-500/35 text-amber-400',
};

interface AircraftFormState extends Omit<AircraftRecord, 'id'> {
  destination: string;
  departureTime: string;
}

const EMPTY_FORM: AircraftFormState = {
  registration: '',
  airline: 'Swiss International',
  model: 'Airbus A350-900',
  capacity: 280,
  assignedGate: 'A10',
  currentFlight: '',
  status: 'ACTIVE',
  imageUrl: '/images/boeing-787-9.jpg',
  destination: 'Colombo (CMB)',
  departureTime: '16:30',
};

export default function AdminFleetPage() {
  const { logAuditEvent } = useAuditLog();
  const [fleet, setFleet] = useState<AircraftRecord[]>(INITIAL_FLEET);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | AircraftStatus>('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | number | null>(null);
  const [form, setForm] = useState<AircraftFormState>(EMPTY_FORM);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    adminApi
      .listAircraft()
      .then((rows) => {
        if (rows.length > 0) setFleet(rows);
      })
      .catch(() => {
        // Keep seeded defaults when backend is offline
      });
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2600);
  };

  const filteredFleet = useMemo(() => {
    const q = search.trim().toLowerCase();
    return fleet.filter((ac) => {
      const matchStatus = statusFilter === 'ALL' || ac.status === statusFilter;
      const matchQuery =
        !q ||
        ac.registration.toLowerCase().includes(q) ||
        ac.airline.toLowerCase().includes(q) ||
        ac.model.toLowerCase().includes(q) ||
        ac.currentFlight.toLowerCase().includes(q) ||
        ac.assignedGate.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [fleet, search, statusFilter]);

  const openAddModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (ac: AircraftRecord) => {
    setEditingId(ac.id);
    setForm({
      registration: ac.registration,
      airline: ac.airline,
      model: ac.model,
      capacity: ac.capacity,
      assignedGate: ac.assignedGate,
      currentFlight: ac.currentFlight === '—' ? '' : ac.currentFlight,
      status: ac.status,
      imageUrl: ac.imageUrl,
      destination: 'Colombo (CMB)',
      departureTime: '16:30',
    });
    setModalOpen(true);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((f) => ({ ...f, imageUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const reg = form.registration.trim().toUpperCase();
    if (!reg) return;
    const normalizedFlight = form.currentFlight.trim().toUpperCase();
    const payload = {
      registration: reg,
      airline: form.airline,
      model: form.model,
      capacity: form.capacity,
      assignedGate: form.assignedGate,
      currentFlight: normalizedFlight || '—',
      status: form.status,
      imageUrl: form.imageUrl,
      destination: form.destination.trim() || 'London Heathrow (LHR)',
      departureTime: form.departureTime.trim() || '16:30',
    };

    if (editingId !== null) {
      try {
        const saved = await adminApi.updateAircraft(editingId, payload);
        setFleet((prev) => prev.map((item) => (item.id === editingId ? saved : item)));
      } catch {
        setFleet((prev) =>
          prev.map((item) => (item.id === editingId ? { ...item, ...payload } : item))
        );
        logAuditEvent(`Updated aircraft ${reg} (${form.model}, Gate ${form.assignedGate})`, 'Fleet Registry');
      }
      showToast(
        normalizedFlight
          ? `Updated ${reg} & synced flight ${normalizedFlight} to Passenger Portal`
          : `Updated aircraft ${reg}`
      );
    } else {
      try {
        const created = await adminApi.createAircraft(payload);
        setFleet((prev) => [created, ...prev]);
      } catch {
        const newAircraft: AircraftRecord = {
          id: `ac-${Date.now()}`,
          ...payload,
        };
        setFleet((prev) => [newAircraft, ...prev]);
        logAuditEvent(`Registered new aircraft ${reg} (${form.model})`, 'Fleet Registry');
      }
      showToast(
        normalizedFlight
          ? `Added ${reg} & published flight ${normalizedFlight} to Check-In & Live Flights`
          : `Added aircraft ${reg} (${form.model}) to active fleet`
      );
    }
    setModalOpen(false);
  };

  const handleDelete = async (ac: AircraftRecord) => {
    setFleet((prev) => prev.filter((item) => item.id !== ac.id));
    try {
      await adminApi.deleteAircraft(ac.id);
    } catch {
      logAuditEvent(`Removed aircraft ${ac.registration} from registry`, 'Fleet Registry', 'WARNING');
    }
    showToast(`Removed aircraft ${ac.registration} from registry`);
  };

  const activeCount = fleet.filter((a) => a.status === 'ACTIVE' || a.status === 'BOARDING').length;
  const inFlightCount = fleet.filter((a) => a.status === 'IN FLIGHT').length;
  const maintenanceCount = fleet.filter((a) => a.status === 'MAINTENANCE').length;

  return (
    <div className="h-screen bg-[#080B11] text-slate-100 flex overflow-hidden">
      <AdminSidebar />

      <main className="flex-1 min-w-0 h-screen overflow-y-auto px-5 sm:px-8 py-6">
        <div className="max-w-[1380px] mx-auto space-y-6">
          {/* Page Header */}
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sky-500/10 border border-sky-500/30 font-mono text-[10px] font-bold tracking-wider text-[#38BDF8] uppercase">
                  FLEET REGISTRY · ZRH
                </span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
                Fleet &amp; Aircraft Management
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Register new aeroplanes, assign stands and flights, and track maintenance readiness.
              </p>
            </div>

            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#38BDF8] hover:bg-sky-300 text-[#080B11] text-xs font-bold transition-colors shadow-[0_0_20px_rgba(56,189,248,0.25)]"
            >
              <Plus className="w-4 h-4" />
              Add Aircraft
            </button>
          </div>

          {/* 4 KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <GlassCard className="p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
                  Total Registered
                </span>
                <Plane className="w-4 h-4 text-[#38BDF8]" />
              </div>
              <div className="mt-3 flex items-baseline justify-between">
                <span className="font-mono text-2xl font-bold text-white">{fleet.length}</span>
                <span className="font-mono text-[11px] text-[#38BDF8]">AIRCRAFT</span>
              </div>
            </GlassCard>

            <GlassCard className="p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
                  At Gate / Active
                </span>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="mt-3 flex items-baseline justify-between">
                <span className="font-mono text-2xl font-bold text-emerald-400">{activeCount}</span>
                <span className="font-mono text-[11px] text-slate-400">READY FOR OPS</span>
              </div>
            </GlassCard>

            <GlassCard className="p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
                  Airborne
                </span>
                <Plane className="w-4 h-4 text-indigo-400 -rotate-45" />
              </div>
              <div className="mt-3 flex items-baseline justify-between">
                <span className="font-mono text-2xl font-bold text-indigo-300">{inFlightCount}</span>
                <span className="font-mono text-[11px] text-slate-400">EN ROUTE</span>
              </div>
            </GlassCard>

            <GlassCard className="p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
                  Maintenance
                </span>
                <Wrench className="w-4 h-4 text-amber-400" />
              </div>
              <div className="mt-3 flex items-baseline justify-between">
                <span className="font-mono text-2xl font-bold text-amber-400">
                  {maintenanceCount}
                </span>
                <span className="font-mono text-[11px] text-amber-400/90">HANGAR</span>
              </div>
            </GlassCard>
          </div>

          {/* Fleet Table Card */}
          <GlassCard className="overflow-hidden">
            <div className="p-5 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
              <div className="relative flex-1 min-w-[220px] max-w-md">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search tail reg, model, airline, gate..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#070A10] border border-slate-800 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-500/50"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {(['ALL', 'ACTIVE', 'BOARDING', 'IN FLIGHT', 'MAINTENANCE'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-lg font-mono text-[10px] font-bold transition-colors border ${
                      statusFilter === st
                        ? 'bg-[#102438] border-sky-500/40 text-[#38BDF8]'
                        : 'bg-[#070A10] border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[760px]">
                <thead>
                  <tr className="border-b border-slate-800/80 bg-[#0A0F18]/70 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    <th className="py-3 pl-5 pr-3">TAIL REG</th>
                    <th className="py-3 px-3">AIRLINE &amp; MODEL</th>
                    <th className="py-3 px-3">SEATS</th>
                    <th className="py-3 px-3">GATE / STAND</th>
                    <th className="py-3 px-3">CURRENT FLIGHT</th>
                    <th className="py-3 px-3">STATUS</th>
                    <th className="py-3 pl-3 pr-5 text-right">ACTIONS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-xs">
                  {filteredFleet.map((ac) => (
                    <tr key={ac.id} className="hover:bg-[#101827]/70 transition-colors">
                      <td className="py-3.5 pl-5 pr-3">
                        <div className="flex items-center gap-3">
                          <div className="w-14 h-9 rounded-lg bg-[#070B12] border border-slate-800 overflow-hidden shrink-0 flex items-center justify-center">
                            <img
                              src={ac.imageUrl}
                              alt={ac.model}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <span className="font-mono font-bold text-[#38BDF8]">
                            {ac.registration}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-3">
                        <p className="font-semibold text-white">{ac.model}</p>
                        <p className="text-[11px] text-slate-400">{ac.airline}</p>
                      </td>
                      <td className="py-3.5 px-3 font-mono text-slate-200">{ac.capacity}</td>
                      <td className="py-3.5 px-3 font-mono font-semibold text-white">
                        {ac.assignedGate}
                      </td>
                      <td className="py-3.5 px-3 font-mono text-slate-300">{ac.currentFlight}</td>
                      <td className="py-3.5 px-3">
                        <span
                          className={`inline-block px-2 py-0.5 rounded border font-mono text-[10px] font-bold uppercase ${STATUS_STYLES[ac.status]}`}
                        >
                          {ac.status}
                        </span>
                      </td>
                      <td className="py-3.5 pl-3 pr-5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(ac)}
                            className="p-1.5 rounded-lg bg-[#0D131F] hover:bg-[#172338] border border-slate-800 text-slate-300 hover:text-[#38BDF8] transition-colors"
                            title="Edit Aircraft"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(ac)}
                            className="p-1.5 rounded-lg bg-[#0D131F] hover:bg-red-500/15 border border-slate-800 hover:border-red-500/35 text-slate-400 hover:text-red-400 transition-colors"
                            title="Remove Aircraft"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredFleet.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-xs text-slate-400">
                        No aircraft match your current filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </GlassCard>
        </div>
      </main>

      {/* Add / Edit Aircraft Modal */}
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
              className="w-full max-w-lg rounded-2xl bg-[#0D131F] border border-slate-700/80 shadow-2xl overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
                <div>
                  <h2 className="font-display font-bold text-base text-white">
                    {editingId ? 'Edit Aircraft Details' : 'Register New Aircraft'}
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Add or update aeroplane specifications and stand assignment.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSave} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
                {/* Aircraft Photo Upload & Preview */}
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">
                    Aircraft Photo
                  </label>
                  <div className="rounded-xl bg-[#070A10] border border-slate-800 p-3 space-y-3">
                    <div className="relative h-32 w-full rounded-lg bg-[#0A111D] border border-slate-800/80 overflow-hidden flex items-center justify-center">
                      {form.imageUrl ? (
                        <img
                          src={form.imageUrl}
                          alt={form.model || 'Aircraft preview'}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="flex flex-col items-center text-slate-500 gap-1">
                          <ImagePlus className="w-6 h-6" />
                          <span className="text-[11px]">No aircraft image selected</span>
                        </div>
                      )}
                      <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/65 backdrop-blur-sm border border-white/10 font-mono text-[10px] text-sky-300">
                        {form.registration || 'NEW AIRCRAFT'} · {form.model}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#102438] hover:bg-[#173350] border border-sky-500/35 text-[11px] font-semibold text-[#38BDF8] cursor-pointer transition-colors">
                        <Upload className="w-3.5 h-3.5" />
                        Upload Photo
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          className="hidden"
                        />
                      </label>

                      {PRESET_AIRCRAFT_IMAGES.map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => setForm((f) => ({ ...f, imageUrl: preset.url }))}
                          className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-medium transition-colors ${
                            form.imageUrl === preset.url
                              ? 'bg-sky-500/15 border-sky-500/40 text-sky-300'
                              : 'bg-[#0D131F] border-slate-800 text-slate-400 hover:text-white'
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>

                    <input
                      type="text"
                      value={form.imageUrl}
                      onChange={(e) => setForm((f) => ({ ...f, imageUrl: e.target.value }))}
                      placeholder="Or paste image URL (https://...)"
                      className="w-full px-3 py-1.5 rounded-lg bg-[#0D131F] border border-slate-800 text-[11px] text-slate-300 placeholder:text-slate-500 focus:outline-none focus:border-sky-500/50"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">
                      Tail Registration *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.registration}
                      onChange={(e) => setForm((f) => ({ ...f, registration: e.target.value }))}
                      placeholder="e.g. HB-JNB"
                      className="w-full px-3 py-2 rounded-xl bg-[#070A10] border border-slate-800 font-mono text-xs text-white focus:outline-none focus:border-sky-500/50"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">
                      Airline *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.airline}
                      onChange={(e) => setForm((f) => ({ ...f, airline: e.target.value }))}
                      placeholder="e.g. Swiss International"
                      className="w-full px-3 py-2 rounded-xl bg-[#070A10] border border-slate-800 text-xs text-white focus:outline-none focus:border-sky-500/50"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">
                      Aircraft Model *
                    </label>
                    <select
                      value={form.model}
                      onChange={(e) => setForm((f) => ({ ...f, model: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl bg-[#070A10] border border-slate-800 text-xs text-white focus:outline-none focus:border-sky-500/50"
                    >
                      <option value="Airbus A350-900">Airbus A350-900</option>
                      <option value="Airbus A350-900 XWB">Airbus A350-900 XWB</option>
                      <option value="Boeing 787-9 Dreamliner">Boeing 787-9 Dreamliner</option>
                      <option value="Boeing 777-300ER">Boeing 777-300ER</option>
                      <option value="Airbus A380-800">Airbus A380-800</option>
                      <option value="Airbus A321neo">Airbus A321neo</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">
                      Seat Capacity
                    </label>
                    <input
                      type="number"
                      min={50}
                      max={600}
                      value={form.capacity}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, capacity: Number(e.target.value) || 180 }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#070A10] border border-slate-800 font-mono text-xs text-white focus:outline-none focus:border-sky-500/50"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">
                      Assigned Gate
                    </label>
                    <input
                      type="text"
                      value={form.assignedGate}
                      onChange={(e) => setForm((f) => ({ ...f, assignedGate: e.target.value }))}
                      placeholder="e.g. A10"
                      className="w-full px-3 py-2 rounded-xl bg-[#070A10] border border-slate-800 font-mono text-xs text-white focus:outline-none focus:border-sky-500/50"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">
                      Flight Number {form.status !== 'MAINTENANCE' ? '*' : ''}
                    </label>
                    <input
                      type="text"
                      required={form.status !== 'MAINTENANCE'}
                      value={form.currentFlight}
                      onChange={(e) => setForm((f) => ({ ...f, currentFlight: e.target.value }))}
                      placeholder="e.g. UL 505"
                      className="w-full px-3 py-2 rounded-xl bg-[#070A10] border border-slate-800 font-mono text-xs text-white focus:outline-none focus:border-sky-500/50"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">
                      Status
                    </label>
                    <select
                      value={form.status}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, status: e.target.value as AircraftStatus }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#070A10] border border-slate-800 text-xs text-white focus:outline-none focus:border-sky-500/50"
                    >
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="BOARDING">BOARDING</option>
                      <option value="IN FLIGHT">IN FLIGHT</option>
                      <option value="MAINTENANCE">MAINTENANCE</option>
                    </select>
                  </div>
                </div>

                {form.status !== 'MAINTENANCE' && (
                  <div className="rounded-xl bg-sky-500/5 border border-sky-500/20 p-3.5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-[#38BDF8] font-bold">
                        Passenger Flight Schedule (Live DB Sync)
                      </span>
                      <span className="font-mono text-[10px] text-slate-400">
                        ZRH Departure
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-400 mb-1">
                          Destination (City + Code)
                        </label>
                        <input
                          type="text"
                          value={form.destination}
                          onChange={(e) => setForm((f) => ({ ...f, destination: e.target.value }))}
                          placeholder="e.g. Colombo (CMB)"
                          className="w-full px-3 py-2 rounded-xl bg-[#070A10] border border-slate-800 text-xs text-white focus:outline-none focus:border-sky-500/50"
                        />
                      </div>
                      <div>
                        <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-400 mb-1">
                          Departure Time (UTC)
                        </label>
                        <input
                          type="text"
                          value={form.departureTime}
                          onChange={(e) => setForm((f) => ({ ...f, departureTime: e.target.value }))}
                          placeholder="e.g. 16:30"
                          className="w-full px-3 py-2 rounded-xl bg-[#070A10] border border-slate-800 font-mono text-xs text-white focus:outline-none focus:border-sky-500/50"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div className="pt-2 flex items-center justify-end gap-2.5">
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
                    {editingId ? 'Save Changes' : 'Register Aircraft'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-[#0D131F] border border-slate-700 text-xs text-slate-100 shadow-2xl"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
