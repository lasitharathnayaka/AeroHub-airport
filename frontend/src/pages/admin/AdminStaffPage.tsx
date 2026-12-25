import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Edit3,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import AdminSidebar from '@/components/layout/AdminSidebar';
import GlassCard from '@/components/ui/GlassCard';
import { useAuditLog } from '@/store/AuditLogContext';
import { adminApi } from '@/api/adminApi';

type StaffRole = 'AIRLINE_STAFF' | 'GATE_AGENT' | 'OPS_LEAD' | 'ADMIN';
type StaffStatus = 'ON DUTY' | 'OFF DUTY' | 'SUSPENDED';

interface StaffMember {
  id: string | number;
  employeeId: string;
  name: string;
  email: string;
  role: StaffRole;
  assignment: string;
  shift: 'Alpha (06–14)' | 'Bravo (14–22)' | 'Night (22–06)' | string;
  status: StaffStatus;
}

const INITIAL_STAFF: StaffMember[] = [
  {
    id: 'st-1',
    employeeId: 'ZRH-1042',
    name: 'Elena Vance',
    email: 'elena.vance@aerohub.aero',
    role: 'OPS_LEAD',
    assignment: 'Terminal B Command',
    shift: 'Alpha (06–14)',
    status: 'ON DUTY',
  },
  {
    id: 'st-2',
    employeeId: 'ZRH-1088',
    name: 'Sarah Jenkins',
    email: 'sarah.jenkins@aerohub.aero',
    role: 'GATE_AGENT',
    assignment: 'Counter 24 · Desk 24A',
    shift: 'Alpha (06–14)',
    status: 'ON DUTY',
  },
  {
    id: 'st-3',
    employeeId: 'ZRH-1104',
    name: 'Marcus Chen',
    email: 'marcus.chen@aerohub.aero',
    role: 'AIRLINE_STAFF',
    assignment: 'Fast Bag Drop · Desk 24B',
    shift: 'Alpha (06–14)',
    status: 'ON DUTY',
  },
  {
    id: 'st-4',
    employeeId: 'ZRH-0912',
    name: 'Sarah Keller',
    email: 'sarah.keller@aerohub.aero',
    role: 'ADMIN',
    assignment: 'Concourse A · Apron Control',
    shift: 'Alpha (06–14)',
    status: 'ON DUTY',
  },
  {
    id: 'st-5',
    employeeId: 'ZRH-1219',
    name: 'Lukas Meyer',
    email: 'lukas.meyer@aerohub.aero',
    role: 'GATE_AGENT',
    assignment: 'Gate B19 · Boarding',
    shift: 'Bravo (14–22)',
    status: 'OFF DUTY',
  },
  {
    id: 'st-6',
    employeeId: 'ZRH-1305',
    name: 'Priya Nair',
    email: 'priya.nair@aerohub.aero',
    role: 'AIRLINE_STAFF',
    assignment: 'Baggage Sortation T3',
    shift: 'Night (22–06)',
    status: 'OFF DUTY',
  },
];

const ROLE_BADGE: Record<StaffRole, string> = {
  ADMIN: 'bg-sky-500/15 border-sky-500/35 text-[#38BDF8]',
  OPS_LEAD: 'bg-indigo-500/15 border-indigo-500/35 text-indigo-300',
  GATE_AGENT: 'bg-emerald-500/15 border-emerald-500/35 text-emerald-400',
  AIRLINE_STAFF: 'bg-slate-700/40 border-slate-600/50 text-slate-200',
};

const STATUS_BADGE: Record<StaffStatus, string> = {
  'ON DUTY': 'bg-emerald-500/15 border-emerald-500/35 text-emerald-400',
  'OFF DUTY': 'bg-slate-800 border-slate-700 text-slate-400',
  SUSPENDED: 'bg-red-500/15 border-red-500/35 text-red-400',
};

