import { useEffect, useState } from 'react';
import { ArrowUpRight, CalendarCheck, Mail, Menu, Phone, X } from 'lucide-react';
import { FIRM } from '../../shared/firm.js';
import { Logo } from './Brand';

const NAV = [
  { label: 'Practice Areas', href: '#practice' },
  { label: 'Our Lawyers', href: '#lawyers' },
  { label: 'How It Works', href: '#process' },
  { label: 'Insights', href: '#resources' },
  { label: 'Contact', href: '#contact' },
];

export function Header({
  onBook,
  onManage,
}: {
  onBook: (areaId?: string, lawyerId?: string) => void;
  onManage: () => void;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40">
      {/* Utility bar */}
      <div
        className={`overflow-hidden bg-navy-950 text-ivory-200/75 transition-all duration-300 ${
          scrolled ? 'max-h-0 opacity-0' : 'max-h-12 opacity-100'
        }`}
      >
        <div className="container-x flex h-10 items-center justify-between text-[11px] tracking-wide">
          <div className="flex items-center gap-6">
            <a href={`tel:${FIRM.phoneHref}`} className="inline-flex items-center gap-2 transition hover:text-gold-300">
              <Phone className="h-3.5 w-3.5 text-gold-400" />
              <span>{FIRM.phone}</span>
            </a>
            <a href={`mailto:${FIRM.email}`} className="hidden items-center gap-2 transition hover:text-gold-300 sm:inline-flex">
              <Mail className="h-3.5 w-3.5 text-gold-400" />
              <span>{FIRM.email}</span>
            </a>
          </div>
          <div className="hidden items-center gap-5 md:flex">
            <span>{FIRM.hours}</span>
            <button
              onClick={onManage}
              className="inline-flex items-center gap-1.5 font-semibold text-gold-300 transition hover:text-gold-400"
            >
              <CalendarCheck className="h-3.5 w-3.5" />
              Manage Booking
            </button>
          </div>
        </div>
      </div>

      {/* Main navigation */}
      <div
        className={`border-b transition-all duration-300 ${
          scrolled
            ? 'border-navy-900/10 bg-ivory-50/95 shadow-[0_8px_30px_-20px_rgba(12,26,43,0.35)] backdrop-blur-md'
            : 'border-ivory-300/70 bg-ivory-50'
        }`}
      >
        <div className="container-x flex h-[76px] items-center justify-between gap-6">
          <a href="#top" aria-label="My Law Firm home">
            <Logo />
          </a>

          <nav className="hidden items-center gap-7 lg:flex" aria-label="Main navigation">
            {NAV.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-[12px] font-semibold uppercase tracking-[0.12em] text-ink-700 transition hover:text-gold-600"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            <button
              onClick={onManage}
              className="px-3 py-2 text-[12px] font-semibold uppercase tracking-[0.1em] text-navy-900 transition hover:text-gold-600"
            >
              My Bookings
            </button>
            <button onClick={() => onBook()} className="btn-primary px-5 py-3">
              Book a Lawyer
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>

          <button
            className="inline-flex h-11 w-11 items-center justify-center rounded-sm border border-ivory-300 text-navy-900 lg:hidden"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {menuOpen && (
        <div
          className="fixed inset-x-0 bottom-0 z-50 overflow-y-auto bg-ivory-50 animate-fadeIn lg:hidden"
          style={{ top: scrolled ? 76 : 116 }}
        >
          <div className="container-x flex flex-col py-8">
            <nav className="flex flex-col divide-y divide-ivory-300" aria-label="Mobile navigation">
              {NAV.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="py-4 font-serif text-2xl font-semibold text-navy-900"
                >
                  {item.label}
                </a>
              ))}
            </nav>
            <div className="mt-8 flex flex-col gap-3">
              <button
                onClick={() => {
                  setMenuOpen(false);
                  onBook();
                }}
                className="btn-primary w-full"
              >
                Book a Consultation
                <ArrowUpRight className="h-4 w-4" />
              </button>
              <button
                onClick={() => {
                  setMenuOpen(false);
                  onManage();
                }}
                className="btn-navy w-full"
              >
                Manage My Booking
              </button>
            </div>
            <div className="mt-8 space-y-2 text-sm text-ink-500">
              <a href={`tel:${FIRM.phoneHref}`} className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-gold-600" /> {FIRM.phone}
              </a>
              <a href={`mailto:${FIRM.email}`} className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-gold-600" /> {FIRM.email}
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
