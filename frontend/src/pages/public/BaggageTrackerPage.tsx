import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Check,
  Luggage,
  PackageCheck,
  PlaneLanding,
  PlaneTakeoff,
  Radio,
  ShieldCheck,
  Tag,
} from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import GlassCard from '@/components/ui/GlassCard';
import { baggageApi } from '@/api/baggageApi';
import { useAuth } from '@/store/AuthContext';
import type { BaggageTrackDto } from '@/types/baggage';

interface BaggageStageItem {
  id: string;
  label: string;
  timestamp: string;
  location: string;
  state: 'completed' | 'active' | 'pending';
  icon: 'check' | 'shield' | 'takeoff' | 'landing' | 'carousel';
}

interface BaggageRecord {
  tagId: string;
  pnr?: string;
  flightNumber?: string;
  currentStage?: number;
  statusLabel: string;
  statusTone: 'emerald' | 'sky' | 'amber';
  flightSummary: string;
  airlineAircraft: string;
  claimLocation: string;
  weightKg: string;
  allowanceNote: string;
  stages: BaggageStageItem[];
}

const BAGGAGE_RECORDS: Record<string, BaggageRecord> = {
  'BG-884920': {
    tagId: 'BG-884920',
    statusLabel: 'ON CAROUSEL 4',
    statusTone: 'emerald',
    flightSummary: 'LX 015 · JFK → ZRH',
    airlineAircraft: 'SWISS International · Airbus A330-300',
    claimLocation: 'Carousel 4',
    weightKg: '22.4 KG',
    allowanceNote: 'Within 23.0 kg allowance',
    stages: [
      {
        id: 'checked-in',
        label: 'Checked In',
        timestamp: '09:14 UTC',
        location: 'JFK Terminal 4',
        state: 'completed',
        icon: 'check',
      },
      {
        id: 'security',
        label: 'Security Cleared',
        timestamp: '09:28 UTC',
        location: 'Automated EDS',
        state: 'completed',
        icon: 'shield',
      },
      {
        id: 'loaded',
        label: 'Loaded on Aircraft',
        timestamp: '10:05 UTC',
        location: 'Forward Hold ULD',
        state: 'completed',
        icon: 'takeoff',
      },
      {
        id: 'transit',
        label: 'In Transit / Arrived',
        timestamp: '14:12 UTC',
        location: 'ZRH Gate E04',
        state: 'completed',
        icon: 'landing',
      },
      {
        id: 'carousel',
        label: 'On Baggage Carousel',
        timestamp: '14:24 UTC',
        location: 'Arrivals Hall 1',
        state: 'active',
        icon: 'carousel',
      },
    ],
  },
  'BG-512044': {
    tagId: 'BG-512044',
    statusLabel: 'IN TRANSIT · SORTING',
    statusTone: 'sky',
    flightSummary: 'SQ 469 · CMB → SIN',
    airlineAircraft: 'Singapore Airlines · Airbus A350-900',
    claimLocation: 'Belt 18 (Est.)',
    weightKg: '18.6 KG',
    allowanceNote: 'Within 23.0 kg allowance',
    stages: [
      {
        id: 'checked-in',
        label: 'Checked In',
        timestamp: '11:02 UTC',
        location: 'CMB Counter 14',
        state: 'completed',
        icon: 'check',
      },
      {
        id: 'security',
        label: 'Security Cleared',
        timestamp: '11:19 UTC',
        location: 'Automated EDS',
        state: 'completed',
        icon: 'shield',
      },
      {
        id: 'loaded',
        label: 'Loaded on Aircraft',
        timestamp: '11:54 UTC',
        location: 'Aft Hold ULD-4',
        state: 'completed',
        icon: 'takeoff',
      },
      {
        id: 'transit',
        label: 'In Transit / Arrived',
        timestamp: '15:30 UTC',
        location: 'SIN Terminal 3',
        state: 'active',
        icon: 'landing',
      },
      {
        id: 'carousel',
        label: 'On Baggage Carousel',
        timestamp: 'Pending',
        location: 'Arrivals Hall 3',
        state: 'pending',
        icon: 'carousel',
      },
    ],
  },
};

const DEFAULT_QUICK_TAGS = ['BG-884920', 'BG-512044'];

