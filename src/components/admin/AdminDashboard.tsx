import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CalendarCheck2,
  CalendarDays,
  CalendarOff,
  CheckCircle2,
  ExternalLink,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { FIRM } from '../../../shared/firm.js';
import { adminApi } from '../../lib/adminApi';
import type { AdminOverview, Appointment, BlockedSlot, ConsultationMode, Inquiry } from '../../types';
import { Logo } from '../Brand';
import { AdminLogin } from './AdminLogin';
import { AppointmentsTab } from './AppointmentsTab';
import { AppointmentDetailModal } from './AppointmentDetailModal';
import { AvailabilityTab } from './AvailabilityTab';
import { InquiriesTab } from './InquiriesTab';
import { OverviewTab } from './OverviewTab';
import { ScheduleTab } from './ScheduleTab';

type Tab = 'overview' | 'appointments' | 'schedule' | 'availability' | 'inquiries';

const TABS: { id: Tab; label: string; icon: typeof LayoutDashboard; title: string; subtitle: string }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, title: 'Dashboard Overview', subtitle: 'A live snapshot of your firm’s consultations and enquiries' },
  { id: 'appointments', label: 'Appointments', icon: CalendarCheck2, title: 'Appointments', subtitle: 'Search, review, reschedule and manage every client booking' },
  { id: 'schedule', label: 'Schedule', icon: CalendarDays, title: 'Firm Schedule', subtitle: 'Monthly calendar and daily consultation agenda' },
  { id: 'availability', label: 'Availability', icon: CalendarOff, title: 'Availability Control', subtitle: 'Block dates and times for court, travel or other commitments' },
  { id: 'inquiries', label: 'Enquiries', icon: Inbox, title: 'Enquiries Inbox', subtitle: 'Messages submitted through the website contact form' },
];

