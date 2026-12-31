import { CalendarCheck2, CalendarClock, CheckCircle2, Inbox, Scale, Users } from 'lucide-react';
import { formatDateShort, formatTime } from '../../lib/dates';
import type { AdminOverview, Appointment } from '../../types';
import { EmptyState, ModeLabel, PanelTitle, StatCard, StatusBadge } from './ui';

export function OverviewTab({
  data,
  onOpenAppointment,
  onGoToInquiries,
  onGoToAppointments,
}: {
  data: AdminOverview;
  onOpenAppointment: (a: Appointment) => void;
  onGoToInquiries: () => void;
  onGoToAppointments: () => void;
}) {
  const { stats, upcoming, recentInquiries, lawyerLoad } = data;
  const maxLoad = Math.max(1, ...lawyerLoad.map((l) => l.upcomingCount));

  return (
    <div className="space-y-7">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Upcoming" value={stats.upcoming} note="Confirmed future consultations" icon={CalendarClock} accent />
        <StatCard label="Today" value={stats.today} note="Scheduled for today" icon={CalendarCheck2} />
        <StatCard label="Total Bookings" value={stats.totalAppointments} note={`${stats.past} completed · ${stats.cancelled} cancelled`} icon={CheckCircle2} />
        <StatCard label="Enquiries" value={stats.enquiries} note={`${stats.unreadEnquiries} unread`} icon={Inbox} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.35fr_0.85fr]">
        <div className="border border-ivory-300 bg-white p-6">
          <PanelTitle
            title="Upcoming consultations"
            subtitle="Next confirmed appointments across the firm"
            action={
              <button onClick={onGoToAppointments} className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gold-600 hover:text-navy-900">
                View all →
              </button>
            }
          />
          <div className="mt-4 divide-y divide-ivory-200">
            {upcoming.length === 0 ? (
              <div className="pt-4"><EmptyState message="No upcoming consultations yet. New client bookings will appear here." /></div>
            ) : (
              upcoming.map((a) => (
                <button
                  key={a.reference}
                  onClick={() => onOpenAppointment(a)}
                  className="flex w-full flex-wrap items-center justify-between gap-3 py-4 text-left transition hover:bg-ivory-50"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-24 shrink-0 border-r border-ivory-300 pr-3">
                      <div className="text-[11px] font-semibold text-navy-900">{formatDateShort(a.date)}</div>
                      <div className="text-[11px] text-gold-600">{formatTime(a.time)}</div>
                    </div>
                    <div>
                      <div className="text-[13.5px] font-semibold text-navy-900">{a.name}</div>
                      <div className="mt-0.5 text-[11.5px] text-ink-500">{a.areaTitle} · {a.lawyerName}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <ModeLabel mode={a.mode} />
                    <StatusBadge appointment={a} />
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        <div className="border border-ivory-300 bg-white p-6">
          <PanelTitle title="Lawyer workload" subtitle="Upcoming consultations by counsel" />
          <div className="mt-6 space-y-5">
            {lawyerLoad.map((l) => (
              <div key={l.id}>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <img src={l.image} alt={l.name} className="h-9 w-9 rounded-sm object-cover object-top" />
                    <div>
                      <div className="text-[12.5px] font-semibold text-navy-900">{l.name}</div>
                      <div className="text-[10.5px] text-ink-500">{l.title}</div>
                    </div>
                  </div>
                  <span className="font-serif text-2xl font-semibold text-gold-600">{l.upcomingCount}</span>
                </div>
                <div className="mt-2 h-1.5 w-full bg-ivory-200">
                  <div className="h-full bg-gold-gradient" style={{ width: `${(l.upcomingCount / maxLoad) * 100}%` }} />
                </div>
                {l.nextAppointment && (
                  <div className="mt-1.5 text-[10.5px] text-ink-400">
                    Next: {formatDateShort(l.nextAppointment.date)} at {formatTime(l.nextAppointment.time)}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <div className="border border-ivory-300 bg-white p-6">
          <PanelTitle
            title="Recent enquiries"
            subtitle="Messages submitted through the contact form"
            action={
              <button onClick={onGoToInquiries} className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gold-600 hover:text-navy-900">
                Inbox →
              </button>
            }
          />
          <div className="mt-4 divide-y divide-ivory-200">
            {recentInquiries.length === 0 ? (
              <div className="pt-4"><EmptyState message="No contact enquiries yet." /></div>
            ) : (
              recentInquiries.map((i) => (
                <div key={i.reference} className="flex items-start justify-between gap-3 py-3.5">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[13px] font-semibold text-navy-900">{i.name}</span>
                      {!i.read && <span className="h-2 w-2 rounded-full bg-gold-500" title="Unread" />}
                    </div>
                    <div className="mt-0.5 truncate text-[11.5px] text-ink-500">{i.subject} · {i.message}</div>
                  </div>
                  <span className="shrink-0 text-[10.5px] text-ink-400">{formatDateShort(i.createdAt.slice(0, 10))}</span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="border border-ivory-300 bg-navy-950 p-6 text-ivory-50">
          <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-300">
            <Scale className="h-4 w-4" /> Firm Snapshot
          </div>
          <h3 className="mt-3 font-serif text-2xl font-semibold">Everything in one place</h3>
          <p className="mt-2 text-[12.5px] leading-relaxed text-ivory-200/70">
            Clients can book a complimentary 30-minute consultation online at any time. Their bookings
            appear here instantly, with real-time availability synced to each lawyer’s diary.
          </p>
          <div className="mt-6 grid grid-cols-3 gap-3 border-t border-ivory-50/15 pt-5 text-center">
            <div>
              <div className="font-serif text-2xl text-gold-300">{stats.blockedSlots}</div>
              <div className="text-[9.5px] uppercase tracking-[0.12em] text-ivory-200/55">Blocked Slots</div>
            </div>
            <div>
              <div className="font-serif text-2xl text-gold-300">{lawyerLoad.length}</div>
              <div className="text-[9.5px] uppercase tracking-[0.12em] text-ivory-200/55">Lawyers</div>
            </div>
            <div>
              <div className="font-serif text-2xl text-gold-300">{stats.totalAppointments}</div>
              <div className="text-[9.5px] uppercase tracking-[0.12em] text-ivory-200/55">Total Bookings</div>
            </div>
          </div>
          <div className="mt-5 flex items-center gap-2 text-[11px] text-ivory-200/55">
            <Users className="h-3.5 w-3.5 text-gold-400" /> Confidential client data · Authorised staff only
          </div>
        </div>
      </div>
    </div>
  );
}
