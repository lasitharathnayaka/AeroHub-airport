import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  Fingerprint,
  Lock,
  LogIn,
  Mail,
  Plane,
  Search,
  ShieldCheck,
  Ticket,
  User,
  UserPlus,
} from 'lucide-react';

type AuthMode = 'signin' | 'signup';

function resolveRouteByEmail(email: string): string {
  const normalized = email.trim().toLowerCase();
  if (normalized.startsWith('admin') || normalized.startsWith('sysadmin')) {
    return '/admin';
  }
  if (normalized.startsWith('staff') || normalized.startsWith('ops')) {
    return '/staff';
  }
  return '/trips';
}

export default function AuthPage() {
  const navigate = useNavigate();

  const [mode, setMode] = useState<AuthMode>('signin');
  const [fullName, setFullName] = useState<string>('Elena Vance');
  const [email, setEmail] = useState<string>('elena.vance@aerohub.aero');
  const [password, setPassword] = useState<string>('••••••••••••');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [rememberMe, setRememberMe] = useState<boolean>(true);

  const [pnr, setPnr] = useState<string>('AX78R3');
  const [lastName, setLastName] = useState<string>('Vance');

  const handleAuthSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (mode === 'signup') {
      navigate('/trips');
      return;
    }
    navigate(resolveRouteByEmail(email));
  };

  const handleQuickLookup = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = pnr.trim().toUpperCase() || 'AX78R3';
    navigate(`/checkin?pnr=${encodeURIComponent(cleaned)}`);
  };

  return (
    <div className="min-h-screen bg-[#080B11] text-slate-100 grid grid-cols-1 lg:grid-cols-12">
      {/* Left Atmospheric Terminal Panel (5 cols) */}
      <aside className="lg:col-span-5 relative overflow-hidden border-b lg:border-b-0 lg:border-r border-slate-800/80 flex flex-col justify-between p-7 sm:p-9 min-h-[360px] lg:min-h-screen">
        {/* Background Night Terminal Photo */}
        <div className="absolute inset-0 pointer-events-none">
          <img
            src="/images/auth-terminal-night.jpg"
            alt="AeroHub International Terminal at Night"
            className="w-full h-full object-cover object-center opacity-70 select-none"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#080B11]/90 via-[#080B11]/35 to-[#080B11]/95" />
        </div>

        {/* Top Brand + Gateway Live */}
        <div className="relative z-10 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-xl bg-[#101C2E]/90 border border-sky-500/30 flex items-center justify-center shadow-[0_0_16px_rgba(56,189,248,0.18)] group-hover:border-sky-400/60 transition-colors">
              <Plane className="w-4 h-4 text-[#38BDF8] -rotate-45" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display font-bold text-base tracking-tight text-white">
                  AeroHub
                </span>
                <span className="px-1.5 py-0.5 rounded bg-[#0C2136] border border-sky-500/30 font-mono text-[9px] font-bold text-[#38BDF8]">
                  ZRH INTL
                </span>
              </div>
              <p className="text-[11px] text-slate-400 leading-none mt-1">
                International Aviation Hub
              </p>
            </div>
          </Link>

          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 font-mono text-[10px] font-semibold text-emerald-400 uppercase backdrop-blur-md">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            GATEWAY LIVE
          </span>
        </div>

        {/* Bottom Copy + 3 Mini Status Boxes */}
        <div className="relative z-10 mt-16 lg:mt-0">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0B1829]/90 border border-sky-500/30 font-mono text-[10px] font-bold tracking-wider text-[#38BDF8] uppercase">
            <ShieldCheck className="w-3.5 h-3.5" />
            ENCRYPTED TERMINAL GATEWAY
          </span>

          <h1 className="font-display font-bold text-3xl sm:text-4xl text-white leading-[1.12] tracking-tight mt-4">
            AeroHub Access — Unified Portal
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mt-3 max-w-md">
            Single sign-in gateway for AeroHub accounts with automatic role routing, plus instant
            booking lookup without an account.
          </p>

          <div className="mt-6 grid grid-cols-3 gap-3">
            <div className="rounded-xl bg-[#0A101B]/85 backdrop-blur-md border border-slate-800/90 p-3">
              <p className="font-mono text-[9px] tracking-widest text-slate-400 uppercase">
                RUNWAY
              </p>
              <p className="font-mono text-[11px] font-bold text-emerald-400 mt-1">
                RWY 16 ACTIVE
              </p>
            </div>
            <div className="rounded-xl bg-[#0A101B]/85 backdrop-blur-md border border-slate-800/90 p-3">
              <p className="font-mono text-[9px] tracking-widest text-slate-400 uppercase">
                VISIBILITY
              </p>
              <p className="font-mono text-[11px] font-bold text-white mt-1">10+ KM CLEAR</p>
            </div>
            <div className="rounded-xl bg-[#0A101B]/85 backdrop-blur-md border border-slate-800/90 p-3">
              <p className="font-mono text-[9px] tracking-widest text-slate-400 uppercase">
                TERMINAL
              </p>
              <p className="font-mono text-[11px] font-bold text-[#38BDF8] mt-1">24/7 ACCESS</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Right Unified Authentication Workspace (7 cols) */}
      <main className="lg:col-span-7 flex flex-col items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-[480px] rounded-2xl bg-[#0D131F] border border-slate-800/90 p-6 sm:p-7 shadow-[0_24px_60px_rgba(0,0,0,0.55)]">
          {/* Sign In / Sign Up Switcher */}
          <div className="p-1 rounded-xl bg-[#070A10] border border-slate-800 grid grid-cols-2 gap-1">
            <button
              type="button"
              onClick={() => setMode('signin')}
              className={`px-3 py-2 rounded-lg text-xs font-medium transition-all text-center ${
                mode === 'signin'
                  ? 'bg-[#38BDF8] text-[#080B11] font-bold shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode('signup')}
              className={`px-3 py-2 rounded-lg text-xs font-medium transition-all text-center ${
                mode === 'signup'
                  ? 'bg-[#38BDF8] text-[#080B11] font-bold shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Create Account
            </button>
          </div>

          {/* Card Header */}
          <div className="mt-6">
            <h2 className="font-display font-bold text-xl text-white tracking-tight">
              {mode === 'signup' ? 'Create Your AeroHub Account' : 'Sign In to AeroHub'}
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              {mode === 'signup'
                ? 'Register for instant boarding passes, 3D seat selection, and live gate alerts.'
                : 'Enter your credentials — your workspace is assigned automatically based on your account role.'}
            </p>
          </div>

          {/* Sign In / Sign Up Form */}
          <form onSubmit={handleAuthSubmit} className="mt-5 space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="block font-mono text-[10px] font-semibold tracking-widest text-slate-400 uppercase mb-1.5">
                  FULL NAME
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Elena Vance"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#131B2C] border border-slate-700/70 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-500/60"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block font-mono text-[10px] font-semibold tracking-widest text-slate-400 uppercase mb-1.5">
                EMAIL ADDRESS
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@aerohub.aero"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#131B2C] border border-slate-700/70 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-500/60"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-[10px] font-semibold tracking-widest text-slate-400 uppercase mb-1.5">
                PASSWORD
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#131B2C] border border-slate-700/70 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-500/60"
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="inline-flex items-center gap-2 cursor-pointer select-none text-slate-300">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded accent-[#38BDF8]"
                />
                Remember me
              </label>

              <button
                type="button"
                onClick={() => setMode((m) => (m === 'signin' ? 'signup' : 'signin'))}
                className="text-[#38BDF8] hover:text-sky-300 font-medium transition-colors"
              >
                {mode === 'signin' ? 'Need an account? Sign Up' : 'Already have an account? Sign In'}
              </button>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[#38BDF8] hover:bg-[#0EA5E9] text-[#080B11] text-sm font-bold transition-all shadow-[0_0_20px_rgba(56,189,248,0.25)]"
            >
              {mode === 'signup' ? (
                <>
                  <UserPlus className="w-4 h-4" />
                  Create Account
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  Sign In
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="my-5 flex items-center gap-3">
            <span className="flex-1 h-px bg-slate-800" />
            <span className="font-mono text-[10px] tracking-widest text-slate-500 uppercase">
              OR CONTINUE WITH
            </span>
            <span className="flex-1 h-px bg-slate-800" />
          </div>

          {/* Social / Passkey Row */}
          <div className="grid grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => navigate('/trips')}
              className="py-2.5 px-3 rounded-xl bg-[#131B2C] hover:bg-[#1A243A] border border-slate-800 text-xs font-semibold text-white inline-flex items-center justify-center gap-2 transition-colors"
            >
              <span className="font-mono text-[#38BDF8] font-bold">G</span>
              Google
            </button>
            <button
              type="button"
              onClick={() => navigate('/trips')}
              className="py-2.5 px-3 rounded-xl bg-[#131B2C] hover:bg-[#1A243A] border border-slate-800 text-xs font-semibold text-white inline-flex items-center justify-center gap-2 transition-colors"
            >
              <span className="text-slate-200"></span>
              Apple
            </button>
            <button
              type="button"
              onClick={() => navigate('/trips')}
              className="py-2.5 px-3 rounded-xl bg-[#131B2C] hover:bg-[#1A243A] border border-slate-800 text-xs font-semibold text-white inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Fingerprint className="w-3.5 h-3.5 text-emerald-400" />
              Passkey SSO
            </button>
          </div>

          {/* Quick Trip Lookup Without Account */}
          <form
            onSubmit={handleQuickLookup}
            className="mt-5 rounded-xl bg-[#080C14] border border-slate-800/90 p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-xs font-bold text-white">
                <Ticket className="w-3.5 h-3.5 text-[#38BDF8]" />
                Quick Trip Lookup / Check-In without account
              </span>
              <span className="font-mono text-[10px] text-slate-500 uppercase">NO LOGIN</span>
            </div>

            <div className="mt-3 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
              <div className="sm:col-span-4">
                <label className="block font-mono text-[9px] tracking-widest text-slate-400 uppercase mb-1">
                  BOOKING REF (PNR)
                </label>
                <input
                  type="text"
                  value={pnr}
                  onChange={(e) => setPnr(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#131B2C] border border-slate-700/70 font-mono text-xs font-bold text-white uppercase focus:outline-none focus:border-sky-500/60"
                />
              </div>

              <div className="sm:col-span-4">
                <label className="block font-mono text-[9px] tracking-widest text-slate-400 uppercase mb-1">
                  LAST NAME
                </label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#131B2C] border border-slate-700/70 text-xs font-medium text-white focus:outline-none focus:border-sky-500/60"
                />
              </div>

              <button
                type="submit"
                className="sm:col-span-4 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#102438] hover:bg-[#16324E] border border-sky-500/35 text-[#38BDF8] text-xs font-semibold transition-colors"
              >
                <Search className="w-3.5 h-3.5" />
                Find My Flight
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
