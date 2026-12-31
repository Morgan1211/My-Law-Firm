import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CalendarCheck2,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Loader2,
  Search,
  Video,
  Building2,
  Phone,
  X,
  XCircle,
} from 'lucide-react';
import { FIRM } from '../../shared/firm.js';
import type { Appointment, ConsultationMode, MonthlyAvailability, Slot } from '../types';
import { getAppointment, getDayAvailability, getMonthAvailability, patchAppointment } from '../lib/api';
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
import { Logo } from './Brand';

interface RecentBooking {
  reference: string;
  email: string;
  name: string;
  date: string;
}

const RECENT_KEY = 'mlf_recent_bookings';

export function readRecentBookings(): RecentBooking[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    return raw ? (JSON.parse(raw) as RecentBooking[]) : [];
  } catch {
    return [];
  }
}

export function saveRecentBooking(appointment: Appointment) {
  const list = readRecentBookings().filter((b) => b.reference !== appointment.reference);
  list.unshift({
    reference: appointment.reference,
    email: appointment.email,
    name: appointment.name,
    date: appointment.date,
  });
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 5)));
  } catch {
    // Storage may be disabled; lookup still works manually.
  }
}

export function AppointmentManager({
  initial,
  onClose,
  onBookNew,
}: {
  initial?: Appointment | null;
  onClose: () => void;
  onBookNew: () => void;
}) {
  const [reference, setReference] = useState(initial?.reference || '');
  const [email, setEmail] = useState(initial?.email || '');
  const [appointment, setAppointment] = useState<Appointment | null>(initial || null);
  const [view, setView] = useState<'lookup' | 'detail' | 'reschedule' | 'cancel'>(initial ? 'detail' : 'lookup');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [recent] = useState<RecentBooking[]>(() => readRecentBookings());

  // Reschedule state
  const [monthView, setMonthView] = useState(() => new Date());
  const [monthData, setMonthData] = useState<MonthlyAvailability | null>(null);
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('');
  const [newMode, setNewMode] = useState<ConsultationMode>('video');
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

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

  useEffect(() => {
    if (view !== 'reschedule' || !appointment) return;
    let cancelled = false;
    getMonthAvailability({
      month: monthKey(monthView),
      lawyerId: appointment.lawyerId,
      areaId: appointment.areaId,
    }).then((data) => {
      if (!cancelled) setMonthData(data);
    }).catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [view, monthView, appointment]);

  useEffect(() => {
    setNewTime('');
    if (view !== 'reschedule' || !newDate || !appointment) {
      setSlots([]);
      return;
    }
    let cancelled = false;
    setLoadingSlots(true);
    getDayAvailability({
      date: newDate,
      lawyerId: appointment.lawyerId,
      areaId: appointment.areaId,
    }).then((data) => {
      if (!cancelled) setSlots(data.slots);
    }).catch(() => {}).finally(() => {
      if (!cancelled) setLoadingSlots(false);
    });
    return () => {
      cancelled = true;
    };
  }, [view, newDate, appointment]);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await getAppointment(reference.trim(), email.trim());
      setAppointment(res.appointment);
      setView('detail');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not find your booking.');
    } finally {
      setLoading(false);
    }
  };

  const startReschedule = () => {
    if (!appointment) return;
    setNewDate('');
    setNewTime('');
    setNewMode(appointment.mode);
    setMonthView(new Date(Number(appointment.date.slice(0, 4)), Number(appointment.date.slice(5, 7)) - 1, 1));
    setNotice('');
    setError('');
    setView('reschedule');
  };

  const submitReschedule = async () => {
    if (!appointment || !newDate || !newTime) {
      setError('Please choose a new date and time.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await patchAppointment(appointment.reference, {
        email: appointment.email,
        action: 'reschedule',
        date: newDate,
        time: newTime,
        mode: newMode,
      });
      setAppointment(res.appointment);
      setView('detail');
      setNotice('Your appointment has been rescheduled successfully.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not reschedule your appointment.');
    } finally {
      setLoading(false);
    }
  };

  const submitCancel = async () => {
    if (!appointment) return;
    setError('');
    setLoading(true);
    try {
      const res = await patchAppointment(appointment.reference, {
        email: appointment.email,
        action: 'cancel',
      });
      setAppointment(res.appointment);
      setView('detail');
      setNotice('Your appointment has been cancelled.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not cancel your appointment.');
    } finally {
      setLoading(false);
    }
  };

  const today = getTodayISO();
  const monthCells = getMonthCells(monthView);
  const monthLimit = addMonths(new Date(), 3);
  const canGoPrev = monthKey(monthView) > monthKey(new Date());
  const canGoNext = monthKey(monthView) < monthKey(monthLimit);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/80 p-0 backdrop-blur-sm animate-fadeIn sm:p-5" role="dialog" aria-modal="true" aria-label="Manage your booking">
      <div className="flex max-h-full w-full max-w-[680px] flex-col overflow-hidden bg-ivory-50 shadow-lift sm:max-h-[92vh] sm:rounded-sm">
        <div className="flex shrink-0 items-center justify-between border-b border-ivory-300 bg-white px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <CalendarCheck2 className="h-5 w-5 text-gold-600" />
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-600">Client Portal</p>
              <h2 className="font-serif text-[23px] font-semibold leading-tight text-navy-900">Manage your appointment</h2>
            </div>
          </div>
          <button onClick={onClose} aria-label="Close" className="flex h-9 w-9 items-center justify-center rounded-sm border border-ivory-300 text-ink-700 transition hover:border-navy-900 hover:text-navy-900">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto scroll-thin px-5 py-7 sm:px-8">
          {notice && (
            <div className="mb-5 flex items-center gap-2.5 border-l-2 border-gold-500 bg-ivory-100 px-4 py-3 text-[12.5px] text-navy-900">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-gold-600" /> {notice}
            </div>
          )}
          {error && (
            <div className="mb-5 flex items-center gap-2.5 border-l-2 border-red-500 bg-red-50 px-4 py-3 text-[12.5px] text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0" /> {error}
            </div>
          )}

          {/* LOOKUP */}
          {view === 'lookup' && (
            <div>
              <p className="text-[13.5px] leading-relaxed text-ink-500">
                Enter your booking reference and the email address used when you booked to view, reschedule or cancel your consultation.
              </p>

              <form onSubmit={handleLookup} className="mt-7 space-y-5">
                <div>
                  <label className="field-label" htmlFor="manage-ref">Booking reference</label>
                  <input
                    id="manage-ref"
                    required
                    className="field-input font-mono uppercase tracking-wider"
                    placeholder="MLF-261231-XXXX"
                    value={reference}
                    onChange={(e) => setReference(e.target.value.toUpperCase())}
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="manage-email">Email address</label>
                  <input
                    id="manage-email"
                    type="email"
                    required
                    className="field-input"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full">
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                  Find My Appointment
                </button>
              </form>

              {recent.length > 0 && (
                <div className="mt-8 border-t border-ivory-300 pt-6">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-400">Recent bookings on this device</p>
                  <div className="mt-3 space-y-2">
                    {recent.map((item) => (
                      <button
                        key={item.reference}
                        onClick={() => {
                          setReference(item.reference);
                          setEmail(item.email);
                        }}
                        className="flex w-full items-center justify-between gap-3 border border-ivory-300 bg-white px-4 py-3 text-left transition hover:border-gold-400"
                      >
                        <div>
                          <div className="font-mono text-[12px] font-semibold text-navy-900">{item.reference}</div>
                          <div className="text-[11px] text-ink-500">{item.name} · {formatDateLong(item.date)}</div>
                        </div>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-gold-600">Use</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* DETAIL */}
          {view === 'detail' && appointment && (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ivory-300 pb-5">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-400">Reference</p>
                  <p className="font-mono text-lg font-bold tracking-wider text-navy-900">{appointment.reference}</p>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] ${
                    appointment.status === 'confirmed'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-red-50 text-red-700'
                  }`}
                >
                  {appointment.status === 'confirmed' ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                  {appointment.status}
                </span>
              </div>

              <dl className="mt-6 grid gap-5 sm:grid-cols-2">
                <DetailItem icon={CalendarDays} label="Date" value={formatDateLong(appointment.date)} />
                <DetailItem icon={Clock} label="Time" value={`${formatTime(appointment.time)} (${appointment.duration} min)`} />
                <DetailItem icon={Video} label="Format" value={appointment.mode === 'office' ? 'In-office (Kumasi)' : appointment.mode === 'phone' ? 'Phone call' : 'Video call'} />
                <DetailItem icon={Building2} label="Practice Area" value={appointment.areaTitle} />
                <DetailItem icon={CheckCircle2} label="Your Lawyer" value={`${appointment.lawyerName} — ${appointment.lawyerTitle}`} />
                <DetailItem icon={Phone} label="Contact" value={`${appointment.name} · ${appointment.email} · ${appointment.phone}`} />
              </dl>

              {appointment.summary && (
                <div className="mt-6 border border-ivory-300 bg-white p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-400">Your matter summary</p>
                  <p className="mt-2 text-[12.5px] leading-relaxed text-ink-700">{appointment.summary}</p>
                </div>
              )}

              <div className="mt-6 flex items-center gap-2 border border-ivory-300 bg-ivory-100 p-4 text-[11.5px] leading-relaxed text-ink-500">
                <Phone className="h-4 w-4 shrink-0 text-gold-600" />
                <span>Need to speak with us? Call {FIRM.phone} during office hours.</span>
              </div>

              <div className="mt-7 flex flex-wrap gap-3 border-t border-ivory-300 pt-6">
                <button onClick={() => downloadAppointmentICS(appointment)} className="btn-navy px-5 py-3">
                  <Download className="h-4 w-4" /> Calendar Invite
                </button>
                {appointment.status === 'confirmed' && (
                  <>
                    <button onClick={startReschedule} className="btn-primary px-5 py-3">
                      <CalendarDays className="h-4 w-4" /> Reschedule
                    </button>
                    <button
                      onClick={() => { setError(''); setView('cancel'); }}
                      className="border border-red-200 px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-red-700 transition hover:bg-red-50"
                    >
                      Cancel
                    </button>
                  </>
                )}
                {appointment.status === 'cancelled' && (
                  <button onClick={onBookNew} className="btn-primary px-5 py-3">Book a New Consultation</button>
                )}
              </div>

              <button
                onClick={() => { setView('lookup'); setError(''); setNotice(''); }}
                className="mt-6 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-500 hover:text-navy-900"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Look up another booking
              </button>
            </div>
          )}

          {/* RESCHEDULE */}
          {view === 'reschedule' && appointment && (
            <div>
              <button
                onClick={() => setView('detail')}
                className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-500 hover:text-navy-900"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Back to booking
              </button>
              <h3 className="mt-4 text-3xl font-semibold">Reschedule your consultation</h3>
              <p className="mt-2 text-[13px] text-ink-500">
                Choosing a new time with {appointment.lawyerName}. Your reference stays the same.
              </p>

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <div className="border border-ivory-300 bg-white p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-serif text-lg font-semibold text-navy-900">{monthLabel(monthView)}</span>
                    <div className="flex gap-1">
                      <button onClick={() => setMonthView(addMonths(monthView, -1))} disabled={!canGoPrev} className="flex h-7 w-7 items-center justify-center border border-ivory-300 disabled:opacity-30">
                        <ChevronLeft className="h-3.5 w-3.5" />
                      </button>
                      <button onClick={() => setMonthView(addMonths(monthView, 1))} disabled={!canGoNext} className="flex h-7 w-7 items-center justify-center border border-ivory-300 disabled:opacity-30">
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-7 gap-1 text-center">
                    {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
                      <div key={i} className="pb-1 text-[9px] font-semibold text-ink-400">{d}</div>
                    ))}
                    {monthCells.map((cell) => {
                      const available = Boolean(monthData?.days[cell.iso]?.available && cell.iso >= today);
                      const selected = newDate === cell.iso;
                      return (
                        <button
                          key={cell.iso}
                          disabled={!available}
                          onClick={() => setNewDate(cell.iso)}
                          className={`flex h-9 items-center justify-center rounded-sm text-[12px] transition ${
                            selected ? 'bg-navy-900 font-semibold text-ivory-50' : available ? 'text-navy-900 hover:bg-ivory-100' : 'cursor-not-allowed text-ink-400/35'
                          }`}
                        >
                          {cell.day}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="border border-ivory-300 bg-white p-4">
                  <p className="font-serif text-lg font-semibold text-navy-900">
                    {newDate ? formatDateLong(newDate) : 'Select a date'}
                  </p>
                  {loadingSlots ? (
                    <div className="mt-4 grid grid-cols-3 gap-2">
                      {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="h-10 animate-pulse bg-ivory-200" />)}
                    </div>
                  ) : (
                    <div className="mt-4 grid grid-cols-3 gap-2">
                      {slots.map((slot) => (
                        <button
                          key={slot.time}
                          disabled={!slot.available}
                          onClick={() => setNewTime(slot.time)}
                          className={`h-10 rounded-sm border text-[11.5px] font-medium transition ${
                            newTime === slot.time
                              ? 'border-navy-900 bg-navy-900 text-ivory-50'
                              : slot.available
                                ? 'border-ivory-300 text-navy-900 hover:border-gold-500'
                                : 'cursor-not-allowed border-ivory-200 bg-ivory-100 text-ink-400/40 line-through'
                          }`}
                        >
                          {formatTime(slot.time)}
                        </button>
                      ))}
                      {!newDate && <p className="col-span-3 text-[12px] text-ink-500">Choose an available date to see times.</p>}
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-5">
                <p className="field-label">Consultation format</p>
                <div className="flex flex-wrap gap-2">
                  {(['video', 'office', 'phone'] as ConsultationMode[]).map((m) => (
                    <button
                      key={m}
                      onClick={() => setNewMode(m)}
                      className={`border px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.1em] transition ${
                        newMode === m ? 'border-gold-500 bg-ivory-100 text-navy-900' : 'border-ivory-300 text-ink-500'
                      }`}
                    >
                      {m === 'video' ? 'Video call' : m === 'office' ? 'In office' : 'Phone call'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-7 flex justify-end gap-3">
                <button onClick={() => setView('detail')} className="btn-navy px-5 py-3">Keep Current Time</button>
                <button onClick={submitReschedule} disabled={loading || !newDate || !newTime} className="btn-primary px-6 py-3">
                  {loading ? 'Saving...' : 'Confirm New Time'}
                </button>
              </div>
            </div>
          )}

          {/* CANCEL CONFIRM */}
          {view === 'cancel' && appointment && (
            <div className="py-4 text-center">
              <XCircle className="mx-auto h-12 w-12 text-red-500" strokeWidth={1.4} />
              <h3 className="mt-5 text-3xl font-semibold">Cancel this appointment?</h3>
              <p className="mx-auto mt-3 max-w-md text-[13.5px] leading-relaxed text-ink-500">
                Your {formatDateLong(appointment.date)} consultation at {formatTime(appointment.time)} with{' '}
                {appointment.lawyerName} will be released. You can book a new time at any point.
              </p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <button onClick={() => setView('detail')} className="btn-navy px-6 py-3">Keep Appointment</button>
                <button
                  onClick={submitCancel}
                  disabled={loading}
                  className="border border-red-500 bg-red-600 px-6 py-3 text-[12px] font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-red-700 disabled:opacity-50"
                >
                  {loading ? 'Cancelling...' : 'Yes, Cancel Appointment'}
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="shrink-0 border-t border-ivory-300 bg-ivory-100 px-5 py-3 text-center text-[10.5px] text-ink-500">
          <Logo compact />
        </div>
      </div>
    </div>
  );
}

function DetailItem({ icon: Icon, label, value }: { icon: typeof Clock; label: string; value: string }) {
  return (
    <div className="flex gap-3">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />
      <div>
        <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-400">{label}</dt>
        <dd className="mt-1 text-[13px] font-medium leading-snug text-navy-900">{value}</dd>
      </div>
    </div>
  );
}
