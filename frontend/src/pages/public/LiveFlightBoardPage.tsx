import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Compass,
  Clock,
  QrCode,
  Shield,
  Armchair,
  Search,
} from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import GlassCard from '@/components/ui/GlassCard';
import StatusBadge from '@/components/ui/StatusBadge';
import CountdownTimer from '@/components/ui/CountdownTimer';
import { flightApi } from '@/api/flightApi';
import { useFlightStream } from '@/store/FlightWebSocketContext';
import type { ApiFlightDto, FlightRecord, FlightStatus, TerminalId } from '@/types/flight';

type StageTab = 'exterior' | 'avionics' | 'propulsion';
type TerminalFilter = 'All' | TerminalId;

const MOCK_FLIGHTS: FlightRecord[] = [
  {
    id: 'lh-455',
    flightNumber: 'LH 455',
    airline: 'Lufthansa',
    originCity: 'Zurich',
    originCode: 'ZRH',
    destinationCity: 'Frankfurt',
    destinationCode: 'FRA',
    aircraftShort: 'Boeing 787-9',
    aircraft: {
      model: 'Boeing 787-9',
      fullName: 'Boeing 787-9 Dreamliner',
      range: '14,010 KM',
      cruise: 'MACH 0.85',
      capacity: '290 SEATS',
      turnaround: '52 MIN',
      stageImage: '/images/boeing-787-9.jpg',
      highlights: {
        exterior: {
          title: 'COMPOSITE AIRFRAME',
          description:
            '50% carbon-fiber composite structure with raked wingtips for transoceanic efficiency.',
        },
        avionics: {
          title: 'DUAL HUD FLIGHT DECK',
          description:
            'Five-screen modular avionics suite with dual head-up displays and synthetic vision.',
        },
        propulsion: {
          title: 'GENX-1B TURBOFANS',
          description:
            'Chevron-nozzle high-bypass engines delivering 20% lower fuel burn and acoustic footprint.',
        },
      },
    },
    terminal: 'Terminal B',
    gate: 'B24',
    stand: 'Stand B24',
    departureTime: '14:35',
    countdownSeconds: 21 * 60 + 48,
    status: 'BOARDING',
    boardingNote:
      'Priority Groups 1 and 2 are now boarding at North Concourse B. Fast Track security clearance is averaging 6 minutes.',
    securityZone: 'Security B',
    securityWaitMinutes: 6,
    securityStatus: 'Optimal',
    loungeName: 'SkyClub Lounge',
    loungeCapacityPercent: 42,
    loungeWalkMinutes: 4,
  },
  {
    id: 'sq-823',
    flightNumber: 'SQ 823',
    airline: 'Singapore Airlines',
    originCity: 'Zurich',
    originCode: 'ZRH',
    destinationCity: 'Singapore',
    destinationCode: 'SIN',
    aircraftShort: 'Airbus A350-900',
    aircraft: {
      model: 'Airbus A350-900',
      fullName: 'Airbus A350-900 XWB',
      range: '15,000 KM',
      cruise: 'MACH 0.85',
      capacity: '325 SEATS',
      turnaround: '65 MIN',
      stageImage: '/images/boeing-787-9.jpg',
      highlights: {
        exterior: {
          title: 'ADAPTIVE WING MORPHING',
          description:
            'Carbon-fiber reinforced fuselage with curved sharklets optimized for ultra-long-haul cruise.',
        },
        avionics: {
          title: 'SIX-DISPLAY GLASS COCKPIT',
          description:
            'Integrated modular avionics with automatic emergency descent and runway overrun protection.',
        },
        propulsion: {
          title: 'TRENT XWB-84 ENGINES',
          description:
            'Rolls-Royce three-shaft turbofans engineered specifically for ultra-long-range efficiency.',
        },
      },
    },
    terminal: 'Terminal E',
    gate: 'E12',
    stand: 'Stand E12',
    departureTime: '15:10',
    countdownSeconds: 56 * 60 + 48,
    status: 'ON_TIME',
    boardingNote:
      'Gate E12 opens in 25 minutes via Skymetro shuttle. Passport control at Concourse E is operating smoothly.',
    securityZone: 'Security E',
    securityWaitMinutes: 8,
    securityStatus: 'Optimal',
    loungeName: 'Alpine Senator Lounge',
    loungeCapacityPercent: 54,
    loungeWalkMinutes: 3,
  },
  {
    id: 'ek-215',
    flightNumber: 'EK 215',
    airline: 'Emirates',
    originCity: 'Zurich',
    originCode: 'ZRH',
    destinationCity: 'Dubai',
    destinationCode: 'DXB',
    aircraftShort: 'Boeing 777-300ER',
    aircraft: {
      model: 'Boeing 777-300ER',
      fullName: 'Boeing 777-300ER Widebody',
      range: '13,650 KM',
      cruise: 'MACH 0.84',
      capacity: '354 SEATS',
      turnaround: '70 MIN',
      stageImage: '/images/boeing-787-9.jpg',
      highlights: {
        exterior: {
          title: 'RAKED WINGTIP AERODYNAMICS',
          description:
            'Extended-range widebody airframe with strengthened landing gear and high-lift wing geometry.',
        },
        avionics: {
          title: 'FLY-BY-WIRE FLIGHT SUITE',
          description:
            'Triple-redundant digital flight control system with electronic flight bag integration.',
        },
        propulsion: {
          title: 'GE90-115B POWERPLANTS',
          description:
            'High-thrust composite fan blade engines producing 115,000 lbf of takeoff thrust per side.',
        },
      },
    },
    terminal: 'Terminal E',
    gate: 'E08',
    stand: 'Stand E08',
    departureTime: '15:45',
    countdownSeconds: 1 * 3600 + 31 * 60 + 48,
    status: 'ON_TIME',
    boardingNote:
      'Check-in desks 40–48 are open at Terminal 2. Boarding for First & Business Class begins at 15:00.',
    securityZone: 'Security E',
    securityWaitMinutes: 7,
    securityStatus: 'Optimal',
    loungeName: 'Emirates Lounge',
    loungeCapacityPercent: 38,
    loungeWalkMinutes: 2,
  },
  {
    id: 'ba-117',
    flightNumber: 'BA 117',
    airline: 'British Airways',
    originCity: 'Zurich',
    originCode: 'ZRH',
    destinationCity: 'London',
    destinationCode: 'LHR',
    aircraftShort: 'Airbus A320neo',
    aircraft: {
      model: 'Airbus A320neo',
      fullName: 'Airbus A320neo Short-Haul',
      range: '6,300 KM',
      cruise: 'MACH 0.78',
      capacity: '180 SEATS',
      turnaround: '38 MIN',
      stageImage: '/images/boeing-787-9.jpg',
      highlights: {
        exterior: {
          title: 'SHARKLET WING DEVICES',
          description:
            '2.4-meter composite Sharklets reduce induced drag and cut short-haul emissions by 4%.',
        },
        avionics: {
          title: 'COMMONALITY FLIGHT DECK',
          description:
            'Sidestick fly-by-wire avionics with RNP-AR precision approach capability.',
        },
        propulsion: {
          title: 'CFM LEAP-1A ENGINES',
          description:
            'Next-generation geared turbofans delivering 50% noise reduction during climb and approach.',
        },
      },
    },
    terminal: 'Terminal A',
    gate: 'A04',
    stand: 'Stand A04',
    departureTime: '16:05',
    countdownSeconds: 2 * 3600 + 18 * 60 + 48,
    status: 'DELAYED',
    boardingNote:
      'Inbound aircraft delayed by Heathrow airspace flow control. Revised boarding estimated for 15:35 at Gate A04.',
    securityZone: 'Security A',
    securityWaitMinutes: 11,
    securityStatus: 'Moderate',
    loungeName: 'Aspire Lounge A',
    loungeCapacityPercent: 68,
    loungeWalkMinutes: 5,
  },
  {
    id: 'nh-887',
    flightNumber: 'NH 887',
    airline: 'ANA All Nippon',
    originCity: 'Zurich',
    originCode: 'ZRH',
    destinationCity: 'Tokyo',
    destinationCode: 'HND',
    aircraftShort: 'Boeing 787-9',
    aircraft: {
      model: 'Boeing 787-9',
      fullName: 'Boeing 787-9 Dreamliner',
      range: '14,010 KM',
      cruise: 'MACH 0.85',
      capacity: '246 SEATS',
      turnaround: '58 MIN',
      stageImage: '/images/boeing-787-9.jpg',
      highlights: {
        exterior: {
          title: 'COMPOSITE AIRFRAME',
          description:
            '50% carbon-fiber composite structure with raked wingtips for transoceanic efficiency.',
        },
        avionics: {
          title: 'DUAL HUD FLIGHT DECK',
          description:
            'Five-screen modular avionics suite with dual head-up displays and synthetic vision.',
        },
        propulsion: {
          title: 'TRENT 1000 TEN ENGINES',
          description:
            'High-bypass turbofans optimized for quiet trans-Siberian and polar routing.',
        },
      },
    },
    terminal: 'Terminal E',
    gate: 'E19',
    stand: 'Stand E19',
    departureTime: '16:40',
    countdownSeconds: 2 * 3600 + 26 * 60 + 48,
    status: 'ON_TIME',
    boardingNote:
      'Aircraft currently undergoing cabin provisioning at Stand E19. Automated biometric boarding available.',
    securityZone: 'Security E',
    securityWaitMinutes: 6,
    securityStatus: 'Optimal',
    loungeName: 'Panorama Lounge E',
    loungeCapacityPercent: 49,
    loungeWalkMinutes: 4,
  },
  {
    id: 'af-865',
    flightNumber: 'AF 865',
    airline: 'Air France',
    originCity: 'Zurich',
    originCode: 'ZRH',
    destinationCity: 'Paris',
    destinationCode: 'CDG',
    aircraftShort: 'Airbus A220-300',
    aircraft: {
      model: 'Airbus A220-300',
      fullName: 'Airbus A220-300 Regional',
      range: '6,390 KM',
      cruise: 'MACH 0.78',
      capacity: '148 SEATS',
      turnaround: '35 MIN',
      stageImage: '/images/boeing-787-9.jpg',
      highlights: {
        exterior: {
          title: 'ALUMINUM-LITHIUM FUSELAGE',
          description:
            'Lightweight advanced alloy cabin with panoramic windows and aerodynamic nose contour.',
        },
        avionics: {
          title: 'PRO LINE FUSION DECK',
          description:
            'Large-format graphical flight planning with dual inertial reference systems.',
        },
        propulsion: {
          title: 'PW1500G GEARED TURBOFANS',
          description:
            'Ultra-quiet geared fan architecture cutting CO2 per seat by 25% over previous generation.',
        },
      },
    },
    terminal: 'Terminal A',
    gate: 'A11',
    stand: 'Stand A11',
    departureTime: '17:15',
    countdownSeconds: null,
    status: 'CANCELLED',
    boardingNote:
      'Flight AF 865 has been cancelled due to crew rotation restrictions. Please visit Transfer Desk A for rebooking.',
    securityZone: 'Security A',
    securityWaitMinutes: 9,
    securityStatus: 'Optimal',
    loungeName: 'SkyClub Lounge',
    loungeCapacityPercent: 42,
    loungeWalkMinutes: 6,
  },
];

