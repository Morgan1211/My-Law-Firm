import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { getLawyerById } from '../shared/firm.js';
import type { Appointment } from './types';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { PracticeAreas } from './components/PracticeAreas';
import { Attorneys } from './components/Attorneys';
import { Process } from './components/Process';
import { Testimonials } from './components/Testimonials';
import { Resources } from './components/Resources';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { BookingWizard, type BookingInitial } from './components/BookingWizard';
import { AppointmentManager, saveRecentBooking } from './components/AppointmentManager';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { getAdminToken, setAdminToken } from './lib/adminApi';

export default function App() {
  const [booking, setBooking] = useState<{ initial: BookingInitial; key: number } | null>(null);
  const [manager, setManager] = useState<{ initial: Appointment | null } | null>(null);
  const [toast, setToast] = useState('');
  const [isAdminRoute, setIsAdminRoute] = useState(() => window.location.hash === '#admin');
  const [adminToken, setAdminTokenState] = useState<string | null>(() => getAdminToken());

  useEffect(() => {
    const onHashChange = () => setIsAdminRoute(window.location.hash === '#admin');
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleAdminToken = useCallback((token: string | null) => {
    setAdminToken(token);
    setAdminTokenState(token);
    if (!token) window.location.hash = 'top';
  }, []);

  const openBook = useCallback((areaId?: string, lawyerId?: string, date?: string, step?: number) => {
    let resolvedArea = areaId;
    let resolvedStep = step;
    if (lawyerId && !resolvedArea) {
      resolvedArea = getLawyerById(lawyerId)?.areas[0] || 'general';
      if (resolvedStep === undefined) resolvedStep = 1;
    }
    setManager(null);
    setBooking({ initial: { areaId: resolvedArea, lawyerId, date, step: resolvedStep }, key: Date.now() });
  }, []);

  const openManager = useCallback((appointment?: Appointment | null) => {
    setBooking(null);
    setManager({ initial: appointment || null });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 6000);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleBooked = (appointment: Appointment) => {
    saveRecentBooking(appointment);
    setToast(`Consultation confirmed · ${appointment.reference}`);
  };

  if (isAdminRoute) {
    return <AdminDashboard token={adminToken} onTokenChange={handleAdminToken} />;
  }

  return (
    <div className="min-h-screen bg-ivory-50">
      <Header onBook={openBook} onManage={() => openManager()} />

      <main>
        <Hero onBook={openBook} />
        <PracticeAreas onBook={openBook} />
        <Attorneys onBook={openBook} />
        <Process onBook={() => openBook()} />
        <Testimonials />
        <Resources onBook={openBook} />
        <Contact onBook={() => openBook()} />
      </main>

      <Footer onBook={openBook} onManage={() => openManager()} />

      {booking && (
        <BookingWizard
          key={booking.key}
          initial={booking.initial}
          onClose={() => setBooking(null)}
          onBooked={handleBooked}
          onManage={(appointment) => openManager(appointment)}
        />
      )}

      {manager && (
        <AppointmentManager
          initial={manager.initial}
          onClose={() => setManager(null)}
          onBookNew={() => openBook()}
        />
      )}

      {toast && !booking && (
        <div className="fixed bottom-5 right-5 z-40 flex items-center gap-3 border border-gold-500/40 bg-navy-950 px-5 py-3.5 text-ivory-50 shadow-lift animate-fadeUp">
          <CheckCircle2 className="h-5 w-5 text-gold-400" />
          <span className="text-[12.5px] font-medium">{toast}</span>
          <button onClick={() => setToast('')} aria-label="Dismiss notification" className="ml-2 text-ivory-200/60 hover:text-ivory-50">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