function mapDtoToRecord(dto: BaggageTrackDto): BaggageRecord {
  const icons: BaggageStageItem['icon'][] = ['check', 'shield', 'takeoff', 'landing', 'carousel'];
  return {
    tagId: dto.tagNumber,
    pnr: dto.pnr,
    flightNumber: dto.flightNumber,
    currentStage: dto.currentStage,
    statusLabel: dto.status,
    statusTone: dto.currentStage >= 4 ? 'emerald' : 'sky',
    flightSummary: `${dto.flightNumber} · ${dto.routeSummary}`,
    airlineAircraft: `${dto.passengerName} · ${dto.aircraftModel}`,
    claimLocation: dto.claimCarousel,
    weightKg: `${dto.weightKg} KG`,
    allowanceNote: 'Within 23.0 kg allowance',
    stages: dto.checkpoints.map((cp, idx) => ({
      id: `cp-${idx}`,
      label: cp.title,
      timestamp: cp.timestampLabel,
      location: cp.location,
      state: cp.state === 'done' ? 'completed' : cp.state === 'active' ? 'active' : 'pending',
      icon: icons[idx % icons.length],
    })),
  };
}

function StageIcon({ type }: { type: BaggageStageItem['icon'] }) {
  switch (type) {
    case 'check':
      return <Check className="w-4 h-4" />;
    case 'shield':
      return <ShieldCheck className="w-4 h-4" />;
    case 'takeoff':
      return <PlaneTakeoff className="w-4 h-4" />;
    case 'landing':
      return <PlaneLanding className="w-4 h-4" />;
    case 'carousel':
      return <PackageCheck className="w-4 h-4" />;
  }
}