const EMPTY_STAFF_FORM: Omit<StaffMember, 'id'> = {
  employeeId: '',
  name: '',
  email: '',
  role: 'AIRLINE_STAFF',
  assignment: 'Terminal B · Counter 14',
  shift: 'Alpha (06–14)',
  status: 'ON DUTY',
};

export default function AdminStaffPage() {
  const { logAuditEvent } = useAuditLog();
  const [staff, setStaff] = useState<StaffMember[]>(INITIAL_STAFF);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'ALL' | StaffRole>('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | number | null>(null);
  const [form, setForm] = useState<Omit<StaffMember, 'id'>>(EMPTY_STAFF_FORM);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    adminApi
      .listStaff()
      .then((rows) => {
        if (rows.length > 0) setStaff(rows as StaffMember[]);
      })
      .catch(() => {
        // Keep seeded defaults when backend is offline
      });
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2600);
  };

  const filteredStaff = useMemo(() => {
    const q = search.trim().toLowerCase();
    return staff.filter((m) => {
      const matchRole = roleFilter === 'ALL' || m.role === roleFilter;
      const matchQ =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.employeeId.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.assignment.toLowerCase().includes(q);
      return matchRole && matchQ;
    });
  }, [staff, search, roleFilter]);

  const openAddModal = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_STAFF_FORM,
      employeeId: `ZRH-${Math.floor(1400 + Math.random() * 500)}`,
    });
    setModalOpen(true);
  };

  const openEditModal = (member: StaffMember) => {
    setEditingId(member.id);
    setForm({
      employeeId: member.employeeId,
      name: member.name,
      email: member.email,
      role: member.role,
      assignment: member.assignment,
      shift: member.shift,
      status: member.status,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) return;

    if (editingId !== null) {
      try {
        const saved = await adminApi.updateStaff(editingId, form);
        setStaff((prev) => prev.map((m) => (m.id === editingId ? (saved as StaffMember) : m)));
      } catch {
        setStaff((prev) =>
          prev.map((m) => (m.id === editingId ? { ...m, ...form } : m))
        );
        logAuditEvent(`Updated staff profile for ${form.name} (${form.role})`, 'Staff RBAC');
      }
      showToast(`Updated staff profile for ${form.name}`);
    } else {
      try {
        const created = await adminApi.createStaff(form);
        setStaff((prev) => [created as StaffMember, ...prev]);
      } catch {
        setStaff((prev) => [{ id: `st-${Date.now()}`, ...form }, ...prev]);
        logAuditEvent(`Added staff member ${form.name} (${form.role})`, 'Staff RBAC');
      }
      showToast(`Added ${form.name} (${form.role}) to AeroHub staff directory`);
    }
    setModalOpen(false);
  };

  const handleToggleDuty = async (member: StaffMember) => {
    const nextStatus: StaffStatus = member.status === 'ON DUTY' ? 'OFF DUTY' : 'ON DUTY';
    setStaff((prev) =>
      prev.map((m) => (m.id === member.id ? { ...m, status: nextStatus } : m))
    );
    try {
      await adminApi.toggleStaffDuty(member.id);
    } catch {
      logAuditEvent(`Set ${member.name} duty status to ${nextStatus}`, 'Staff RBAC');
    }
    showToast(`${member.name} is now ${nextStatus}`);
  };

  const handleRemove = async (member: StaffMember) => {
    setStaff((prev) => prev.filter((m) => m.id !== member.id));
    try {
      await adminApi.deleteStaff(member.id);
    } catch {
      logAuditEvent(`Removed staff member ${member.name} (${member.employeeId})`, 'Staff RBAC', 'WARNING');
    }
    showToast(`Removed ${member.name} from staff directory`);
  };

  const onDutyCount = staff.filter((s) => s.status === 'ON DUTY').length;
  const adminCount = staff.filter((s) => s.role === 'ADMIN' || s.role === 'OPS_LEAD').length;

  return (
    <div className="h-screen bg-[#080B11] text-slate-100 flex overflow-hidden">
      <AdminSidebar />

      <main className="flex-1 min-w-0 h-screen overflow-y-auto px-5 sm:px-8 py-6">
        <div className="max-w-[1380px] mx-auto space-y-6">
          {/* Header */}
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 font-mono text-[10px] font-bold tracking-wider text-emerald-400 uppercase">
                  RBAC STAFF DIRECTORY · ZRH
                </span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
                Staff Members &amp; Access Control
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Onboard airline staff, assign gate/counter stations, manage shifts, and configure roles.
              </p>
            </div>

            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#38BDF8] hover:bg-sky-300 text-[#080B11] text-xs font-bold transition-colors shadow-[0_0_20px_rgba(56,189,248,0.25)]"
            >
              <UserPlus className="w-4 h-4" />
              Add Staff Member
            </button>
          </div>

          {/* 3 Summary KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <GlassCard className="p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
                  Total Personnel
                </span>
                <Users className="w-4 h-4 text-[#38BDF8]" />
              </div>
              <div className="mt-3 flex items-baseline justify-between">
                <span className="font-mono text-2xl font-bold text-white">{staff.length}</span>
                <span className="font-mono text-[11px] text-[#38BDF8]">VERIFIED ACCOUNTS</span>
              </div>
            </GlassCard>

            <GlassCard className="p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
                  Currently On Duty
                </span>
                <UserCheck className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="mt-3 flex items-baseline justify-between">
                <span className="font-mono text-2xl font-bold text-emerald-400">{onDutyCount}</span>
                <span className="font-mono text-[11px] text-emerald-400">ACTIVE SHIFT</span>
              </div>
            </GlassCard>

            <GlassCard className="p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
                  Ops Leads &amp; Admins
                </span>
                <ShieldCheck className="w-4 h-4 text-indigo-400" />
              </div>
              <div className="mt-3 flex items-baseline justify-between">
                <span className="font-mono text-2xl font-bold text-indigo-300">{adminCount}</span>
                <span className="font-mono text-[11px] text-slate-400">ELEVATED RBAC</span>
              </div>
            </GlassCard>
          </div>

          {/* Directory Table */}
          <GlassCard className="overflow-hidden">
            <div className="p-5 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
              <div className="relative flex-1 min-w-[220px] max-w-md">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name, ID, email, or station..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#070A10] border border-slate-800 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-500/50"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {(['ALL', 'ADMIN', 'OPS_LEAD', 'GATE_AGENT', 'AIRLINE_STAFF'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRoleFilter(r)}
                    className={`px-3 py-1.5 rounded-lg font-mono text-[10px] font-bold transition-colors border ${
                      roleFilter === r
                        ? 'bg-[#102438] border-sky-500/40 text-[#38BDF8]'
                        : 'bg-[#070A10] border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[780px]">
                <thead>
                  <tr className="border-b border-slate-800/80 bg-[#0A0F18]/70 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    <th className="py-3 pl-5 pr-3">STAFF MEMBER</th>
                    <th className="py-3 px-3">ID</th>
                    <th className="py-3 px-3">ROLE</th>
                    <th className="py-3 px-3">ASSIGNED STATION</th>
                    <th className="py-3 px-3">SHIFT</th>
                    <th className="py-3 px-3">STATUS</th>
                    <th className="py-3 pl-3 pr-5 text-right">ACTIONS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-xs">
                  {filteredStaff.map((m) => (
                    <tr key={m.id} className="hover:bg-[#101827]/70 transition-colors">
                      <td className="py-3.5 pl-5 pr-3">
                        <p className="font-semibold text-white">{m.name}</p>
                        <p className="text-[11px] text-slate-400">{m.email}</p>
                      </td>
                      <td className="py-3.5 px-3 font-mono text-slate-300">{m.employeeId}</td>
                      <td className="py-3.5 px-3">
                        <span
                          className={`inline-block px-2 py-0.5 rounded border font-mono text-[10px] font-bold ${ROLE_BADGE[m.role]}`}
                        >
                          {m.role}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-slate-200">{m.assignment}</td>
                      <td className="py-3.5 px-3 font-mono text-[11px] text-slate-400">
                        {m.shift}
                      </td>
                      <td className="py-3.5 px-3">
                        <button
                          type="button"
                          onClick={() => handleToggleDuty(m)}
                          title="Click to toggle duty status"
                          className={`inline-block px-2 py-0.5 rounded border font-mono text-[10px] font-bold uppercase transition-opacity hover:opacity-80 ${STATUS_BADGE[m.status]}`}
                        >
                          {m.status}
                        </button>
                      </td>
                      <td className="py-3.5 pl-3 pr-5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(m)}
                            className="p-1.5 rounded-lg bg-[#0D131F] hover:bg-[#172338] border border-slate-800 text-slate-300 hover:text-[#38BDF8] transition-colors"
                            title="Edit Staff Member"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemove(m)}
                            className="p-1.5 rounded-lg bg-[#0D131F] hover:bg-red-500/15 border border-slate-800 hover:border-red-500/35 text-slate-400 hover:text-red-400 transition-colors"
                            title="Remove Staff Member"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredStaff.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-xs text-slate-400">
                        No staff members match your current filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </GlassCard>
        </div>
      </main>

      {/* Add / Edit Staff Modal */}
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
                    {editingId ? 'Edit Staff Member' : 'Add New Staff Member'}
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Provision portal access, RBAC role, and shift assignment.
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

              <form onSubmit={handleSave} className="p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                      placeholder="e.g. Daniel Weber"
                      className="w-full px-3 py-2 rounded-xl bg-[#070A10] border border-slate-800 text-xs text-white focus:outline-none focus:border-sky-500/50"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">
                      Employee ID *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.employeeId}
                      onChange={(e) => setForm((f) => ({ ...f, employeeId: e.target.value }))}
                      placeholder="e.g. ZRH-1420"
                      className="w-full px-3 py-2 rounded-xl bg-[#070A10] border border-slate-800 font-mono text-xs text-white focus:outline-none focus:border-sky-500/50"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">
                    Work Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                    placeholder="name@aerohub.aero"
                    className="w-full px-3 py-2 rounded-xl bg-[#070A10] border border-slate-800 text-xs text-white focus:outline-none focus:border-sky-500/50"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">
                      Role
                    </label>
                    <select
                      value={form.role}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, role: e.target.value as StaffRole }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#070A10] border border-slate-800 text-xs text-white focus:outline-none focus:border-sky-500/50"
                    >
                      <option value="AIRLINE_STAFF">AIRLINE_STAFF</option>
                      <option value="GATE_AGENT">GATE_AGENT</option>
                      <option value="OPS_LEAD">OPS_LEAD</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">
                      Shift
                    </label>
                    <select
                      value={form.shift}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          shift: e.target.value as StaffMember['shift'],
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#070A10] border border-slate-800 text-xs text-white focus:outline-none focus:border-sky-500/50"
                    >
                      <option value="Alpha (06–14)">Alpha (06–14)</option>
                      <option value="Bravo (14–22)">Bravo (14–22)</option>
                      <option value="Night (22–06)">Night (22–06)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">
                      Assigned Station / Gate
                    </label>
                    <input
                      type="text"
                      value={form.assignment}
                      onChange={(e) => setForm((f) => ({ ...f, assignment: e.target.value }))}
                      placeholder="e.g. Gate B18 · Boarding"
                      className="w-full px-3 py-2 rounded-xl bg-[#070A10] border border-slate-800 text-xs text-white focus:outline-none focus:border-sky-500/50"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">
                      Duty Status
                    </label>
                    <select
                      value={form.status}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, status: e.target.value as StaffStatus }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#070A10] border border-slate-800 text-xs text-white focus:outline-none focus:border-sky-500/50"
                    >
                      <option value="ON DUTY">ON DUTY</option>
                      <option value="OFF DUTY">OFF DUTY</option>
                      <option value="SUSPENDED">SUSPENDED</option>
                    </select>
                  </div>
                </div>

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
                    {editingId ? 'Save Changes' : 'Add Staff Member'}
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
