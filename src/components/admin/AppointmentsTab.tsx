import { useMemo, useState } from 'react';
import { Download, Eye, Search } from 'lucide-react';
import { LAWYERS, PRACTICE_AREAS } from '../../../shared/firm.js';
import { formatDateShort, formatTime } from '../../lib/dates';
import type { Appointment } from '../../types';
import { EmptyState, ModeLabel, PanelTitle, StatusBadge } from './ui';

const FILTERS = ['all', 'upcoming', 'past', 'cancelled'] as const;

export function AppointmentsTab({
  appointments,
  onOpen,
  onExport,
}: {
  appointments: Appointment[];
  onOpen: (a: Appointment) => void;
  onExport: () => void;
}) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('all');
  const [area, setArea] = useState('');
  const [lawyer, setLawyer] = useState('');

  const now = `${new Date().toISOString().slice(0, 10)}T${new Date().toISOString().slice(11, 16)}`;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return appointments.filter((a) => {
      const isPast = `${a.date}T${a.time}` < now;
      if (filter === 'upcoming' && (a.status !== 'confirmed' || isPast)) return false;
      if (filter === 'past' && (a.status !== 'confirmed' || !isPast)) return false;
      if (filter === 'cancelled' && a.status !== 'cancelled') return false;
      if (area && a.areaId !== area) return false;
      if (lawyer && a.lawyerId !== lawyer) return false;
      if (q && !`${a.reference} ${a.name} ${a.email} ${a.phone} ${a.lawyerName} ${a.areaTitle}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [appointments, query, filter, area, lawyer, now]);

  return (
    <div className="border border-ivory-300 bg-white">
      <div className="p-6">
        <PanelTitle
          title="All appointments"
          subtitle={`${filtered.length} of ${appointments.length} bookings shown`}
          action={
            <button onClick={onExport} className="inline-flex items-center gap-2 border border-ivory-300 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-navy-900 transition hover:border-gold-500">
              <Download className="h-3.5 w-3.5" /> Export CSV
            </button>
          }
        />

        <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input
              className="field-input pl-10"
              placeholder="Search by reference, client, email, lawyer..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <select className="field-input lg:w-44" value={area} onChange={(e) => setArea(e.target.value)}>
            <option value="">All practice areas</option>
            {PRACTICE_AREAS.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
          </select>
          <select className="field-input lg:w-48" value={lawyer} onChange={(e) => setLawyer(e.target.value)}>
            <option value="">All lawyers</option>
            {LAWYERS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`border px-3.5 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] transition ${
                filter === f ? 'border-navy-900 bg-navy-900 text-ivory-50' : 'border-ivory-300 text-ink-500 hover:border-gold-500'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="px-6 pb-6"><EmptyState message="No appointments match the current filters." /></div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] text-left text-[12.5px]">
            <thead className="border-y border-ivory-300 bg-ivory-100 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-500">
              <tr>
                <th className="px-6 py-3.5">Date & Time</th>
                <th className="px-4 py-3.5">Client</th>
                <th className="px-4 py-3.5">Counsel</th>
                <th className="px-4 py-3.5">Practice Area</th>
                <th className="px-4 py-3.5">Format</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-200">
              {filtered.map((a) => (
                <tr key={a.reference} className="transition hover:bg-ivory-50">
                  <td className="whitespace-nowrap px-6 py-4">
                    <div className="font-semibold text-navy-900">{formatDateShort(a.date)}</div>
                    <div className="text-[11px] text-gold-600">{formatTime(a.time)} · {a.reference}</div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="font-semibold text-navy-900">{a.name}</div>
                    <div className="text-[11px] text-ink-500">{a.email}</div>
                  </td>
                  <td className="px-4 py-4 text-ink-700">{a.lawyerName}</td>
                  <td className="px-4 py-4 text-ink-700">{a.areaTitle}</td>
                  <td className="px-4 py-4"><ModeLabel mode={a.mode} /></td>
                  <td className="px-4 py-4"><StatusBadge appointment={a} /></td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => onOpen(a)}
                      className="inline-flex items-center gap-1.5 border border-ivory-300 px-3 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-navy-900 transition hover:border-gold-500 hover:text-gold-600"
                    >
                      <Eye className="h-3.5 w-3.5" /> Manage
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
