import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  CalendarCheck2,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Download,
  HelpCircle,
  Lock,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
  Video,
  X,
} from 'lucide-react';
import {
  FIRM,
  GENERAL_AREA,
  LAWYERS,
  PRACTICE_AREAS,
  getAreaById,
  getLawyerById,
} from '../../shared/firm.js';
import type { Appointment, ConsultationMode, MonthlyAvailability, Slot } from '../types';
import { createAppointment, getDayAvailability, getMonthAvailability } from '../lib/api';
import {
  addMonths,
  formatDateLong,
  formatTime,
  getMonthCells,
  getTodayISO,
  monthKey,
  monthLabel,
} from '../lib/dates';
import { downloadAppointmentICS } from '../lib/ics';
import { AreaIcon } from './AreaIcon';
import { Logo } from './Brand';

const STEP_LABELS = ['Practice Area', 'Choose Counsel', 'Date & Time', 'Your Details'];

const MODES: { id: ConsultationMode; label: string; note: string; icon: typeof Video }[] = [
  { id: 'video', label: 'Video call', note: 'Secure link sent by email', icon: Video },
  { id: 'office', label: 'In our office', note: 'Kumasi office', icon: Building2 },
  { id: 'phone', label: 'Phone call', note: 'We call you at your time', icon: Phone },
];

export interface BookingInitial {
  areaId?: string;
  lawyerId?: string;
  date?: string;
  step?: number;
}