export function AdminDashboard({ token, onTokenChange }: { token: string | null; onTokenChange: (token: string | null) => void }) {
  const [tab, setTab] = useState<Tab>('overview');
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [blocks, setBlocks] = useState<BlockedSlot[]>([]);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [selected, setSelected] = useState<Appointment | null>(null);
  const [mobileNav, setMobileNav] = useState(false);

  const handleAuthFailure = useCallback((message: string) => {
    if (message.toLowerCase().includes('session has expired') || message.toLowerCase().includes('expired')) {
      onTokenChange(null);
      setError('');
      return true;
    }
    return false;
  }, [onTokenChange]);

  const refresh = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const [ov, ap, inq, bl] = await Promise.all([
        adminApi.overview(),
        adminApi.appointments(),
        adminApi.inquiries(),
        adminApi.blocks(),
      ]);
      setOverview(ov);
      setAppointments(ap.appointments);
      setInquiries(inq.inquiries);
      setBlocks(bl.blocks);
      setError('');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Could not load dashboard data.';
      if (!handleAuthFailure(message)) setError(message);
    } finally {
      setLoading(false);
    }
  }, [token, handleAuthFailure]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  const run = async (action: () => Promise<void>, successMessage?: string) => {
    setBusy(true);
    setError('');
    try {
      await action();
      if (successMessage) setToast(successMessage);
      await refresh();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Something went wrong.';
      if (!handleAuthFailure(message)) setError(message);
    } finally {
      setBusy(false);
    }
  };

  if (!token) {
    return <AdminLogin onSuccess={(newToken) => onTokenChange(newToken)} onBack={() => { window.location.hash = 'top'; }} />;
  }

  const activeTab = TABS.find((t) => t.id === tab)!;
  const stats = overview?.stats;
  const badgeFor = (id: Tab) => {
    if (id === 'appointments') return stats?.upcoming || 0;
    if (id === 'inquiries') return stats?.unreadEnquiries || 0;
    if (id === 'availability') return blocks.length;
    return 0;
  };

  const sidebar = (
    <div className="flex h-full flex-col bg-navy-950 text-ivory-50">
      <div className="border-b border-ivory-50/10 px-6 py-5">
        <Logo light />
        <p className="mt-3 text-[9.5px] font-semibold uppercase tracking-[0.22em] text-gold-300">Admin Console</p>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-5" aria-label="Admin navigation">
        {TABS.map((item) => {
          const active = tab === item.id;
          const count = badgeFor(item.id);
          return (
            <button
              key={item.id}
              onClick={() => { setTab(item.id); setMobileNav(false); }}
              className={`flex w-full items-center justify-between gap-3 px-3.5 py-3 text-left text-[12.5px] font-medium transition ${
                active ? 'border-l-2 border-gold-400 bg-navy-800 text-ivory-50' : 'border-l-2 border-transparent text-ivory-200/65 hover:bg-navy-900 hover:text-ivory-50'
              }`}
            >
              <span className="flex items-center gap-3">
                <item.icon className={`h-4 w-4 ${active ? 'text-gold-400' : 'text-ivory-200/50'}`} />
                {item.label}
              </span>
              {count > 0 && (
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${item.id === 'inquiries' ? 'bg-gold-500 text-navy-950' : 'bg-navy-700 text-gold-300'}`}>
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="space-y-2 border-t border-ivory-50/10 px-4 py-5">
        <a
          href="#top"
          className="flex items-center gap-2.5 px-3 py-2 text-[11.5px] text-ivory-200/70 transition hover:text-gold-300"
        >
          <ExternalLink className="h-4 w-4" /> View public website
        </a>
        <button
          onClick={() => onTokenChange(null)}
          className="flex items-center gap-2.5 px-3 py-2 text-[11.5px] text-ivory-200/70 transition hover:text-red-300"
        >
          <LogOut className="h-4 w-4" /> Sign out
        </button>
        <p className="px-3 pt-2 text-[10px] text-ivory-200/40">{FIRM.name} · Staff access only</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-ivory-100">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">{sidebar}</aside>

      {/* Mobile drawer */}
      {mobileNav && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-navy-950/70" onClick={() => setMobileNav(false)} />
          <div className="relative h-full w-64 shadow-lift">{sidebar}</div>
        </div>
      )}

      <div className="lg:pl-64">
        {/* Top bar */}
        <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-ivory-300 bg-ivory-50/95 px-5 py-4 backdrop-blur sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileNav(true)}
              aria-label="Open admin menu"
              className="flex h-9 w-9 items-center justify-center border border-ivory-300 text-navy-900 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div>
              <h1 className="text-[20px] font-semibold leading-tight text-navy-900 sm:text-[23px]">{activeTab.title}</h1>
              <p className="hidden text-[11.5px] text-ink-500 sm:block">{activeTab.subtitle}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-[11px] text-ink-500 md:block">
              {new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
            </span>
            <button
              onClick={() => run(async () => adminApi.exportCsv(), 'Appointment export downloaded.')}
              className="hidden border border-ivory-300 bg-white px-3.5 py-2 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-navy-900 transition hover:border-gold-500 sm:block"
            >
              Export CSV
            </button>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-navy-900 text-[11px] font-semibold text-gold-300" title="Administrator">
              AD
            </span>
          </div>
        </header>

        <main className="mx-auto max-w-[1400px] px-5 py-7 sm:px-8">
          {error && (
            <div className="mb-5 flex items-center gap-2.5 border-l-2 border-red-500 bg-red-50 px-4 py-3 text-[12.5px] text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0" /> {error}
              <button onClick={() => setError('')} className="ml-auto text-red-500"><X className="h-4 w-4" /></button>
            </div>
          )}

          {loading && !overview ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[0, 1, 2, 3].map((i) => <div key={i} className="h-32 animate-pulse border border-ivory-300 bg-white" />)}
            </div>
          ) : (
            <>
              {tab === 'overview' && overview && (
                <OverviewTab
                  data={overview}
                  onOpenAppointment={(a) => setSelected(a)}
                  onGoToInquiries={() => setTab('inquiries')}
                  onGoToAppointments={() => setTab('appointments')}
                />
              )}
              {tab === 'appointments' && (
                <AppointmentsTab appointments={appointments} onOpen={(a) => setSelected(a)} onExport={() => run(async () => adminApi.exportCsv(), 'Appointment export downloaded.')} />
              )}
              {tab === 'schedule' && <ScheduleTab appointments={appointments} onOpen={(a) => setSelected(a)} />}
              {tab === 'availability' && (
                <AvailabilityTab
                  blocks={blocks}
                  busy={busy}
                  onCreate={async (body) => {
                    await run(() => adminApi.createBlock(body).then(() => {}), 'Time slot blocked.');
                  }}
                  onDelete={async (id) => {
                    await run(() => adminApi.deleteBlock(id).then(() => {}), 'Blocked slot removed.');
                  }}
                />
              )}
              {tab === 'inquiries' && (
                <InquiriesTab
                  inquiries={inquiries}
                  busy={busy}
                  onToggleRead={async (i) => {
                    await run(() => adminApi.updateInquiry(i.reference, !i.read).then(() => {}));
                  }}
                  onDelete={async (reference) => {
                    if (!window.confirm('Delete this enquiry permanently?')) return;
                    await run(() => adminApi.deleteInquiry(reference).then(() => {}), 'Enquiry deleted.');
                  }}
                />
              )}
            </>
          )}
        </main>
      </div>

      {selected && (
        <AppointmentDetailModal
          appointment={selected}
          busy={busy}
          onClose={() => setSelected(null)}
          onSave={async (reference, body: {
            status?: 'confirmed' | 'cancelled';
            notes?: string;
            date?: string;
            time?: string;
            mode?: ConsultationMode;
            lawyerId?: string;
          }) => {
            await run(async () => {
              const res = await adminApi.updateAppointment(reference, body);
              setSelected(res.appointment);
            }, 'Appointment updated.');
          }}
        />
      )}

      {toast && (
        <div className="fixed bottom-5 right-5 z-[60] flex items-center gap-2.5 border border-gold-500/40 bg-navy-950 px-5 py-3 text-[12.5px] text-ivory-50 shadow-lift animate-fadeUp">
          <CheckCircle2 className="h-4 w-4 text-gold-400" /> {toast}
        </div>
      )}
    </div>
  );
}
