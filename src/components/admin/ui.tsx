import { Building2, Phone, Video, type LucideIcon } from 'lucide-react';
import { formatDateShort, formatTime } from '../../lib/dates';
import type { Appointment, ConsultationMode } from '../../types';

export function StatusBadge({ appointment }: { appointment: Appointment }) {
  const now = `${new Date().toISOString().slice(0, 10)}T${new Date().toISOString().slice(11, 16)}`;
  const isPast = `${appointment.date}T${appointment.time}` < now;
  const label = appointment.status === 'cancelled' ? 'Cancelled' : isPast ? 'Completed' : 'Confirmed';
  const styles =
    appointment.status === 'cancelled'
      ? 'bg-red-50 text-red-700 border-red-200'
      : isPast
        ? 'bg-slate-100 text-slate-600 border-slate-200'
        : 'bg-emerald-50 text-emerald-700 border-emerald-200';
  return <span className={`inline-block border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] ${styles}`}>{label}</span>;
}

export function ModeLabel({ mode }: { mode: ConsultationMode }) {
  const Icon = mode === 'video' ? Video : mode === 'office' ? Building2 : Phone;
  const label = mode === 'office' ? 'In-office' : mode === 'phone' ? 'Phone' : 'Video';
  return (
    <span className="inline-flex items-center gap-1.5 text-[12px] capitalize text-ink-700">
      <Icon className="h-3.5 w-3.5 text-gold-600" /> {label}
    </span>
  );
}

export function StatCard({
  label,
  value,
  note,
  icon: Icon,
  accent = false,
}: {
  label: string;
  value: number | string;
  note?: string;
  icon: LucideIcon;
  accent?: boolean;
}) {
  return (
    <div className={`border p-5 ${accent ? 'border-gold-500/40 bg-navy-950 text-ivory-50' : 'border-ivory-300 bg-white'}`}>
      <div className="flex items-start justify-between gap-3">
        <span className={`text-[10px] font-semibold uppercase tracking-[0.16em] ${accent ? 'text-gold-300' : 'text-ink-400'}`}>
          {label}
        </span>
        <Icon className={`h-4 w-4 ${accent ? 'text-gold-400' : 'text-gold-600'}`} />
      </div>
      <div className={`mt-3 font-serif text-4xl font-semibold ${accent ? 'text-ivory-50' : 'text-navy-900'}`}>{value}</div>
      {note && <div className={`mt-1 text-[11px] ${accent ? 'text-ivory-200/60' : 'text-ink-500'}`}>{note}</div>}
    </div>
  );
}

export function PanelTitle({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ivory-300 pb-4">
      <div>
        <h2 className="text-[23px] font-semibold text-navy-900">{title}</h2>
        {subtitle && <p className="mt-1 text-[12px] text-ink-500">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function EmptyState({ message }: { message: string }) {
  return (
    <div className="border border-dashed border-ivory-300 bg-ivory-100/60 px-6 py-12 text-center text-[13px] text-ink-500">
      {message}
    </div>
  );
}

export function AppointmentSummaryLine({ a }: { a: Appointment }) {
  return `${formatDateShort(a.date)} · ${formatTime(a.time)}`;
}
