import { useEffect, useState } from 'react';
import { CalendarDays, CheckCircle2, Download, Save, X, XCircle } from 'lucide-react';
import { BASE_SLOTS, LAWYERS } from '../../../shared/firm.js';
import type { Appointment, ConsultationMode, Slot } from '../../types';
import { getDayAvailability } from '../../lib/api';
import { formatDateLong, formatTime, getTodayISO } from '../../lib/dates';
import { downloadAppointmentICS } from '../../lib/ics';
import { ModeLabel, StatusBadge } from './ui';

export function AppointmentDetailModal({
  appointment,
  onClose,
  onSave,
  busy,
}: {
  appointment: Appointment;
  onClose: () => void;
  onSave: (reference: string, body: {
    status?: 'confirmed' | 'cancelled';
    notes?: string;
    date?: string;
    time?: string;
    mode?: ConsultationMode;
    lawyerId?: string;
  }) => Promise<void>;
  busy: boolean;
}) {
  const [notes, setNotes] = useState(appointment.notes || '');
  const [editingSchedule, setEditingSchedule] = useState(false);
  const [lawyerId, setLawyerId] = useState(appointment.lawyerId);
  const [date, setDate] = useState(appointment.date);
  const [time, setTime] = useState(appointment.time);
  const [mode, setMode] = useState<ConsultationMode>(appointment.mode);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  useEffect(() => {
    if (!editingSchedule) return;
    let cancelled = false;
    setLoadingSlots(true);
    getDayAvailability({ date, lawyerId, areaId: appointment.areaId })
      .then((res) => {
        if (!cancelled) {
          // Include the appointment's own current slot if unchanged.
          const list = res.slots.some((s) => s.time === appointment.time && date === appointment.date && lawyerId === appointment.lawyerId)
            ? res.slots
            : res.slots.map((s) => s.time === appointment.time && date === appointment.date ? { ...s, available: true } : s);
          setSlots(list);
        }
      })
      .catch(() => { if (!cancelled) setSlots([]); })
      .finally(() => { if (!cancelled) setLoadingSlots(false); });
    return () => { cancelled = true; };
  }, [editingSchedule, date, lawyerId, appointment.areaId, appointment.date, appointment.lawyerId, appointment.time]);

  const scheduleChanged = lawyerId !== appointment.lawyerId || date !== appointment.date || time !== appointment.time || mode !== appointment.mode;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/80 p-0 backdrop-blur-sm sm:p-5" role="dialog" aria-modal="true" aria-label="Appointment details">
      <div className="flex max-h-full w-full max-w-[620px] flex-col overflow-hidden bg-ivory-50 shadow-lift sm:max-h-[92vh] sm:rounded-sm">
        <div className="flex shrink-0 items-center justify-between border-b border-ivory-300 bg-white px-6 py-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-600">Appointment Detail</p>
            <h2 className="font-serif text-[25px] font-semibold leading-tight text-navy-900">{appointment.name}</h2>
          </div>
          <button onClick={onClose} aria-label="Close" className="flex h-9 w-9 items-center justify-center border border-ivory-300 text-ink-700 hover:border-navy-900">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto scroll-thin px-6 py-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ivory-300 pb-4">
            <span className="font-mono text-[13px] font-semibold text-navy-900">{appointment.reference}</span>
            <StatusBadge appointment={appointment} />
          </div>

          <dl className="mt-5 grid gap-4 sm:grid-cols-2 text-[13px]">
            <Info label="Date & Time" value={`${formatDateLong(appointment.date)} · ${formatTime(appointment.time)}`} />
            <Info label="Format" value={<ModeLabel mode={appointment.mode} />} />
            <Info label="Counsel" value={`${appointment.lawyerName} (${appointment.lawyerTitle})`} />
            <Info label="Practice Area" value={appointment.areaTitle} />
            <Info label="Email" value={<a href={`mailto:${appointment.email}`} className="text-gold-600 hover:underline">{appointment.email}</a>} />
            <Info label="Phone" value={appointment.phone} />
            <Info label="Language" value={appointment.language} />
            <Info label="Booked On" value={formatDateLong(appointment.createdAt.slice(0, 10))} />
          </dl>

          {appointment.summary && (
            <div className="mt-5 border border-ivory-300 bg-white p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-400">Client’s matter summary</p>
              <p className="mt-2 whitespace-pre-line text-[12.5px] leading-relaxed text-ink-700">{appointment.summary}</p>
            </div>
          )}

          {/* Schedule editor */}
          <div className="mt-6 border border-ivory-300 bg-white p-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-400">Reschedule / Reassign</span>
              <button
                onClick={() => setEditingSchedule(!editingSchedule)}
                className="text-[11px] font-semibold text-gold-600 hover:text-navy-900"
              >
                {editingSchedule ? 'Cancel edit' : 'Edit schedule'}
              </button>
            </div>
            {editingSchedule && (
              <div className="mt-4 space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="field-label" htmlFor="admin-lawyer">Lawyer</label>
                    <select id="admin-lawyer" className="field-input" value={lawyerId} onChange={(e) => setLawyerId(e.target.value)}>
                      {LAWYERS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="field-label" htmlFor="admin-date">Date</label>
                    <input id="admin-date" type="date" min={getTodayISO()} className="field-input" value={date} onChange={(e) => setDate(e.target.value)} />
                  </div>
                </div>
                <div>
                  <label className="field-label">Available time slots</label>
                  {loadingSlots ? (
                    <p className="text-[12px] text-ink-500">Loading availability…</p>
                  ) : (
                    <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
                      {BASE_SLOTS.map((slot) => {
                        const found = slots.find((s) => s.time === slot);
                        const isCurrent = date === appointment.date && time === slot && lawyerId === appointment.lawyerId;
                        const available = found ? found.available : isCurrent;
                        return (
                          <button
                            key={slot}
                            disabled={!available}
                            onClick={() => setTime(slot)}
                            className={`border px-2 py-2 text-[11px] font-medium transition ${
                              time === slot
                                ? 'border-navy-900 bg-navy-900 text-ivory-50'
                                : available
                                  ? 'border-ivory-300 text-navy-900 hover:border-gold-500'
                                  : 'cursor-not-allowed bg-ivory-100 text-ink-400/40 line-through'
                            }`}
                          >
                            {formatTime(slot)}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
                <div>
                  <label className="field-label">Format</label>
                  <div className="flex flex-wrap gap-2">
                    {(['video', 'office', 'phone'] as ConsultationMode[]).map((m) => (
                      <button
                        key={m}
                        onClick={() => setMode(m)}
                        className={`border px-3 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.1em] ${
                          mode === m ? 'border-gold-500 bg-ivory-100 text-navy-900' : 'border-ivory-300 text-ink-500'
                        }`}
                      >
                        {m === 'office' ? 'In-office' : m}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Internal notes */}
          <div className="mt-5 border border-ivory-300 bg-white p-4">
            <label className="field-label" htmlFor="admin-notes">Internal staff notes <span className="font-normal normal-case tracking-normal text-ink-400">(not visible to client)</span></label>
            <textarea
              id="admin-notes"
              rows={3}
              maxLength={2000}
              className="field-input resize-y"
              placeholder="Add intake notes, follow-ups or engagement status..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
            <button
              onClick={() => onSave(appointment.reference, { notes })}
              disabled={busy || notes === (appointment.notes || '')}
              className="mt-3 inline-flex items-center gap-2 border border-ivory-300 px-4 py-2 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-navy-900 transition hover:border-gold-500 disabled:opacity-45"
            >
              <Save className="h-3.5 w-3.5" /> Save Notes
            </button>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-ivory-300 bg-white px-6 py-4">
          <button onClick={() => downloadAppointmentICS(appointment)} className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-700 hover:text-gold-600">
            <Download className="h-4 w-4" /> Calendar Invite
          </button>
          <div className="flex flex-wrap gap-2">
            {appointment.status === 'confirmed' ? (
              <button
                onClick={() => onSave(appointment.reference, { status: 'cancelled' })}
                disabled={busy}
                className="inline-flex items-center gap-1.5 border border-red-200 px-4 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-red-700 hover:bg-red-50"
              >
                <XCircle className="h-3.5 w-3.5" /> Cancel
              </button>
            ) : (
              <button
                onClick={() => onSave(appointment.reference, { status: 'confirmed' })}
                disabled={busy}
                className="inline-flex items-center gap-1.5 border border-emerald-200 px-4 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-emerald-700 hover:bg-emerald-50"
              >
                <CheckCircle2 className="h-3.5 w-3.5" /> Restore
              </button>
            )}
            {editingSchedule && scheduleChanged && (
              <button
                onClick={async () => {
                  await onSave(appointment.reference, { lawyerId, date, time, mode });
                  setEditingSchedule(false);
                }}
                disabled={busy}
                className="btn-primary px-5 py-2.5"
              >
                <CalendarDays className="h-3.5 w-3.5" /> Save Schedule
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <dt className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-ink-400">{label}</dt>
      <dd className="mt-1 font-medium leading-snug text-navy-900">{value}</dd>
    </div>
  );
}