const STAGE_TABS: { id: StageTab; label: string; transform: string; hotspotPos: string }[] = [
  {
    id: 'exterior',
    label: 'Exterior 3/4',
    transform: 'scale(1.02) translate(0%, 0%)',
    hotspotPos: 'top-[43%] left-[56%]',
  },
  {
    id: 'avionics',
    label: 'Avionics',
    transform: 'scale(1.22) translate(10%, 4%)',
    hotspotPos: 'top-[54%] left-[25%]',
  },
  {
    id: 'propulsion',
    label: 'Propulsion',
    transform: 'scale(1.18) translate(-6%, -4%)',
    hotspotPos: 'top-[58%] left-[53%]',
  },
];

const TERMINAL_FILTERS: TerminalFilter[] = ['All', 'Terminal A', 'Terminal B', 'Terminal E'];

function mapApiFlightToBoardRecord(dto: ApiFlightDto): FlightRecord {
  const destMatch = dto.destination.match(/^(.+?)\s*\(([^)]+)\)$/);
  const destinationCity = destMatch ? destMatch[1].trim() : dto.destination;
  const destinationCode = destMatch
    ? destMatch[2].trim().toUpperCase()
    : dto.routeCode.split('→').pop()?.trim().toUpperCase() || 'INTL';

  const gateUpper = (dto.gateCode || 'A10').toUpperCase();
  const terminal: TerminalId =
    gateUpper.startsWith('E') || dto.terminal === 'T3'
      ? 'Terminal E'
      : gateUpper.startsWith('B') || dto.terminal === 'T2'
      ? 'Terminal B'
      : 'Terminal A';

  const statusUpper = (dto.status || 'ON TIME').toUpperCase();
  const status: FlightStatus = statusUpper.includes('BOARD')
    ? 'BOARDING'
    : statusUpper.includes('DELAY')
    ? 'DELAYED'
    : statusUpper.includes('CANCEL')
    ? 'CANCELLED'
    : 'ON_TIME';

  const model = dto.aircraftModel || 'Airbus A350-900';
  const isDreamliner = model.toLowerCase().includes('787');

  return {
    id: `db-${dto.id}`,
    flightNumber: dto.flightNumber,
    airline: dto.airline,
    originCity: 'Zurich',
    originCode: 'ZRH',
    destinationCity,
    destinationCode,
    aircraftShort: model.split(' ').slice(0, 2).join(' '),
    aircraft: {
      model: model.split(' ').slice(0, 2).join(' '),
      fullName: model,
      range: isDreamliner ? '14,010 KM' : '15,000 KM',
      cruise: 'MACH 0.85',
      capacity: isDreamliner ? '290 SEATS' : '300 SEATS',
      turnaround: '55 MIN',
      stageImage: isDreamliner ? '/images/boeing-787-9.jpg' : '/images/hero-jet-pro.png',
      highlights: {
        exterior: {
          title: 'COMPOSITE AIRFRAME',
          description:
            'Carbon-fiber aerodynamic fuselage with swept wingtips engineered for long-haul efficiency.',
        },
        avionics: {
          title: 'MODULAR GLASS COCKPIT',
          description:
            'Dual HUD flight deck with real-time AODB telemetry and automated approach guidance.',
        },
        propulsion: {
          title: 'HIGH-BYPASS TURBOFANS',
          description:
            'Next-generation quiet turbofan engines delivering lower emissions and acoustic footprint.',
        },
      },
    },
    terminal,
    gate: gateUpper,
    stand: `Stand ${gateUpper}`,
    departureTime: dto.etdTime || dto.stdTime || '16:30',
    countdownSeconds: status === 'CANCELLED' ? null : 45 * 60,
    status,
    boardingNote:
      dto.opsNote ||
      `Gate ${gateUpper} is active for ${dto.flightNumber} to ${destinationCity}. Please proceed through ${terminal} security.`,
    securityZone: terminal.replace('Terminal', 'Security'),
    securityWaitMinutes: 7,
    securityStatus: 'Optimal',
    loungeName: terminal === 'Terminal E' ? 'Alpine Senator Lounge' : 'SkyClub Lounge',
    loungeCapacityPercent: 46,
    loungeWalkMinutes: 4,
  };
}

