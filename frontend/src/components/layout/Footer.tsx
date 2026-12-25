import { Link } from 'react-router-dom';
import { Globe, Mail, Phone, Plane, ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="w-full border-t border-slate-800/80 bg-[#06090F] text-slate-300 mt-auto">
      <div className="max-w-[1380px] mx-auto px-6 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Column 1: Brand & Live Telemetry */}
          <div className="lg:col-span-4 space-y-4">
            <Link to="/" className="inline-flex items-center gap-3 group">
              <div className="w-9 h-9 rounded-xl bg-[#101C2E] border border-sky-500/25 flex items-center justify-center shadow-[0_0_16px_rgba(56,189,248,0.12)] group-hover:border-sky-400/50 transition-colors">
                <Plane className="w-4 h-4 text-[#38BDF8] -rotate-45" />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-display font-bold text-lg tracking-tight text-white">
                  AeroHub
                </span>
                <span className="font-mono text-[11px] font-medium tracking-widest text-slate-500 uppercase">
                  ZRH INTL
                </span>
              </div>
            </Link>

            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              Next-generation international airport management and passenger portal delivering
              real-time flight telemetry, 3D terminal wayfinding, and RFID baggage visibility.
            </p>

            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 font-mono text-[10px] font-semibold tracking-wider text-emerald-400 uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              ALL SYSTEMS OPERATIONAL {'\u2022'} AODB SYNC
            </div>

            <p className="font-mono text-[11px] text-slate-500 flex items-center gap-2">
              <Globe className="w-3.5 h-3.5 text-[#38BDF8]" />
              47.4647° N, 8.5492° E {'\u2022'} ELEV 1,416 FT
            </p>
          </div>

          {/* Column 2: Passenger Portal */}
          <div className="lg:col-span-2">
            <h3 className="font-mono text-[11px] font-bold tracking-widest text-white uppercase mb-4">
              PASSENGERS
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link to="/live-flights" className="text-slate-400 hover:text-[#38BDF8] transition-colors">
                  Live Flight Board
                </Link>
              </li>
              <li>
                <Link to="/departures" className="text-slate-400 hover:text-[#38BDF8] transition-colors">
                  International Departures
                </Link>
              </li>
              <li>
                <Link to="/checkin" className="text-slate-400 hover:text-[#38BDF8] transition-colors">
                  Online Check-In
                </Link>
              </li>
              <li>
                <Link to="/boarding-pass" className="text-slate-400 hover:text-[#38BDF8] transition-colors">
                  Digital Boarding Pass
                </Link>
              </li>
              <li>
                <Link to="/trips" className="text-slate-400 hover:text-[#38BDF8] transition-colors">
                  My Trips &amp; Alerts
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Terminal & Services */}
          <div className="lg:col-span-3">
            <h3 className="font-mono text-[11px] font-bold tracking-widest text-white uppercase mb-4">
              TERMINAL &amp; SERVICES
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link to="/terminal-map" className="text-slate-400 hover:text-[#38BDF8] transition-colors">
                  3D Terminal Wayfinder
                </Link>
              </li>
              <li>
                <Link to="/baggage" className="text-slate-400 hover:text-[#38BDF8] transition-colors">
                  Live RFID Baggage Tracker
                </Link>
              </li>
              <li>
                <Link to="/flights/AH-514" className="text-slate-400 hover:text-[#38BDF8] transition-colors">
                  Live Flight Telemetry Detail
                </Link>
              </li>
              <li>
                <Link to="/auth" className="text-slate-400 hover:text-[#38BDF8] transition-colors">
                  Sign In / Quick PNR Lookup
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Operations Portals & Support */}
          <div className="lg:col-span-3">
            <h3 className="font-mono text-[11px] font-bold tracking-widest text-white uppercase mb-4">
              OPERATIONS &amp; ACCESS
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link to="/staff" className="text-slate-400 hover:text-[#38BDF8] transition-colors">
                  Airline Staff Dispatch Portal
                </Link>
              </li>
              <li>
                <Link to="/staff/manifest" className="text-slate-400 hover:text-[#38BDF8] transition-colors">
                  Passenger Manifest &amp; Counters
                </Link>
              </li>
              <li>
                <Link to="/admin" className="text-slate-400 hover:text-[#38BDF8] transition-colors">
                  Admin Gate Control Center
                </Link>
              </li>
              <li>
                <Link to="/admin/audit" className="text-slate-400 hover:text-[#38BDF8] transition-colors">
                  Security Audit &amp; System Settings
                </Link>
              </li>
            </ul>

            <div className="mt-5 pt-4 border-t border-slate-800/70 space-y-1.5 text-[11px] text-slate-400 font-mono">
              <p className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#38BDF8]" />
                +41 43 816 22 11 (24/7 Ops Desk)
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#38BDF8]" />
                dispatch@aerohub.aero
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Legal & ICAO Strip */}
        <div className="mt-10 pt-6 border-t border-slate-800/70 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
          <p className="flex items-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5 text-[#38BDF8]" />
            <span>© 2026 AeroHub International Aviation Hub. All rights reserved.</span>
          </p>

          <div className="flex flex-wrap items-center gap-4 font-mono">
            <span>ICAO: LSZH</span>
            <span className="text-slate-700">{'\u2022'}</span>
            <span>IATA: ZRH</span>
            <span className="text-slate-700">{'\u2022'}</span>
            <span className="text-slate-400">Encrypted TLS 1.3</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
