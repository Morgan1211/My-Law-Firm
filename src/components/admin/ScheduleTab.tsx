import { useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Clock } from 'lucide-react';
import { addMonths, formatDateLong, formatTime, getMonthCells, monthLabel, toISODate } from '../../lib/dates';
import type { Appointment } from '../../types';
import { EmptyState, ModeLabel, PanelTitle, StatusBadge } from './ui';

export function ScheduleTab({ appointments, onOpen }: { appointments: Appointment[]; onOpen: (a: Appointment) => void }) {
  const [view, setView] = useState(() => new Date());
  const [selected, setSelected] = useState(() => toISODate(new Date()));

  const byDate = useMemo(() => {
    const map: Record<string, Appointment[]> = {};
    for (const a of appointments) {
      (map[a.date] ||= []).push(a);
    }
    for (const date of Object.keys(map)) {
      map[date].sort((a, b) => a.time.localeCompare(b.time));
    }
    return map;
  }, [appointments]);

  const cells = getMonthCells(view);
  const dayAppointments = byDate[selected] || [];
  const monthCount = Object.keys(byDate).filter((d) => d.startsWith(`${view.getFullYear()}-${String(view.getMonth() + 1).padStart(2, '0')}`))
    .reduce((sum, d) => sum + byDate[d].length, 0);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_0.85fr]">
      <div className="border border-ivory-300 bg-white p-6">
        <PanelTitle
          title="Firm calendar"
          subtitle={`${monthCount} appointment${monthCount === 1 ? '' : 's'} this month`}
          action={
            <div className="flex items-center gap-2">
              <button
                onClick={() => { const now = new Date(); setView(now); setSelected(toISODate(now)); }}
                className="border border-ivory-300 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-700 hover:border-gold-500"
              >
                Today
              </button>
              <button onClick={() => setView(addMonths(view, -1))} aria-label="Previous month" className="flex h-8 w-8 items-center justify-center border border-ivory-300 hover:border-gold-500">
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="min-w-[130px] text-center font-serif text-lg font-semibold text-navy-900">{monthLabel(view)}</span>
              <button onClick={() => setView(addMonths(view, 1))} aria-label="Next month" className="flex h-8 w-8 items-center justify-center border border-ivory-300 hover:border-gold-500">
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          }
        />

        <div className="mt-6 grid grid-cols-7 gap-1 text-center">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
            <div key={d} className="pb-2 text-[10px] font-semibold uppercase tracking-wider text-ink-400">{d}</div>
          ))}
          {cells.map((cell) => {
            const count = (byDate[cell.iso] || []).length;
            const isSelected = selected === cell.iso;
            const isToday = cell.iso === toISODate(new Date());
            return (
              <button
                key={cell.iso}
                onClick={() => setSelected(cell.iso)}
                className={`relative flex h-[74px] flex-col items-start rounded-sm border p-2 text-left transition ${
                  isSelected
                    ? 'border-navy-900 bg-navy-900 text-ivory-50'
                    : 'border-ivory-200 bg-ivory-50/50 hover:border-gold-400'
                } ${!cell.inMonth && !isSelected ? 'opacity-40' : ''}`}
              >
                <span className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-semibold ${
                  isToday && !isSelected ? 'bg-gold-500 text-navy-950' : ''
                }`}>
                  {cell.day}
                </span>
                {count > 0 && (
                  <span className={`mt-auto inline-flex items-center gap-1 px-1.5 py-0.5 text-[9.5px] font-semibold ${
                    isSelected ? 'bg-gold-500 text-navy-950' : 'bg-navy-900 text-gold-300'
                  }`}>
                    {count} booked
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="border border-ivory-300 bg-white p-6">
        <PanelTitle
          title={formatDateLong(selected)}
          subtitle={`${dayAppointments.length} consultation${dayAppointments.length === 1 ? '' : 's'} scheduled`}
          action={<CalendarDays className="h-5 w-5 text-gold-600" />}
        />
        <div className="mt-5 space-y-3">
          {dayAppointments.length === 0 ? (
            <EmptyState message="No consultations on this date." />
          ) : (
            dayAppointments.map((a) => (
              <button
                key={a.reference}
                onClick={() => onOpen(a)}
                className="flex w-full gap-4 border border-ivory-300 bg-ivory-50 p-4 text-left transition hover:border-gold-500 hover:bg-white"
              >
                <div className="flex w-20 shrink-0 flex-col items-center justify-center border-r border-ivory-300 pr-3">
                  <Clock className="h-3.5 w-3.5 text-gold-600" />
                  <span className="mt-1 text-[12px] font-semibold text-navy-900">{formatTime(a.time)}</span>
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[13.5px] font-semibold text-navy-900">{a.name}</span>
                    <StatusBadge appointment={a} />
                  </div>
                  <div className="mt-1 text-[11.5px] text-ink-500">{a.lawyerName} · {a.areaTitle}</div>
                  <div className="mt-2 flex items-center justify-between">
                    <ModeLabel mode={a.mode} />
                    <span className="font-mono text-[10px] text-ink-400">{a.reference}</span>
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