export default function LiveFlightBoardPage() {
  const [searchParams] = useSearchParams();
  const { flights: liveApiFlights } = useFlightStream();
  const [flights, setFlights] = useState<FlightRecord[]>(MOCK_FLIGHTS);
  const [selectedFlightId, setSelectedFlightId] = useState<string>(MOCK_FLIGHTS[0].id);
  const [stageTab, setStageTab] = useState<StageTab>('exterior');
  const [terminalFilter, setTerminalFilter] = useState<TerminalFilter>('All');
  const [searchQuery, setSearchQuery] = useState<string>(searchParams.get('q') ?? '');
  const [stageTilt, setStageTilt] = useState({ rotX: 0, rotY: 0, shiftX: 0, shiftY: 0 });

  useEffect(() => {
    const departures = liveApiFlights.filter(
      (f) => !f.direction || f.direction.toUpperCase() === 'DEPARTURE'
    );
    if (departures.length > 0) {
      const mapped = departures.map(mapApiFlightToBoardRecord);
      setFlights(mapped);
      setSelectedFlightId((prev) =>
        mapped.some((f) => f.id === prev) ? prev : mapped[0].id
      );
      return;
    }

    flightApi
      .list('DEPARTURE')
      .then((rows) => {
        if (rows.length > 0) {
          const mapped = rows.map(mapApiFlightToBoardRecord);
          setFlights(mapped);
          setSelectedFlightId((prev) =>
            mapped.some((f) => f.id === prev) ? prev : mapped[0].id
          );
        }
      })
      .catch(() => {
        // Keep seeded fallback if backend is offline
      });
  }, [liveApiFlights]);

  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setStageTilt({
      rotX: ny * -5,
      rotY: nx * 7,
      shiftX: nx * -8,
      shiftY: ny * -5,
    });
  };

  const handleStageMouseLeave = () => {
    setStageTilt({ rotX: 0, rotY: 0, shiftX: 0, shiftY: 0 });
  };

  const selectedFlight = useMemo(
    () => flights.find((f) => f.id === selectedFlightId) ?? flights[0],
    [flights, selectedFlightId]
  );

  const filteredFlights = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return flights.filter((flight) => {
      const matchesTerminal =
        terminalFilter === 'All' || flight.terminal === terminalFilter;
      const matchesSearch =
        !q ||
        flight.flightNumber.toLowerCase().includes(q) ||
        flight.destinationCity.toLowerCase().includes(q) ||
        flight.destinationCode.toLowerCase().includes(q) ||
        flight.gate.toLowerCase().includes(q) ||
        flight.aircraftShort.toLowerCase().includes(q);
      return matchesTerminal && matchesSearch;
    });
  }, [flights, terminalFilter, searchQuery]);

  const activeStageMeta =
    STAGE_TABS.find((t) => t.id === stageTab) ?? STAGE_TABS[0];
  const activeHighlight = selectedFlight.aircraft.highlights[stageTab];

  return (
    <div className="min-h-screen bg-[#080B11] text-slate-100 flex flex-col">
      <Navbar variant="board" />

      <main className="max-w-[1380px] w-full mx-auto px-6 py-8 pb-16 flex-1">
        {/* Page Header + Airport Telemetry KPIs */}
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <h1 className="font-display font-bold text-3xl sm:text-[40px] leading-tight tracking-tight text-white">
              International Departures
            </h1>
            <p className="text-sm text-slate-400 mt-2 max-w-lg leading-relaxed">
              Real-time gate telemetry, security wait times, and 3D aircraft staging across
              Concourses A, B, and E.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Runways Active KPI */}
            <div className="flex items-center gap-3.5 px-4 py-3 rounded-xl bg-[#0D131F] border border-slate-800/80 min-w-[178px]">
              <div className="w-9 h-9 rounded-full bg-sky-500/10 border border-sky-500/20 flex items-center justify-center shrink-0">
                <Compass className="w-4 h-4 text-[#38BDF8]" />
              </div>
              <div>
                <p className="font-mono text-[10px] font-semibold tracking-widest text-slate-400 uppercase">
                  RUNWAYS ACTIVE
                </p>
                <p className="font-mono text-base font-bold text-white mt-0.5">
                  16 <span className="text-slate-500 font-normal">/</span> 28
                </p>
              </div>
            </div>

            {/* On-Time Rate KPI */}
            <div className="flex items-center gap-3.5 px-4 py-3 rounded-xl bg-[#0D131F] border border-slate-800/80 min-w-[164px]">
              <div className="w-9 h-9 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4 text-emerald-400" />
              </div>
              <div>
                <p className="font-mono text-[10px] font-semibold tracking-widest text-slate-400 uppercase">
                  ON-TIME RATE
                </p>
                <p className="font-mono text-base font-bold text-emerald-400 mt-0.5">
                  94.2%
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Main Split Grid: Selected Flight + 3D Aviation Stage */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-8">
          {/* Left Column (5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <GlassCard className="p-6 flex-1 flex flex-col justify-between">
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedFlight.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: 'easeOut' }}
                >
                  {/* Flight Number + Status Pill */}
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-lg font-bold tracking-tight text-[#38BDF8]">
                      {selectedFlight.flightNumber}
                    </span>
                    <StatusBadge status={selectedFlight.status} />
                  </div>

                  {/* Route Heading */}
                  <h2 className="font-display font-bold text-[22px] leading-snug text-white mt-2.5 tracking-tight">
                    {selectedFlight.originCity} ({selectedFlight.originCode}) to{' '}
                    {selectedFlight.destinationCity} ({selectedFlight.destinationCode})
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    {selectedFlight.aircraft.fullName} {'\u2022'} {selectedFlight.airline} {'\u2022'}{' '}
                    {selectedFlight.stand}
                  </p>

                  {/* Inner Telemetry Bar */}
                  <div className="mt-5 rounded-xl bg-[#080C14] border border-slate-800/80 p-4 grid grid-cols-3 gap-3">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-widest text-slate-500">
                        GATE
                      </p>
                      <p className="font-mono text-lg font-bold text-[#38BDF8] mt-1">
                        {selectedFlight.gate}
                      </p>
                    </div>
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-widest text-slate-500">
                        DEPARTURE
                      </p>
                      <p className="font-mono text-lg font-bold text-white mt-1">
                        {selectedFlight.departureTime}
                      </p>
                    </div>
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-widest text-slate-500">
                        T-MINUS
                      </p>
                      <div className="mt-1">
                        <CountdownTimer
                          initialSeconds={selectedFlight.countdownSeconds}
                          className={`text-lg font-bold ${
                            selectedFlight.status === 'BOARDING' ||
                            selectedFlight.status === 'DELAYED'
                              ? 'text-amber-400'
                              : 'text-white'
                          }`}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Boarding Info Note */}
                  <p className="mt-5 text-[13px] text-slate-400 leading-relaxed">
                    {selectedFlight.boardingNote}
                  </p>
                </motion.div>
              </AnimatePresence>

              {/* Action Buttons */}
              <div className="mt-6 pt-5 border-t border-slate-800/70 flex flex-wrap items-center gap-3">
                <Link
                  to="/boarding-pass"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#38BDF8] hover:bg-[#0EA5E9] text-[#080B11] text-xs font-semibold transition-all shadow-[0_0_18px_rgba(56,189,248,0.2)]"
                >
                  <QrCode className="w-4 h-4" />
                  View Boarding Pass
                </Link>
                <Link
                  to="/terminal-map"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#151E2E] hover:bg-[#1E293B] border border-slate-700/70 text-slate-200 text-xs font-medium transition-colors"
                >
                  Gate Route
                </Link>
              </div>
            </GlassCard>

            {/* Bottom Two Mini Cards: Security & Lounge */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <GlassCard className="p-5 flex flex-col justify-between gap-4">
                <div className="flex items-center justify-between">
                  <span className="font-display font-semibold text-sm text-white">
                    {selectedFlight.securityZone}
                  </span>
                  <Shield className="w-4 h-4 text-[#38BDF8]" />
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-mono text-xl font-bold text-white">
                    {String(selectedFlight.securityWaitMinutes).padStart(2, '0')} MIN
                  </span>
                  <span
                    className={`text-xs font-medium ${
                      selectedFlight.securityStatus === 'Optimal'
                        ? 'text-emerald-400'
                        : 'text-amber-400'
                    }`}
                  >
                    {selectedFlight.securityStatus}
                  </span>
                </div>
              </GlassCard>

              <GlassCard className="p-5 flex flex-col justify-between gap-4">
                <div className="flex items-center justify-between">
                  <span className="font-display font-semibold text-sm text-white">
                    {selectedFlight.loungeName}
                  </span>
                  <Armchair className="w-4 h-4 text-[#38BDF8]" />
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-mono text-xl font-bold text-white">
                    {selectedFlight.loungeCapacityPercent}% CAP
                  </span>
                  <span className="text-xs text-slate-400">
                    {selectedFlight.loungeWalkMinutes} min walk
                  </span>
                </div>
              </GlassCard>
            </div>
          </div>

          {/* Right Column (7 cols): 3D Aviation Stage */}
          <div className="lg:col-span-7">
            <GlassCard className="p-6 h-full flex flex-col justify-between">
              {/* Stage Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#38BDF8] shadow-[0_0_8px_rgba(56,189,248,0.9)]" />
                    <span className="font-mono text-[11px] font-semibold tracking-widest text-[#38BDF8] uppercase">
                      3D AVIATION STAGE
                    </span>
                  </div>
                  <h2 className="font-display font-bold text-2xl text-white mt-1 tracking-tight">
                    {selectedFlight.aircraft.fullName}
                  </h2>
                </div>

                {/* Segmented Stage Controls with Sliding Pill */}
                <div className="inline-flex items-center p-1 rounded-xl bg-[#080C14] border border-slate-800/80 self-start sm:self-auto">
                  {STAGE_TABS.map((tab) => {
                    const isActive = stageTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setStageTab(tab.id)}
                        className={`relative px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                          isActive ? 'text-[#080B11] font-semibold' : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="stage-tab-pill"
                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                            className="absolute inset-0 rounded-lg bg-[#38BDF8] shadow-[0_0_14px_rgba(56,189,248,0.3)]"
                          />
                        )}
                        <span className="relative z-10">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3D Studio Viewport with Interactive Mouse Tilt, Telemetry Scan & Live Strobes */}
              <div
                onMouseMove={handleStageMouseMove}
                onMouseLeave={handleStageMouseLeave}
                style={{ perspective: '1000px' }}
                className="relative my-5 rounded-xl overflow-hidden bg-gradient-to-b from-[#171E2B] via-[#111722] to-[#0B0F17] border border-slate-800/70 min-h-[290px] sm:min-h-[320px] flex items-center justify-center flex-1 cursor-crosshair"
              >
                {/* Interactive 3D Tilted Aircraft Layer */}
                <motion.div
                  animate={{
                    rotateX: stageTilt.rotX,
                    rotateY: stageTilt.rotY,
                    x: stageTilt.shiftX,
                    y: stageTilt.shiftY,
                  }}
                  transition={{ type: 'spring', stiffness: 120, damping: 20 }}
                  className="relative w-full h-full flex items-center justify-center"
                >
                  <motion.div
                    animate={{ y: [-2, 2.5, -2], scale: [1, 1.015, 1] }}
                    transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                    className="relative w-full h-full flex items-center justify-center"
                  >
                    <img
                      src={selectedFlight.aircraft.stageImage}
                      alt={selectedFlight.aircraft.fullName}
                      style={{ transform: activeStageMeta.transform }}
                      className="w-full h-full object-cover max-h-[340px] transition-transform duration-700 ease-out select-none pointer-events-none"
                    />

                    {/* Subtle Overhead Holographic Diagnostic Scan Sweep */}
                    <motion.div
                      animate={{ x: ['-120%', '220%'] }}
                      transition={{
                        duration: 4.5,
                        repeat: Infinity,
                        repeatDelay: 2.5,
                        ease: 'easeInOut',
                      }}
                      className="pointer-events-none absolute inset-y-0 w-24 bg-gradient-to-r from-transparent via-[#38BDF8]/12 to-transparent skew-x-[-18deg]"
                    />

                    {/* Live Aircraft Aviation Strobe & Anti-Collision Beacons (Exterior view) */}
                    {stageTab === 'exterior' && (
                      <>
                        {/* Left Wingtip Double-Flash White Strobe */}
                        <motion.span
                          animate={{
                            opacity: [0, 0, 1, 0, 0.9, 0, 0, 0],
                            scale: [0.6, 0.6, 1.5, 0.7, 1.3, 0.6, 0.6, 0.6],
                          }}
                          transition={{
                            duration: 2.5,
                            repeat: Infinity,
                            times: [0, 0.08, 0.12, 0.16, 0.2, 0.25, 0.6, 1],
                          }}
                          className="pointer-events-none absolute top-[57%] left-[8.5%] w-2 h-2 rounded-full bg-white shadow-[0_0_12px_4px_rgba(186,230,253,0.95)]"
                        />

                        {/* Right Wingtip Strobe */}
                        <motion.span
                          animate={{
                            opacity: [0, 0, 1, 0, 0.9, 0, 0, 0],
                            scale: [0.6, 0.6, 1.5, 0.7, 1.3, 0.6, 0.6, 0.6],
                          }}
                          transition={{
                            duration: 2.5,
                            repeat: Infinity,
                            times: [0, 0.08, 0.12, 0.16, 0.2, 0.25, 0.6, 1],
                          }}
                          className="pointer-events-none absolute top-[56%] right-[11%] w-2 h-2 rounded-full bg-white shadow-[0_0_12px_4px_rgba(186,230,253,0.95)]"
                        />

                        {/* Belly Red Anti-Collision Beacon */}
                        <motion.span
                          animate={{
                            opacity: [0.1, 0.95, 0.1, 0.1],
                            scale: [0.7, 1.4, 0.7, 0.7],
                          }}
                          transition={{
                            duration: 1.9,
                            repeat: Infinity,
                            delay: 0.6,
                            ease: 'easeInOut',
                          }}
                          className="pointer-events-none absolute top-[69%] left-[44%] w-2 h-2 rounded-full bg-red-400 shadow-[0_0_12px_4px_rgba(248,113,113,0.9)]"
                        />
                      </>
                    )}

                    {/* Subsystem Highlight Glow for Avionics / Propulsion Inspection */}
                    {stageTab === 'avionics' && (
                      <motion.span
                        animate={{ opacity: [0.35, 0.75, 0.35], scale: [0.95, 1.15, 0.95] }}
                        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                        className="pointer-events-none absolute top-[51%] left-[24%] w-16 h-10 rounded-full bg-[#38BDF8]/30 blur-md"
                      />
                    )}

                    {stageTab === 'propulsion' && (
                      <motion.span
                        animate={{ opacity: [0.35, 0.8, 0.35], scale: [0.95, 1.18, 0.95] }}
                        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                        className="pointer-events-none absolute top-[56%] left-[52%] w-16 h-16 rounded-full bg-[#38BDF8]/30 blur-md"
                      />
                    )}
                  </motion.div>
                </motion.div>

                {/* Subtle Edge Vignette */}
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      'radial-gradient(ellipse at center, transparent 48%, rgba(8,11,17,0.75) 100%)',
                  }}
                />

                {/* Interactive Telemetry Hotspot Dot */}
                <span
                  className={`pointer-events-none absolute ${activeStageMeta.hotspotPos} w-3 h-3 rounded-full bg-[#38BDF8] shadow-[0_0_16px_rgba(56,189,248,0.95)] transition-all duration-500`}
                >
                  <span className="absolute inset-0 rounded-full bg-[#38BDF8] animate-ping opacity-75" />
                </span>

                {/* Floating Glass Callout Card (Bottom Right) */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${selectedFlight.id}-${stageTab}`}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22 }}
                    className="absolute bottom-4 right-4 max-w-[290px] rounded-xl bg-[#0A0F18]/90 backdrop-blur-md border border-slate-700/70 p-4 shadow-[0_8px_32px_rgba(0,0,0,0.55)]"
                  >
                    <p className="font-mono text-[11px] font-bold tracking-wider text-[#38BDF8] uppercase">
                      {activeHighlight.title}
                    </p>
                    <p className="text-xs text-slate-300 leading-relaxed mt-1.5">
                      {activeHighlight.description}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Aircraft Telemetry Spec Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-slate-800/70">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-slate-500">
                    RANGE
                  </p>
                  <p className="font-mono text-sm font-bold text-white mt-1">
                    {selectedFlight.aircraft.range}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-slate-500">
                    CRUISE
                  </p>
                  <p className="font-mono text-sm font-bold text-white mt-1">
                    {selectedFlight.aircraft.cruise}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-slate-500">
                    CAPACITY
                  </p>
                  <p className="font-mono text-sm font-bold text-white mt-1">
                    {selectedFlight.aircraft.capacity}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-slate-500">
                    TURNAROUND
                  </p>
                  <p className="font-mono text-sm font-bold text-[#38BDF8] mt-1">
                    {selectedFlight.aircraft.turnaround}
                  </p>
                </div>
              </div>
            </GlassCard>
          </div>
        </section>

        {/* Live Flight Board Table Section */}
        <section className="mt-10">
          {/* Board Header & Controls */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <h2 className="font-display font-bold text-2xl text-white tracking-tight">
                Live Flight Board
              </h2>
              <span className="inline-flex items-center justify-center min-w-[26px] h-6 px-2 rounded-full bg-[#102336] border border-sky-500/20 font-mono text-xs font-bold text-[#38BDF8]">
                {filteredFlights.length}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Terminal Filter Pills */}
              <div className="inline-flex items-center p-1 rounded-xl bg-[#0D131F] border border-slate-800/80">
                {TERMINAL_FILTERS.map((term) => {
                  const isActive = terminalFilter === term;
                  return (
                    <button
                      key={term}
                      type="button"
                      onClick={() => setTerminalFilter(term)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        isActive
                          ? 'bg-[#162235] text-[#38BDF8] border border-sky-500/20'
                          : 'text-slate-400 hover:text-white border border-transparent'
                      }`}
                    >
                      {term}
                    </button>
                  );
                })}
              </div>

              {/* Search Input */}
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search flight, city, gate..."
                  className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#0D131F] border border-slate-800/80 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-sky-500/50 transition-colors"
                />
              </div>
            </div>
          </div>

          {/* Board Table */}
          <GlassCard className="mt-4 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[820px]">
                <thead>
                  <tr className="border-b border-slate-800/80 bg-[#0A0F18]/70 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    <th className="py-3.5 pl-6 pr-4">FLIGHT</th>
                    <th className="py-3.5 px-4">DESTINATION</th>
                    <th className="py-3.5 px-4">AIRCRAFT</th>
                    <th className="py-3.5 px-4">TERMINAL</th>
                    <th className="py-3.5 px-4">GATE</th>
                    <th className="py-3.5 px-4 text-[#38BDF8]">DEPARTURE</th>
                    <th className="py-3.5 px-4">COUNTDOWN</th>
                    <th className="py-3.5 pl-4 pr-6">STATUS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-sm">
                  {filteredFlights.map((flight) => {
                    const isSelected = flight.id === selectedFlight.id;
                    const isCancelled = flight.status === 'CANCELLED';
                    return (
                      <tr
                        key={flight.id}
                        onClick={() => setSelectedFlightId(flight.id)}
                        className={`cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-[#131D30]/85'
                            : 'hover:bg-[#111928]/70'
                        }`}
                      >
                        <td
                          className={`py-4 pl-6 pr-4 font-mono font-bold whitespace-nowrap border-l-2 ${
                            isSelected
                              ? 'border-l-[#38BDF8] text-white'
                              : 'border-l-transparent text-white'
                          }`}
                        >
                          {flight.flightNumber}
                        </td>
                        <td className="py-4 px-4 font-semibold text-white whitespace-nowrap">
                          {flight.destinationCity} ({flight.destinationCode})
                        </td>
                        <td className="py-4 px-4 text-xs text-slate-400 whitespace-nowrap">
                          {flight.aircraftShort}
                        </td>
                        <td className="py-4 px-4 text-xs text-slate-400 whitespace-nowrap">
                          {flight.terminal}
                        </td>
                        <td
                          className={`py-4 px-4 font-mono font-semibold whitespace-nowrap ${
                            isCancelled ? 'text-slate-500' : 'text-[#38BDF8]'
                          }`}
                        >
                          {flight.gate}
                        </td>
                        <td
                          className={`py-4 px-4 font-mono font-bold whitespace-nowrap ${
                            isCancelled ? 'text-slate-500' : 'text-white'
                          }`}
                        >
                          {flight.departureTime}
                        </td>
                        <td className="py-4 px-4 whitespace-nowrap">
                          <CountdownTimer
                            initialSeconds={flight.countdownSeconds}
                            className={`text-xs font-semibold ${
                              flight.status === 'BOARDING' || flight.status === 'DELAYED'
                                ? 'text-amber-400'
                                : 'text-slate-300'
                            }`}
                          />
                        </td>
                        <td className="py-4 pl-4 pr-6 whitespace-nowrap">
                          <StatusBadge status={flight.status} />
                        </td>
                      </tr>
                    );
                  })}

                  {filteredFlights.length === 0 && (
                    <tr>
                      <td
                        colSpan={8}
                        className="py-12 text-center text-sm text-slate-400"
                      >
                        No flights match your current filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </GlassCard>
        </section>
      </main>
      <Footer />
    </div>
  );
}
