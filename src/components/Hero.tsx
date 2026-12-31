import { useState } from 'react';
import { ArrowRight, CalendarDays, CheckCircle2, Clock, ShieldCheck } from 'lucide-react';
import { FIRM, PRACTICE_AREAS, STATS } from '../../shared/firm.js';
import { getTodayISO } from '../lib/dates';

export function Hero({ onBook }: { onBook: (areaId?: string, lawyerId?: string, date?: string) => void }) {
  const [areaId, setAreaId] = useState('');
  const [date, setDate] = useState('');

  const handleQuickBook = (e: React.FormEvent) => {
    e.preventDefault();
    onBook(areaId || undefined, undefined, date || undefined);
  };

  return (
    <section id="top" className="relative overflow-hidden bg-navy-950 text-ivory-50">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: 'url(/images/hero-office.jpg)' }}
        aria-hidden="true"
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(100deg, rgba(8,18,31,0.97) 0%, rgba(8,18,31,0.88) 44%, rgba(8,18,31,0.45) 100%)',
        }}
        aria-hidden="true"
      />
      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-navy-950 to-transparent" aria-hidden="true" />

      <div className="container-x relative pb-14 pt-16 sm:pt-20 lg:pb-20 lg:pt-24">
        <div className="grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
          <div className="animate-fadeUp">
            <div className="inline-flex items-center gap-3 border border-gold-500/35 bg-navy-900/60 px-4 py-2 backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-gold-400" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold-300">
                Kumasi · Accra · Remote Across Ghana
              </span>
            </div>

            <h1 className="mt-7 max-w-3xl text-5xl font-semibold leading-[1.04] tracking-[-0.01em] text-ivory-50 sm:text-6xl lg:text-[72px]">
              Legal counsel you can <em className="font-normal italic text-gold-400">trust</em>,
              <br className="hidden sm:block" /> when it matters most.
            </h1>

            <p className="mt-7 max-w-xl text-base leading-[1.8] text-ivory-200/80 sm:text-[17px]">
              For over two decades, My Law Firm has stood beside individuals, families and businesses
              across Ghana — delivering sharp advice, steady representation and clarity in every matter.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <button onClick={() => onBook()} className="btn-primary px-7 py-4">
                Book a Consultation
                <ArrowRight className="h-4 w-4" />
              </button>
              <a href="#practice" className="btn-outline-light px-7 py-4">
                Explore Our Services
              </a>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-3 text-[12px] text-ivory-200/70">
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-gold-400" /> Strictly confidential
              </span>
              <span className="inline-flex items-center gap-2">
                <Clock className="h-4 w-4 text-gold-400" /> Complimentary 30-min initial consultation
              </span>
            </div>
          </div>

          {/* Quick booking card */}
          <div className="animate-fadeUp" style={{ animationDelay: '140ms' }}>
            <div className="relative rounded-sm border border-gold-500/25 bg-navy-900/85 p-6 shadow-lift backdrop-blur-md sm:p-8">
              <div className="absolute -top-px left-8 h-0.5 w-20 bg-gold-gradient" />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-400">
                    Online Appointment
                  </p>
                  <h2 className="mt-1.5 text-2xl font-semibold text-ivory-50">Book your lawyer</h2>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-sm bg-gold-500/15 text-gold-300">
                  <CalendarDays className="h-5 w-5" />
                </div>
              </div>

              <p className="mt-3 text-[13px] leading-relaxed text-ivory-200/70">
                Choose your matter and we’ll match you with the right counsel. No payment required.
              </p>

              <form onSubmit={handleQuickBook} className="mt-6 space-y-4">
                <div>
                  <label htmlFor="hero-area" className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.18em] text-ivory-200/70">
                    Practice area
                  </label>
                  <select
                    id="hero-area"
                    value={areaId}
                    onChange={(e) => setAreaId(e.target.value)}
                    className="w-full rounded-sm border border-ivory-50/20 bg-navy-950/80 px-4 py-3 text-sm text-ivory-50 outline-none transition focus:border-gold-400"
                  >
                    <option value="">I’m not sure yet / General enquiry</option>
                    {PRACTICE_AREAS.map((area) => (
                      <option key={area.id} value={area.id}>
                        {area.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="hero-date" className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.18em] text-ivory-200/70">
                    Preferred date <span className="normal-case tracking-normal text-ivory-200/45">(optional)</span>
                  </label>
                  <input
                    id="hero-date"
                    type="date"
                    min={getTodayISO()}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full rounded-sm border border-ivory-50/20 bg-navy-950/80 px-4 py-3 text-sm text-ivory-50 outline-none transition focus:border-gold-400 [color-scheme:dark]"
                  />
                </div>

                <button type="submit" className="btn-primary w-full py-3.5">
                  Check Available Times
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>

              <div className="mt-5 flex items-center gap-2 border-t border-ivory-50/10 pt-4 text-[11px] text-ivory-200/65">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-gold-400" />
                Instant confirmation · Video, phone or in-office
              </div>
            </div>
          </div>
        </div>

        {/* Stats strip */}
        <div className="mt-16 grid grid-cols-2 gap-y-8 border-t border-ivory-50/15 pt-9 sm:grid-cols-4 lg:mt-20">
          {STATS.map((stat) => (
            <div key={stat.label} className="border-l border-gold-500/30 pl-5 first:border-l-0 first:pl-0">
              <div className="font-serif text-4xl font-semibold text-gold-300 sm:text-[42px]">{stat.value}</div>
              <div className="mt-1 text-[11px] uppercase tracking-[0.14em] text-ivory-200/65">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom address ribbon */}
      <div className="border-t border-ivory-50/10 bg-navy-950/75">
        <div className="container-x flex flex-wrap items-center justify-between gap-3 py-3.5 text-[11px] text-ivory-200/60">
          <span>{FIRM.address}</span>
          <span className="hidden sm:inline">{FIRM.accraAddress}</span>
          <a href={`tel:${FIRM.phoneHref}`} className="font-semibold text-gold-300 hover:text-gold-400">
            Speak with our team: {FIRM.phone}
          </a>
        </div>
      </div>
    </section>
  );
}
