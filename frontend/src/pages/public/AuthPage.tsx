import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Eye,
  EyeOff,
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
import { useAuth } from '@/store/AuthContext';
import AuthRunwayStage from '@/components/three/AuthRunwayStage';
import axiosClient, { type ApiEnvelope } from '@/api/axiosClient';

type AuthMode = 'signin' | 'signup';

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential?: string }) => void;
          }) => void;
          renderButton: (
            element: HTMLElement,
            options: {
              theme?: 'outline' | 'filled_blue' | 'filled_black';
              size?: 'large' | 'medium' | 'small';
              width?: number;
              text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin';
              shape?: 'rectangular' | 'pill';
            }
          ) => void;
          prompt: () => void;
        };
      };
    };
  }
}

const ENV_GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

export default function AuthPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const redirectFrom = (location.state as { from?: string } | null)?.from;
  const { login, register, loginWithGoogle } = useAuth();
  const googleBtnRef = useRef<HTMLDivElement>(null);
  const [googleClientId, setGoogleClientId] = useState<string>(ENV_GOOGLE_CLIENT_ID);

  useEffect(() => {
    if (ENV_GOOGLE_CLIENT_ID) return;
    axiosClient
      .get<ApiEnvelope<{ googleClientId?: string }>>('/api/auth/config')
      .then(({ data }) => {
        if (data?.data?.googleClientId) {
          setGoogleClientId(data.data.googleClientId);
        }
      })
      .catch(() => {});
  }, []);

  const getPostLoginRoute = (targetRoute: string, role: string) => {
    if (role === 'PASSENGER') {
      if (
        redirectFrom &&
        redirectFrom !== '/auth' &&
        !redirectFrom.startsWith('/admin') &&
        !redirectFrom.startsWith('/staff')
      ) {
        return redirectFrom;
      }
      return '/';
    }
    return targetRoute || '/';
  };

  const [mode, setMode] = useState<AuthMode>('signin');
  const [fullName, setFullName] = useState<string>('Elena Vance');
  const [email, setEmail] = useState<string>('elena.vance@aerohub.aero');
  const [password, setPassword] = useState<string>('AeroHub@2026');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [rememberMe, setRememberMe] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [pnr, setPnr] = useState<string>('AX78R3');
  const [lastName, setLastName] = useState<string>('Vance');

  useEffect(() => {
    if (!googleClientId) return;

    const initGoogle = () => {
      if (!window.google?.accounts?.id) return;
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: async (response) => {
          if (!response.credential) return;
          setAuthError(null);
          setSubmitting(true);
          try {
            const profile = await loginWithGoogle(response.credential);
            navigate(getPostLoginRoute(profile.targetRoute, profile.role));
          } catch (err: unknown) {
            const apiMsg =
              typeof err === 'object' &&
              err !== null &&
              'response' in err &&
              (err as { response?: { data?: { message?: string } } }).response?.data?.message;
            setAuthError(apiMsg || 'Google sign-in failed. Please check backend & Client ID.');
          } finally {
            setSubmitting(false);
          }
        },
      });
      if (googleBtnRef.current) {
        googleBtnRef.current.innerHTML = '';
        window.google.accounts.id.renderButton(googleBtnRef.current, {
          theme: 'filled_black',
          size: 'large',
          shape: 'rectangular',
          text: 'continue_with',
          width: 420,
        });
      }
    };

    if (window.google?.accounts?.id) {
      initGoogle();
    } else {
      const timer = window.setInterval(() => {
        if (window.google?.accounts?.id) {
          window.clearInterval(timer);
          initGoogle();
        }
      }, 300);
      return () => window.clearInterval(timer);
    }
  }, [googleClientId, loginWithGoogle, navigate]);

  const handleGoogleButtonClick = () => {
    if (!googleClientId) {
      setAuthError(
        'Google Sign-In needs VITE_GOOGLE_CLIENT_ID in frontend/.env (create a free OAuth Web Client ID in Google Cloud Console).'
      );
      return;
    }
    window.google?.accounts?.id?.prompt();
  };

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setSubmitting(true);
    try {
      const profile =
        mode === 'signup'
          ? await register({ fullName, email, password })
          : await login({ email, password });
      navigate(getPostLoginRoute(profile.targetRoute, profile.role));
    } catch (err: unknown) {
      const apiMsg =
        typeof err === 'object' &&
        err !== null &&
        'response' in err &&
        (err as { response?: { data?: { message?: string } } }).response?.data?.message;
      setAuthError(apiMsg || 'Invalid email or password. Default demo password is AeroHub@2026.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickLookup = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = pnr.trim().toUpperCase() || 'AX78R3';
    navigate(`/checkin?pnr=${encodeURIComponent(cleaned)}`);
  };

  return (
    <div className="min-h-screen bg-[#080B11] text-slate-100 relative overflow-hidden flex items-center justify-center p-4 sm:p-6">
      {/* Subtle ambient sky-blue glow behind centered portal */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(56,189,248,0.08)_0%,rgba(8,11,17,0)_65%)]" />

      <div className="relative z-10 w-full max-w-[1040px] rounded-3xl overflow-hidden border border-slate-800/85 bg-[#0B101B]/95 shadow-[0_30px_90px_rgba(0,0,0,0.75)] grid grid-cols-1 lg:grid-cols-12">
        {/* Left-Center Cinematic Runway Video Panel (6 cols) */}
        <aside className="lg:col-span-6 relative overflow-hidden border-b lg:border-b-0 lg:border-r border-slate-800/80 flex flex-col justify-between p-6 sm:p-7 min-h-[380px] lg:min-h-[610px]">
          {/* Live Night Runway Video Backdrop */}
          <AuthRunwayStage />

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

          <h1 className="font-display font-bold text-2xl sm:text-3xl text-white leading-[1.12] tracking-tight mt-3">
            AeroHub Access — Unified Portal
          </h1>

          <p className="text-xs text-slate-300 leading-relaxed mt-2 max-w-md">
            Single sign-in gateway for AeroHub accounts with automatic role routing, plus instant
            booking lookup without an account.
          </p>

          <div className="mt-4 grid grid-cols-3 gap-2.5">
            <div className="rounded-xl bg-[#0A101B]/85 backdrop-blur-md border border-slate-800/90 p-2.5">
              <p className="font-mono text-[9px] tracking-widest text-slate-400 uppercase">
                RUNWAY
              </p>
              <p className="font-mono text-[11px] font-bold text-emerald-400 mt-0.5">
                RWY 16 ACTIVE
              </p>
            </div>
            <div className="rounded-xl bg-[#0A101B]/85 backdrop-blur-md border border-slate-800/90 p-2.5">
              <p className="font-mono text-[9px] tracking-widest text-slate-400 uppercase">
                VISIBILITY
              </p>
              <p className="font-mono text-[11px] font-bold text-white mt-0.5">10+ KM CLEAR</p>
            </div>
            <div className="rounded-xl bg-[#0A101B]/85 backdrop-blur-md border border-slate-800/90 p-2.5">
              <p className="font-mono text-[9px] tracking-widest text-slate-400 uppercase">
                TERMINAL
              </p>
              <p className="font-mono text-[11px] font-bold text-[#38BDF8] mt-0.5">24/7 ACCESS</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Right Unified Authentication Workspace (6 cols) */}
      <main className="lg:col-span-6 flex flex-col justify-center p-6 sm:p-8 bg-[#0B111E]">
        <div className="w-full max-w-[430px] mx-auto">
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
          <div className="mt-4">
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
          <form onSubmit={handleAuthSubmit} className="mt-4 space-y-3">
            {redirectFrom && !authError && (
              <div className="p-3 rounded-xl bg-sky-500/10 border border-sky-500/30 flex items-center gap-2 text-xs text-sky-300">
                <ShieldCheck className="w-4 h-4 text-[#38BDF8] shrink-0" />
                <span>Please sign in to access AeroHub flight, check-in, and terminal services.</span>
              </div>
            )}
            {authError && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center gap-2 text-xs text-red-300">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{authError}</span>
              </div>
            )}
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
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[#38BDF8] hover:bg-[#0EA5E9] disabled:opacity-60 text-[#080B11] text-sm font-bold transition-all shadow-[0_0_20px_rgba(56,189,248,0.25)]"
            >
              {mode === 'signup' ? (
                <>
                  <UserPlus className="w-4 h-4" />
                  {submitting ? 'Creating Account...' : 'Create Account'}
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  {submitting ? 'Signing In...' : 'Sign In'}
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="my-4 flex items-center gap-3">
            <span className="flex-1 h-px bg-slate-800" />
            <span className="font-mono text-[10px] tracking-widest text-slate-500 uppercase">
              OR CONTINUE WITH
            </span>
            <span className="flex-1 h-px bg-slate-800" />
          </div>

          {/* Social Sign-In */}
          {googleClientId ? (
            <div className="relative group w-full h-11 rounded-xl overflow-hidden bg-[#131B2C] hover:bg-[#18233A] border border-slate-700/80 hover:border-sky-500/50 transition-all shadow-[0_0_20px_rgba(56,189,248,0.06)] hover:shadow-[0_0_22px_rgba(56,189,248,0.16)]">
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center gap-2.5 px-4">
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                  />
                </svg>
                <span className="text-xs font-semibold text-white group-hover:text-[#38BDF8] transition-colors">
                  Continue with Google
                </span>
              </div>
              <div
                ref={googleBtnRef}
                className="absolute inset-0 flex items-center justify-center opacity-[0.01] scale-y-125 cursor-pointer"
              />
            </div>
          ) : (
            <button
              type="button"
              onClick={handleGoogleButtonClick}
              className="w-full py-2.5 px-4 rounded-xl bg-[#131B2C] hover:bg-[#1A243A] border border-slate-700/80 hover:border-sky-500/50 text-xs font-semibold text-white inline-flex items-center justify-center gap-2.5 transition-colors"
            >
              <span className="font-mono text-[#38BDF8] font-bold">G</span>
              Continue with Google
            </button>
          )}

          {/* Quick Trip Lookup Without Account */}
          <form
            onSubmit={handleQuickLookup}
            className="mt-4 rounded-xl bg-[#080C14] border border-slate-800/90 p-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-xs font-bold text-white">
                <Ticket className="w-3.5 h-3.5 text-[#38BDF8]" />
                Quick Trip Lookup / Check-In without account
              </span>
              <span className="font-mono text-[10px] text-slate-500 uppercase">NO LOGIN</span>
            </div>

            <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-12 gap-2 items-end">
              <div className="sm:col-span-3">
                <label className="block font-mono text-[9px] tracking-widest text-slate-400 uppercase mb-1">
                  PNR REF
                </label>
                <input
                  type="text"
                  value={pnr}
                  onChange={(e) => setPnr(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg bg-[#131B2C] border border-slate-700/70 font-mono text-xs font-bold text-white uppercase focus:outline-none focus:border-sky-500/60"
                />
              </div>

              <div className="sm:col-span-5">
                <label className="block font-mono text-[9px] tracking-widest text-slate-400 uppercase mb-1">
                  LAST NAME
                </label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Surname"
                  className="w-full h-9 px-3 rounded-lg bg-[#131B2C] border border-slate-700/70 text-xs font-medium text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-500/60"
                />
              </div>

              <button
                type="submit"
                className="sm:col-span-4 h-9 inline-flex items-center justify-center gap-1.5 px-3 rounded-lg bg-[#102438] hover:bg-[#16324E] border border-sky-500/35 text-[#38BDF8] text-xs font-semibold whitespace-nowrap transition-colors"
              >
                <Search className="w-3.5 h-3.5 shrink-0" />
                Find Flight
              </button>
            </div>
          </form>
        </div>
      </main>
      </div>
    </div>
  );
}