export function BookingWizard({
  initial,
  onClose,
  onBooked,
  onManage,
}: {
  initial: BookingInitial;
  onClose: () => void;
  onBooked: (appointment: Appointment) => void;
  onManage: (appointment: Appointment) => void;
}) {
  const [step, setStep] = useState(initial.step ?? 0);
  const [areaId, setAreaId] = useState(initial.areaId || '');
  const [lawyerId, setLawyerId] = useState(initial.lawyerId || 'any');
  const [date, setDate] = useState(initial.date || '');
  const [time, setTime] = useState('');
  const [mode, setMode] = useState<ConsultationMode>('video');
  const [monthView, setMonthView] = useState(() => {
    const today = getTodayISO();
    return initial.date ? new Date(Number(initial.date.slice(0, 4)), Number(initial.date.slice(5, 7)) - 1, 1) : new Date(Number(today.slice(0, 4)), Number(today.slice(5, 7)) - 1, 1);
  });
  const [monthData, setMonthData] = useState<MonthlyAvailability | null>(null);
  const [daySlots, setDaySlots] = useState<Slot[]>([]);
  const [loadingMonth, setLoadingMonth] = useState(false);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    summary: '',
    language: 'English',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [copied, setCopied] = useState(false);

  const selectedArea = getAreaById(areaId);
  const selectedLawyer = getLawyerById(lawyerId);

  const eligibleLawyers = useMemo(() => {
    if (!areaId || areaId === 'general') return LAWYERS;
    return LAWYERS.filter((l) => l.areas.includes(areaId));
  }, [areaId]);

  // Lock background scroll and support Escape to close.
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  // Fetch month availability when the calendar step is active.
  useEffect(() => {
    if (step !== 2 || !areaId) return;
    let cancelled = false;
    setLoadingMonth(true);
    getMonthAvailability({ month: monthKey(monthView), lawyerId, areaId })
      .then((data) => {
        if (cancelled) return;
        setMonthData(data);
        setDate((current) => {
          if (current) return current;
          const first = Object.keys(data.days).find((d) => data.days[d].available > 0);
          return first || '';
        });
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Could not load availability.');
      })
      .finally(() => {
        if (!cancelled) setLoadingMonth(false);
      });
    return () => {
      cancelled = true;
    };
  }, [step, monthView, lawyerId, areaId]);

  // Fetch slots for the selected day.
  useEffect(() => {
    setTime('');
    if (step !== 2 || !date || !areaId) {
      setDaySlots([]);
      return;
    }
    let cancelled = false;
    setLoadingSlots(true);
    getDayAvailability({ date, lawyerId, areaId })
      .then((data) => {
        if (!cancelled) setDaySlots(data.slots);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Could not load time slots.');
      })
      .finally(() => {
        if (!cancelled) setLoadingSlots(false);
      });
    return () => {
      cancelled = true;
    };
  }, [step, date, lawyerId, areaId]);

  const goNext = () => {
    setError('');
    if (step === 0 && !areaId) {
      setError('Please select a practice area to continue.');
      return;
    }
    if (step === 2 && (!date || !time)) {
      setError('Please choose both a date and an available time slot.');
      return;
    }
    setStep((s) => Math.min(s + 1, 3));
  };

  const goBack = () => {
    setError('');
    setStep((s) => Math.max(s - 1, 0));
  };

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (form.name.trim().length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim()) || form.phone.replace(/\D/g, '').length < 7) {
      setError('Please complete your name, a valid email address and a reachable phone number.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await createAppointment({
        areaId,
        lawyerId,
        date,
        time,
        mode,
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        summary: form.summary.trim(),
        language: form.language,
      });
      setAppointment(res.appointment);
      onBooked(res.appointment);
      setStep(4);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'We could not confirm your booking. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const copyReference = async () => {
    if (!appointment) return;
    try {
      await navigator.clipboard.writeText(appointment.reference);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard may be unavailable; reference is visible on screen.
    }
  };

  const monthCells = getMonthCells(monthView);
  const today = getTodayISO();
  const monthLimit = addMonths(new Date(), 3);
  const canGoPrev = monthKey(monthView) > monthKey(new Date());
  const canGoNext = monthKey(monthView) < monthKey(monthLimit);
  const morningSlots = daySlots.filter((s) => Number(s.time.slice(0, 2)) < 12);
  const afternoonSlots = daySlots.filter((s) => Number(s.time.slice(0, 2)) >= 12);
  const chosenSlot = daySlots.find((s) => s.time === time);
  const activeStepIndex = Math.min(step, 3);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/80 p-0 backdrop-blur-sm animate-fadeIn sm:p-5" role="dialog" aria-modal="true" aria-label="Book a consultation">
      <div className="flex h-full w-full max-w-[1060px] flex-col overflow-hidden bg-ivory-50 shadow-lift sm:max-h-[94vh] sm:rounded-sm">
        {/* Modal header */}
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-ivory-300 bg-white px-5 py-4 sm:px-8">
          <div className="flex items-center gap-4">
            <Logo compact />
            <div className="hidden h-7 w-px bg-ivory-300 sm:block" />
            <div className="hidden sm:block">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-600">
                Online Appointment
              </p>
              <p className="text-[12px] font-medium text-ink-700">Complimentary 30-minute consultation</p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close booking"
            className="flex h-9 w-9 items-center justify-center rounded-sm border border-ivory-300 text-ink-700 transition hover:border-navy-900 hover:text-navy-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Stepper */}
        {step < 4 && (
          <div className="shrink-0 border-b border-ivory-300 bg-ivory-100 px-5 py-3.5 sm:px-8">
            <div className="grid grid-cols-4 gap-2 sm:gap-4">
              {STEP_LABELS.map((label, idx) => {
                const done = idx < activeStepIndex;
                const active = idx === activeStepIndex;
                return (
                  <button
                    key={label}
                    onClick={() => {
                      if (idx <= activeStepIndex || (idx === 1 && areaId) || (idx === 2 && areaId)) {
                        setError('');
                        setStep(idx);
                      }
                    }}
                    className="group text-left"
                    disabled={idx > activeStepIndex && !(areaId && (idx === 1 || idx === 2))}
                  >
                    <div className={`h-1 w-full transition ${done ? 'bg-gold-500' : active ? 'bg-navy-900' : 'bg-ivory-300'}`} />
                    <div className="mt-2 flex items-center gap-1.5">
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[9px] font-bold ${
                          done ? 'bg-gold-500 text-navy-950' : active ? 'bg-navy-900 text-gold-300' : 'bg-ivory-300 text-ink-500'
                        }`}
                      >
                        {done ? <Check className="h-2.5 w-2.5" /> : idx + 1}
                      </span>
                      <span
                        className={`truncate text-[10px] font-semibold uppercase tracking-[0.08em] sm:text-[11px] ${
                          active ? 'text-navy-900' : done ? 'text-gold-600' : 'text-ink-400'
                        }`}
                      >
                        {label}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Body */}
        <div className="flex min-h-0 flex-1 overflow-y-auto scroll-thin">
          <div className="w-full px-5 py-7 sm:px-8 sm:py-9 lg:flex lg:gap-10">
            <div className="min-w-0 flex-1">
              {/* STEP 0 — Practice area */}
              {step === 0 && (
                <div className="animate-fadeIn">
                  <p className="eyebrow"><span className="h-px w-6 bg-gold-500" /> Step 1 of 4</p>
                  <h2 className="mt-2 text-3xl font-semibold sm:text-4xl">What can we help you with?</h2>
                  <p className="mt-2 text-[13.5px] text-ink-500">
                    Select the area that best describes your matter. We’ll show you lawyers who specialise in it.
                  </p>

                  <div className="mt-7 grid gap-3 sm:grid-cols-2">
                    {[...PRACTICE_AREAS, GENERAL_AREA].map((area) => {
                      const active = areaId === area.id;
                      return (
                        <button
                          key={area.id}
                          onClick={() => {
                            setAreaId(area.id);
                            setError('');
                            if (lawyerId !== 'any' && area.id !== 'general' && !getLawyerById(lawyerId)?.areas.includes(area.id)) {
                              setLawyerId('any');
                            }
                          }}
                          className={`group flex items-start gap-4 border p-4 text-left transition ${
                            active
                              ? 'border-gold-500 bg-white shadow-card ring-1 ring-gold-500/30'
                              : 'border-ivory-300 bg-white/70 hover:border-gold-400/70 hover:bg-white'
                          }`}
                        >
                          <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-sm transition ${active ? 'bg-gold-gradient text-navy-950' : 'bg-navy-900 text-gold-400'}`}>
                            <AreaIcon name={area.icon} className="h-5 w-5" />
                          </span>
                          <span className="flex-1">
                            <span className="flex items-center justify-between gap-2">
                              <span className="font-serif text-[20px] font-semibold leading-tight text-navy-900">{area.title}</span>
                              {active && <CheckCircle2 className="h-4 w-4 shrink-0 text-gold-600" />}
                            </span>
                            <span className="mt-1 block text-[11.5px] leading-relaxed text-ink-500">{area.short}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* STEP 1 — Counsel */}
              {step === 1 && (
                <div className="animate-fadeIn">
                  <p className="eyebrow"><span className="h-px w-6 bg-gold-500" /> Step 2 of 4</p>
                  <h2 className="mt-2 text-3xl font-semibold sm:text-4xl">Choose your lawyer</h2>
                  <p className="mt-2 text-[13.5px] text-ink-500">
                    {selectedArea?.title === 'General Consultation'
                      ? 'Select a specific lawyer, or let us pair you with the first available counsel.'
                      : `These lawyers specialise in ${selectedArea?.title || 'your selected area'}.`}
                  </p>

                  <div className="mt-7 space-y-3">
                    <button
                      onClick={() => setLawyerId('any')}
                      className={`flex w-full items-center gap-4 border p-4 text-left transition ${
                        lawyerId === 'any'
                          ? 'border-gold-500 bg-white shadow-card ring-1 ring-gold-500/30'
                          : 'border-ivory-300 bg-white/70 hover:border-gold-400/70'
                      }`}
                    >
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-sm bg-gold-gradient text-navy-950">
                        <Sparkles className="h-5 w-5" />
                      </span>
                      <span className="flex-1">
                        <span className="flex items-center gap-2">
                          <span className="font-serif text-[21px] font-semibold text-navy-900">First available specialist</span>
                          <span className="bg-gold-500/15 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-gold-700">Fastest</span>
                        </span>
                        <span className="mt-0.5 block text-[12px] text-ink-500">
                          We’ll match you with the right available lawyer for {selectedArea?.title.toLowerCase() || 'your matter'}.
                        </span>
                      </span>
                      {lawyerId === 'any' && <CheckCircle2 className="h-5 w-5 shrink-0 text-gold-600" />}
                    </button>

                    {eligibleLawyers.map((lawyer) => {
                      const active = lawyerId === lawyer.id;
                      return (
                        <button
                          key={lawyer.id}
                          onClick={() => setLawyerId(lawyer.id)}
                          className={`flex w-full items-center gap-4 border p-3.5 text-left transition ${
                            active
                              ? 'border-gold-500 bg-white shadow-card ring-1 ring-gold-500/30'
                              : 'border-ivory-300 bg-white/70 hover:border-gold-400/70'
                          }`}
                        >
                          <img
                            src={lawyer.image}
                            alt={lawyer.name}
                            className="h-16 w-14 shrink-0 rounded-sm object-cover object-top"
                          />
                          <span className="min-w-0 flex-1">
                            <span className="flex flex-wrap items-center gap-2">
                              <span className="font-serif text-[20px] font-semibold leading-tight text-navy-900">{lawyer.name}</span>
                              <span className="text-[10px] font-semibold text-gold-600">★ {lawyer.rating}</span>
                            </span>
                            <span className="mt-0.5 block text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-500">
                              {lawyer.title} · {lawyer.experience} yrs experience
                            </span>
                            <span className="mt-1.5 block truncate text-[11.5px] text-ink-500">{lawyer.bio}</span>
                          </span>
                          {active && <CheckCircle2 className="h-5 w-5 shrink-0 text-gold-600" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* STEP 2 — Date, time & format */}
              {step === 2 && (
                <div className="animate-fadeIn">
                  <p className="eyebrow"><span className="h-px w-6 bg-gold-500" /> Step 3 of 4</p>
                  <h2 className="mt-2 text-3xl font-semibold sm:text-4xl">Pick a date & time</h2>
                  <p className="mt-2 text-[13.5px] text-ink-500">
                    Times shown are real-time availability in Ghana (GMT). All initial consultations are 30 minutes.
                  </p>

                  <div className="mt-7 grid gap-7 md:grid-cols-[0.95fr_1.05fr]">
                    {/* Calendar */}
                    <div className="border border-ivory-300 bg-white p-5">
                      <div className="flex items-center justify-between">
                        <span className="font-serif text-[21px] font-semibold text-navy-900">{monthLabel(monthView)}</span>
                        <div className="flex gap-1">
                          <button
                            onClick={() => setMonthView(addMonths(monthView, -1))}
                            disabled={!canGoPrev}
                            aria-label="Previous month"
                            className="flex h-8 w-8 items-center justify-center rounded-sm border border-ivory-300 text-navy-900 transition hover:bg-ivory-100 disabled:opacity-30"
                          >
                            <ChevronLeft className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => setMonthView(addMonths(monthView, 1))}
                            disabled={!canGoNext}
                            aria-label="Next month"
                            className="flex h-8 w-8 items-center justify-center rounded-sm border border-ivory-300 text-navy-900 transition hover:bg-ivory-100 disabled:opacity-30"
                          >
                            <ChevronRight className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      <div className="mt-4 grid grid-cols-7 gap-1 text-center">
                        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
                          <div key={i} className="pb-2 text-[10px] font-semibold uppercase tracking-wider text-ink-400">{d}</div>
                        ))}
                        {monthCells.map((cell) => {
                          const info = monthData?.days[cell.iso];
                          const isAvailable = Boolean(info && info.available > 0 && cell.iso >= today);
                          const selected = date === cell.iso;
                          return (
                            <button
                              key={cell.iso}
                              type="button"
                              disabled={!isAvailable}
                              onClick={() => setDate(cell.iso)}
                              className={`relative flex h-10 flex-col items-center justify-center rounded-sm text-[13px] transition ${
                                selected
                                  ? 'bg-navy-900 font-semibold text-ivory-50'
                                  : isAvailable
                                    ? 'font-medium text-ink-900 hover:bg-ivory-100'
                                    : 'cursor-not-allowed text-ink-400/40'
                              } ${!cell.inMonth && !selected ? 'opacity-35' : ''}`}
                            >
                              {cell.day}
                              {isAvailable && !selected && (
                                <span className="absolute bottom-1 h-1 w-1 rounded-full bg-gold-500" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                      <div className="mt-3 flex items-center gap-2 border-t border-ivory-200 pt-3 text-[10.5px] text-ink-500">
                        <span className="h-1.5 w-1.5 rounded-full bg-gold-500" /> Available date · Weekdays only
                      </div>
                    </div>

                    {/* Slots + format */}
                    <div className="space-y-5">
                      <div className="border border-ivory-300 bg-white p-5">
                        <div className="flex items-center justify-between">
                          <span className="flex items-center gap-2 font-serif text-[20px] font-semibold text-navy-900">
                            <CalendarDays className="h-4 w-4 text-gold-600" />
                            {date ? formatDateLong(date) : 'Select a date'}
                          </span>
                        </div>

                        {loadingSlots ? (
                          <div className="mt-6 grid grid-cols-3 gap-2">
                            {[0, 1, 2, 3, 4, 5].map((i) => (
                              <div key={i} className="h-11 animate-pulse rounded-sm bg-ivory-200" />
                            ))}
                          </div>
                        ) : date ? (
                          <div className="mt-5 space-y-4">
                            <div>
                              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-400">Morning</p>
                              <div className="mt-2 grid grid-cols-3 gap-2">
                                {morningSlots.map((slot) => (
                                  <SlotButton key={slot.time} slot={slot} selected={time === slot.time} onSelect={setTime} />
                                ))}
                              </div>
                            </div>
                            <div>
                              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-400">Afternoon</p>
                              <div className="mt-2 grid grid-cols-3 gap-2">
                                {afternoonSlots.map((slot) => (
                                  <SlotButton key={slot.time} slot={slot} selected={time === slot.time} onSelect={setTime} />
                                ))}
                              </div>
                            </div>
                            {daySlots.every((s) => !s.available) && (
                              <p className="text-[12px] text-ink-500">No slots left on this date. Please choose another day.</p>
                            )}
                          </div>
                        ) : (
                          <p className="mt-4 text-[12px] text-ink-500">Choose an available date on the calendar to see times.</p>
                        )}
                        {loadingMonth && <p className="mt-2 text-[10px] text-gold-600">Refreshing calendar…</p>}
                      </div>

                      <div className="border border-ivory-300 bg-white p-5">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-400">Consultation format</p>
                        <div className="mt-3 grid grid-cols-3 gap-2">
                          {MODES.map((m) => {
                            const active = mode === m.id;
                            return (
                              <button
                                key={m.id}
                                onClick={() => setMode(m.id)}
                                className={`flex flex-col items-center border px-2 py-3 text-center transition ${
                                  active
                                    ? 'border-gold-500 bg-ivory-100 ring-1 ring-gold-500/30'
                                    : 'border-ivory-300 hover:border-gold-400/60'
                                }`}
                              >
                                <m.icon className={`h-4 w-4 ${active ? 'text-gold-600' : 'text-ink-500'}`} />
                                <span className="mt-1.5 text-[11px] font-semibold text-navy-900">{m.label}</span>
                                <span className="mt-0.5 text-[9.5px] leading-tight text-ink-400">{m.note}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 3 — Your details */}
              {step === 3 && (
                <form id="booking-details-form" onSubmit={handleConfirm} className="animate-fadeIn">
                  <p className="eyebrow"><span className="h-px w-6 bg-gold-500" /> Step 4 of 4</p>
                  <h2 className="mt-2 text-3xl font-semibold sm:text-4xl">Your details</h2>
                  <p className="mt-2 text-[13.5px] text-ink-500">
                    Tell us how to reach you. Everything you share is protected by legal professional privilege.
                  </p>

                  <div className="mt-7 grid gap-5 sm:grid-cols-2">
                    <div>
                      <label className="field-label" htmlFor="book-name">Full name *</label>
                      <input id="book-name" required className="field-input" placeholder="Your full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                    </div>
                    <div>
                      <label className="field-label" htmlFor="book-phone">Phone number *</label>
                      <input id="book-phone" type="tel" required className="field-input" placeholder="+233 24 000 0000" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                    </div>
                    <div>
                      <label className="field-label" htmlFor="book-email">Email address *</label>
                      <input id="book-email" type="email" required className="field-input" placeholder="you@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                    </div>
                    <div>
                      <label className="field-label" htmlFor="book-language">Preferred language</label>
                      <select id="book-language" className="field-input" value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value })}>
                        <option>English</option>
                        <option>Twi (Asante)</option>
                        <option>Ewe</option>
                        <option>French</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="field-label" htmlFor="book-summary">Briefly describe your matter <span className="font-normal normal-case tracking-normal text-ink-400">(optional)</span></label>
                      <textarea
                        id="book-summary"
                        rows={4}
                        maxLength={2000}
                        className="field-input resize-y"
                        placeholder="A short overview helps your lawyer prepare. Please avoid sharing sensitive documents at this stage."
                        value={form.summary}
                        onChange={(e) => setForm({ ...form, summary: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="mt-5 flex items-start gap-3 border border-ivory-300 bg-ivory-100 p-4 text-[11.5px] leading-relaxed text-ink-500">
                    <Lock className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />
                    <span>
                      By confirming, you agree to be contacted regarding this consultation. Your information
                      is kept strictly confidential and is never shared with third parties. No payment is required.
                    </span>
                  </div>
                </form>
              )}

              {/* STEP 4 — Confirmation */}
              {step === 4 && appointment && (
                <div className="animate-fadeIn py-2 text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gold-500/15 text-gold-600">
                    <CheckCircle2 className="h-9 w-9" strokeWidth={1.5} />
                  </div>
                  <p className="eyebrow mt-6 justify-center"><span className="h-px w-6 bg-gold-500" /> Appointment Confirmed</p>
                  <h2 className="mt-2 text-3xl font-semibold sm:text-4xl">You’re all set, {appointment.name.split(' ')[0]}.</h2>
                  <p className="mx-auto mt-3 max-w-lg text-[13.5px] leading-relaxed text-ink-500">
                    Your consultation with <strong className="text-navy-900">{appointment.lawyerName}</strong> is
                    confirmed. We’ve sent the details to <strong className="text-navy-900">{appointment.email}</strong>.
                  </p>

                  <div className="mx-auto mt-8 max-w-lg border border-gold-500/40 bg-white p-6 text-left shadow-card">
                    <div className="flex items-center justify-between border-b border-ivory-300 pb-4">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-400">Booking Reference</span>
                      <button onClick={copyReference} className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-gold-600 hover:text-navy-900">
                        {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                        {copied ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                    <div className="mt-2 font-mono text-xl font-bold tracking-wider text-navy-900">{appointment.reference}</div>
                    <dl className="mt-5 grid gap-3.5 text-[13px]">
                      <div className="flex justify-between gap-4"><dt className="text-ink-500">Date & Time</dt><dd className="text-right font-semibold text-navy-900">{formatDateLong(appointment.date)} · {formatTime(appointment.time)}</dd></div>
                      <div className="flex justify-between gap-4"><dt className="text-ink-500">Counsel</dt><dd className="text-right font-semibold text-navy-900">{appointment.lawyerName}</dd></div>
                      <div className="flex justify-between gap-4"><dt className="text-ink-500">Practice Area</dt><dd className="text-right font-semibold text-navy-900">{appointment.areaTitle}</dd></div>
                      <div className="flex justify-between gap-4"><dt className="text-ink-500">Format</dt><dd className="text-right font-semibold capitalize text-navy-900">{appointment.mode === 'office' ? 'In-office' : appointment.mode}</dd></div>
                      <div className="flex justify-between gap-4"><dt className="text-ink-500">Fee</dt><dd className="text-right font-semibold text-gold-600">Complimentary</dd></div>
                    </dl>
                  </div>

                  <div className="mx-auto mt-7 flex max-w-lg flex-col gap-3 sm:flex-row">
                    <button onClick={() => downloadAppointmentICS(appointment)} className="btn-navy flex-1">
                      <Download className="h-4 w-4" /> Add to Calendar
                    </button>
                    <button onClick={() => onManage(appointment)} className="btn-primary flex-1">
                      <CalendarCheck2 className="h-4 w-4" /> Manage Booking
                    </button>
                  </div>
                  <button onClick={onClose} className="mt-5 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-500 hover:text-navy-900">
                    Return to website
                  </button>
                </div>
              )}

              {error && (
                <div className="mt-6 flex items-center gap-2.5 border-l-2 border-red-500 bg-red-50 px-4 py-3 text-[12.5px] text-red-700">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  {error}
                </div>
              )}
            </div>

            {/* Summary sidebar */}
            {step < 4 && (
              <aside className="mt-8 hidden w-[292px] shrink-0 lg:mt-0 lg:block">
                <div className="sticky top-0 border border-ivory-300 bg-navy-950 p-6 text-ivory-50">
                  <div className="absolute left-6 top-0 h-0.5 w-14 bg-gold-gradient" />
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-300">Your Consultation</p>
                  <h3 className="mt-2 font-serif text-2xl font-semibold">Booking summary</h3>

                  <div className="mt-6 space-y-5 border-t border-ivory-50/10 pt-5 text-[12.5px]">
                    <SummaryRow icon={HelpCircle} label="Practice Area" value={selectedArea?.title || '—'} muted={!selectedArea} />
                    <SummaryRow
                      icon={User}
                      label="Lawyer"
                      value={
                        lawyerId === 'any'
                          ? chosenSlot?.lawyerName
                            ? `Matched: ${chosenSlot.lawyerName}`
                            : 'First available specialist'
                          : selectedLawyer?.name || '—'
                      }
                      muted={!lawyerId}
                    />
                    <SummaryRow icon={CalendarDays} label="Date & Time" value={date && time ? `${formatDateLong(date)} · ${formatTime(time)}` : '—'} muted={!date || !time} />
                    <SummaryRow icon={Clock} label="Format" value={MODES.find((m) => m.id === mode)?.label || '—'} />
                  </div>

                  <div className="mt-6 border-t border-ivory-50/10 pt-5">
                    <div className="flex items-baseline justify-between">
                      <span className="text-[11px] uppercase tracking-[0.14em] text-ivory-200/65">Initial consultation</span>
                      <span className="font-serif text-2xl font-semibold text-gold-300">Free</span>
                    </div>
                    <p className="mt-1 text-[11px] text-ivory-200/55">30 minutes · No obligation</p>
                  </div>

                  <div className="mt-6 flex items-start gap-2.5 border-t border-ivory-50/10 pt-5 text-[11px] leading-relaxed text-ivory-200/65">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-gold-400" />
                    <span>Confidential & secure. Need help? Call {FIRM.phone}.</span>
                  </div>
                </div>
              </aside>
            )}
          </div>
        </div>

        {/* Footer actions */}
        {step < 4 && (
          <div className="flex shrink-0 items-center justify-between gap-3 border-t border-ivory-300 bg-white px-5 py-4 sm:px-8">
            <button
              onClick={step === 0 ? onClose : goBack}
              className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-500 transition hover:text-navy-900"
            >
              <ArrowLeft className="h-4 w-4" />
              {step === 0 ? 'Cancel' : 'Back'}
            </button>

            {step < 3 ? (
              <button onClick={goNext} className="btn-primary px-6 py-3">
                Continue
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="submit"
                form="booking-details-form"
                disabled={submitting}
                className="btn-primary px-7 py-3"
              >
                {submitting ? 'Confirming...' : 'Confirm Appointment'}
                {!submitting && <CheckCircle2 className="h-4 w-4" />}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function SlotButton({ slot, selected, onSelect }: { slot: Slot; selected: boolean; onSelect: (time: string) => void }) {
  return (
    <button
      type="button"
      disabled={!slot.available}
      onClick={() => onSelect(slot.time)}
      title={slot.available && slot.lawyerName ? `With ${slot.lawyerName}` : 'Unavailable'}
      className={`relative flex h-11 flex-col items-center justify-center rounded-sm border text-[12px] font-medium transition ${
        selected
          ? 'border-navy-900 bg-navy-900 text-ivory-50'
          : slot.available
            ? 'border-ivory-300 bg-ivory-50 text-navy-900 hover:border-gold-500 hover:bg-ivory-100'
            : 'cursor-not-allowed border-ivory-200 bg-ivory-100/60 text-ink-400/40 line-through'
      }`}
    >
      {formatTime(slot.time)}
      {slot.available && slot.lawyerName && (
        <span className={`absolute -bottom-0.5 text-[8px] leading-none ${selected ? 'text-gold-300' : 'text-gold-600'}`}>
          {slot.lawyerName.split(' ')[0]}
        </span>
      )}
    </button>
  );
}

function SummaryRow({
  icon: Icon,
  label,
  value,
  muted = false,
}: {
  icon: typeof User;
  label: string;
  value: string;
  muted?: boolean;
}) {
  return (
    <div className="flex gap-3">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
      <div className="min-w-0">
        <div className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-ivory-200/50">{label}</div>
        <div className={`mt-0.5 leading-snug ${muted ? 'text-ivory-200/40' : 'font-medium text-ivory-50'}`}>{value}</div>
      </div>
    </div>
  );
}
