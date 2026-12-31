import { useState } from 'react';
import { Ban, CalendarOff, Plus, Trash2 } from 'lucide-react';
import { BASE_SLOTS, LAWYERS, getLawyerById } from '../../../shared/firm.js';
import { formatDateShort, formatTime, getTodayISO } from '../../lib/dates';
import type { BlockedSlot } from '../../types';
import { EmptyState, PanelTitle } from './ui';

export function AvailabilityTab({
  blocks,
  onCreate,
  onDelete,
  busy,
}: {
  blocks: BlockedSlot[];
  onCreate: (body: { lawyerId: string; date: string; time: string; reason: string }) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  busy: boolean;
}) {
  const [lawyerId, setLawyerId] = useState(LAWYERS[0].id);
  const [date, setDate] = useState(getTodayISO());
  const [time, setTime] = useState(BASE_SLOTS[0]);
  const [reason, setReason] = useState('Court appearance');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onCreate({ lawyerId, date, time, reason: reason.trim() || 'Unavailable' });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
      <div className="border border-ivory-300 bg-white p-6">
        <PanelTitle title="Block a time slot" subtitle="Blocked slots immediately disappear from client booking" />
        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label className="field-label" htmlFor="block-lawyer">Lawyer</label>
            <select id="block-lawyer" className="field-input" value={lawyerId} onChange={(e) => setLawyerId(e.target.value)}>
              {LAWYERS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="field-label" htmlFor="block-date">Date</label>
              <input id="block-date" type="date" min={getTodayISO()} required className="field-input" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div>
              <label className="field-label" htmlFor="block-time">Time (30 min)</label>
              <select id="block-time" className="field-input" value={time} onChange={(e) => setTime(e.target.value)}>
                {BASE_SLOTS.map((slot) => <option key={slot} value={slot}>{formatTime(slot)}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="field-label" htmlFor="block-reason">Reason</label>
            <input id="block-reason" className="field-input" maxLength={160} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Court appearance, travel" />
          </div>
          <button type="submit" disabled={busy} className="btn-primary w-full">
            <Plus className="h-4 w-4" /> {busy ? 'Saving...' : 'Block Slot'}
          </button>
          <p className="flex items-start gap-2 text-[11px] leading-relaxed text-ink-500">
            <Ban className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-600" />
            Weekdays only. Existing client appointments are never removed when a slot is blocked.
          </p>
        </form>
      </div>

      <div className="border border-ivory-300 bg-white p-6">
        <PanelTitle title="Blocked slots" subtitle={`${blocks.length} custom availability block${blocks.length === 1 ? '' : 's'}`} />
        <div className="mt-5">
          {blocks.length === 0 ? (
            <EmptyState message="No manually blocked slots. Lawyers' standard weekday schedules apply." />
          ) : (
            <div className="divide-y divide-ivory-200 border border-ivory-300">
              {blocks.map((b) => (
                <div key={b.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-sm bg-navy-900 text-gold-300">
                      <CalendarOff className="h-4 w-4" />
                    </span>
                    <div>
                      <div className="text-[12.5px] font-semibold text-navy-900">{formatDateShort(b.date)} · {formatTime(b.time)}</div>
                      <div className="text-[11px] text-ink-500">{getLawyerById(b.lawyerId)?.name || b.lawyerId} · {b.reason}</div>
                    </div>
                  </div>
                  <button
                    onClick={() => onDelete(b.id)}
                    disabled={busy}
                    className="inline-flex items-center gap-1.5 border border-ivory-300 px-3 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-red-700 transition hover:border-red-300 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