export default function BaggageTrackerPage() {
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const queryTag = searchParams.get('tag')?.toUpperCase() || '';

  const [records, setRecords] = useState<Record<string, BaggageRecord>>(BAGGAGE_RECORDS);
  const [quickTags, setQuickTags] = useState<string[]>(DEFAULT_QUICK_TAGS);
  const [activeTag, setActiveTag] = useState<string>(
    queryTag && BAGGAGE_RECORDS[queryTag] ? queryTag : 'BG-884920'
  );
  const [inputTag, setInputTag] = useState<string>(queryTag || 'BG-884920');
  const [advancing, setAdvancing] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);

  const record = useMemo(
    () => records[activeTag] ?? Object.values(records)[0],
    [records, activeTag]
  );

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 2600);
  };

  const fetchLiveBag = async (tagOrPnr: string, notify = false) => {
    const normalized = tagOrPnr.trim().toUpperCase();
    if (!normalized) return;
    try {
      const dto = await baggageApi.track(normalized);
      const mapped = mapDtoToRecord(dto);
      setRecords((prev) => ({ ...prev, [dto.tagNumber]: mapped }));
      setQuickTags((prev) => (prev.includes(dto.tagNumber) ? prev : [dto.tagNumber, ...prev]));
      setActiveTag(dto.tagNumber);
      setInputTag(dto.tagNumber);
      if (notify) showToast(`Loaded live RFID telemetry for ${dto.tagNumber} (${dto.flightNumber})`);
    } catch {
      if (records[normalized]) {
        setActiveTag(normalized);
        if (notify) showToast(`Loaded live RFID telemetry for ${normalized}`);
      } else if (notify) {
        showToast(`No baggage found for "${normalized}" — enter a Bag Tag or Booking PNR`);
      }
    }
  };

  useEffect(() => {
    if (queryTag) {
      void fetchLiveBag(queryTag, false);
      return;
    }

    if (user?.email) {
      baggageApi
        .myBags(user.email)
        .then((dtos) => {
          if (dtos.length > 0) {
            const nextRecords: Record<string, BaggageRecord> = {};
            const tags: string[] = [];
            for (const dto of dtos) {
              nextRecords[dto.tagNumber] = mapDtoToRecord(dto);
              tags.push(dto.tagNumber);
            }
            setRecords((prev) => ({ ...prev, ...nextRecords }));
            setQuickTags(tags);
            setActiveTag(tags[0]);
            setInputTag(tags[0]);
            return;
          }
          void fetchLiveBag('BG-884920', false);
        })
        .catch(() => {
          void fetchLiveBag('BG-884920', false);
        });
    } else {
      void fetchLiveBag('BG-884920', false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.email, queryTag]);

  const handleAdvanceScan = async () => {
    if (!record || advancing) return;
    setAdvancing(true);
    try {
      const updated = await baggageApi.advanceStage(record.tagId);
      const mapped = mapDtoToRecord(updated);
      setRecords((prev) => ({ ...prev, [updated.tagNumber]: mapped }));
      showToast(`RFID checkpoint updated: ${updated.status}`);
    } catch {
      showToast('Could not advance RFID checkpoint — check backend connection');
    } finally {
      setAdvancing(false);
    }
  };

  const handleTrackSubmit = (e: FormEvent) => {
    e.preventDefault();
    void fetchLiveBag(inputTag, true);
  };

  const handleSelectTag = (tag: string) => {
    setInputTag(tag);
    void fetchLiveBag(tag, false);
  };

  return (
    <div className="min-h-screen bg-[#080B11] text-slate-100 flex flex-col">
      <Navbar variant="home" />

      <main className="max-w-[1380px] w-full mx-auto px-6 py-8 pb-16 flex-1">
        {/* Header + Tag Search */}
        <section className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#38BDF8] shadow-[0_0_8px_rgba(56,189,248,0.9)]" />
              <span className="font-mono text-[11px] font-semibold tracking-widest text-[#38BDF8] uppercase">
                RFID SMART-TAG TELEMETRY
              </span>
            </div>
            <h1 className="font-display font-bold text-3xl sm:text-[40px] leading-tight tracking-tight text-white mt-1.5">
              Live Baggage Tracker
            </h1>
          </div>

          <form onSubmit={handleTrackSubmit} className="flex items-center gap-2.5">
            <div className="relative w-full sm:w-60">
              <Tag className="w-4 h-4 text-[#38BDF8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={inputTag}
                onChange={(e) => setInputTag(e.target.value)}
                placeholder="Bag Tag or PNR (e.g. BG-884920)"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#0D131F] border border-slate-800/90 font-mono text-xs font-semibold text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-500/50 transition-colors"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#38BDF8] hover:bg-[#0EA5E9] text-[#080B11] text-xs font-semibold transition-all shadow-[0_0_18px_rgba(56,189,248,0.22)] shrink-0"
            >
              Track Bag
            </button>
          </form>
        </section>

        {/* Main 5-Stage Chain of Custody Card */}
        <GlassCard className="mt-7 p-6 sm:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left: Suitcase Visual + Tag Switcher */}
            <div className="lg:col-span-3 flex flex-col items-center">
              <div className="relative w-full max-w-[230px] aspect-square rounded-2xl overflow-hidden bg-gradient-to-b from-[#111926] to-[#080C14] border border-slate-800/80 shadow-[0_12px_36px_rgba(0,0,0,0.5)]">
                <img
                  src="/images/rfid-suitcase.jpg"
                  alt="RFID Smart-Tagged Suitcase"
                  className="w-full h-full object-cover select-none pointer-events-none"
                />
                <span className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-[#0A1525]/90 backdrop-blur-md border border-sky-500/40 font-mono text-[11px] font-bold text-[#38BDF8]">
                  {record.tagId}
                </span>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                {quickTags.map((tag) => {
                  const isActive = tag === record.tagId;
                  const flt = records[tag]?.flightNumber;
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => handleSelectTag(tag)}
                      className={`px-3 py-1 rounded-full font-mono text-[11px] font-semibold border transition-colors ${
                        isActive
                          ? 'bg-[#0E2034] border-sky-500/40 text-[#38BDF8]'
                          : 'bg-[#070A10] border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {tag}{flt ? ` · ${flt}` : ''}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right: 5-Stage Chain of Custody */}
            <div className="lg:col-span-9">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-[10px] font-semibold tracking-widest text-slate-400 uppercase">
                    CHECKPOINT TELEMETRY
                  </p>
                  <h2 className="font-display font-bold text-xl sm:text-2xl text-white mt-1 tracking-tight">
                    5-Stage Chain of Custody
                  </h2>
                </div>

                <span
                  className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border font-mono text-[11px] font-semibold tracking-wider uppercase ${
                    record.statusTone === 'emerald'
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                      : 'bg-sky-500/10 border-sky-500/30 text-[#38BDF8]'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full animate-pulse ${
                      record.statusTone === 'emerald' ? 'bg-emerald-400' : 'bg-[#38BDF8]'
                    }`}
                  />
                  {record.statusLabel}
                </span>
              </div>

              {/* 5-Stage Timeline */}
              <div className="mt-8 grid grid-cols-1 sm:grid-cols-5 gap-6 sm:gap-3">
                {record.stages.map((stage, idx) => {
                  const isCompleted = stage.state === 'completed';
                  const isActive = stage.state === 'active';
                  const isLast = idx === record.stages.length - 1;

                  return (
                    <div key={stage.id} className="relative flex sm:flex-col items-start gap-4 sm:gap-0">
                      {/* Node + Connector Line */}
                      <div className="flex items-center w-auto sm:w-full">
                        <div
                          className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-all ${
                            isCompleted
                              ? 'bg-[#38BDF8] text-[#080B11] shadow-[0_0_14px_rgba(56,189,248,0.35)]'
                              : isActive
                                ? 'bg-[#0B2239] border-2 border-[#38BDF8] text-[#38BDF8] shadow-[0_0_20px_rgba(56,189,248,0.45)]'
                                : 'bg-[#0A0F18] border border-slate-700 text-slate-500'
                          }`}
                        >
                          <StageIcon type={stage.icon} />
                        </div>

                        {!isLast && (
                          <div
                            className={`hidden sm:block flex-1 h-0.5 mx-2 rounded-full ${
                              isCompleted ? 'bg-[#38BDF8]' : 'bg-slate-800'
                            }`}
                          />
                        )}
                      </div>

                      {/* Stage Text */}
                      <div className="sm:mt-4">
                        <p
                          className={`font-display font-semibold text-xs sm:text-[13px] ${
                            isActive
                              ? 'text-[#38BDF8]'
                              : isCompleted
                                ? 'text-white'
                                : 'text-slate-500'
                          }`}
                        >
                          {stage.label}
                        </p>
                        <p
                          className={`font-mono text-[11px] font-semibold mt-1 ${
                            isActive
                              ? 'text-emerald-400'
                              : isCompleted
                                ? 'text-[#38BDF8]'
                                : 'text-slate-500'
                          }`}
                        >
                          {stage.timestamp}
                        </p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {stage.location}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </GlassCard>

        {/* Bottom Summary Strip */}
        <GlassCard className="mt-5 p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-center">
            <div>
              <p className="font-mono text-[10px] font-semibold tracking-widest text-slate-400 uppercase">
                FLIGHT SUMMARY
              </p>
              <p className="font-mono text-base font-bold text-white mt-1">
                {record.flightSummary}
              </p>
              <p className="text-xs text-slate-400 mt-1">{record.airlineAircraft}</p>
            </div>

            <div>
              <p className="font-mono text-[10px] font-semibold tracking-widest text-slate-400 uppercase">
                CLAIM LOCATION
              </p>
              <span className="mt-1.5 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#38BDF8] text-[#080B11] font-display font-bold text-sm shadow-[0_0_18px_rgba(56,189,248,0.28)]">
                <Luggage className="w-4 h-4" />
                {record.claimLocation}
              </span>
            </div>

            <div>
              <p className="font-mono text-[10px] font-semibold tracking-widest text-slate-400 uppercase">
                WEIGHT LOGGED
              </p>
              <p className="font-mono text-base font-bold text-white mt-1">
                {record.weightKg}
              </p>
              <p className="text-xs text-emerald-400 mt-1">{record.allowanceNote}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:justify-end">
              {(record.currentStage ?? 0) < 4 && (
                <button
                  type="button"
                  disabled={advancing}
                  onClick={handleAdvanceScan}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#0E2034] hover:bg-[#152E4A] border border-sky-500/35 text-[#38BDF8] text-xs font-semibold transition-colors disabled:opacity-60"
                >
                  <Radio className="w-3.5 h-3.5" />
                  {advancing ? 'Scanning...' : 'Scan Next Checkpoint'}
                </button>
              )}
              <button
                type="button"
                onClick={() =>
                  showToast(`Missing baggage inquiry opened for ${record.tagId}`)
                }
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#111827] hover:bg-[#1A2438] border border-slate-700/80 text-slate-200 text-xs font-semibold transition-colors"
              >
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                Report Missing
              </button>
            </div>
          </div>
        </GlassCard>
      </main>
      <Footer />

      {/* Toast */}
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
