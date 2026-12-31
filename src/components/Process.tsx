import { CalendarClock, Calculator, Video } from 'lucide-react';
import { ArrowRight, Clock3 } from 'lucide-react';
import { Reveal } from './Reveal';
import { SectionHeading } from './Brand';

const STEPS = [
  {
    number: '01',
    icon: Calculator,
    title: 'Tell us about your matter',
    text: 'Pick your practice area and choose the lawyer you prefer — or let us match you with the first available specialist.',
  },
  {
    number: '02',
    icon: CalendarClock,
    title: 'Choose a convenient time',
    text: 'See real-time availability and reserve a 30-minute slot that fits your schedule, online or at our Kumasi office.',
  },
  {
    number: '03',
    icon: Video,
    title: 'Meet, discuss & get clarity',
    text: 'Receive instant confirmation and a calendar invite. Speak confidentially with your lawyer and leave with a clear way forward.',
  },
];

export function Process({ onBook }: { onBook: () => void }) {
  return (
    <section id="process" className="section-pad bg-white">
      <div className="container-x">
        <div className="grid items-center gap-14 lg:grid-cols-[1fr_0.95fr]">
          <div>
            <Reveal>
              <SectionHeading
                eyebrow="Simple & Transparent"
                title="Booking counsel,"
                italic="without the complexity"
                description="Getting reliable legal advice should never feel daunting. Our online booking takes less than two minutes and gives you immediate confirmation."
              />
            </Reveal>

            <div className="mt-12 space-y-0">
              {STEPS.map((step, idx) => (
                <Reveal key={step.number} delay={idx * 90}>
                  <div className="group flex gap-6 border-t border-ivory-300 py-7 first:border-t-0 first:pt-0">
                    <div className="flex flex-col items-center">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-sm border border-gold-500/40 bg-ivory-100 text-gold-600 transition group-hover:bg-navy-900 group-hover:text-gold-300">
                        <step.icon className="h-5 w-5" strokeWidth={1.6} />
                      </div>
                      {idx < STEPS.length - 1 && <div className="mt-2 w-px flex-1 bg-ivory-300" />}
                    </div>
                    <div className="pb-1">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-600">
                        Step {step.number}
                      </span>
                      <h3 className="mt-1.5 text-[23px] font-semibold text-navy-900">{step.title}</h3>
                      <p className="mt-2 max-w-md text-[13.5px] leading-[1.75] text-ink-500">{step.text}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>

            <Reveal delay={260}>
              <button onClick={onBook} className="btn-navy mt-4">
                Start Your Booking
                <ArrowRight className="h-4 w-4" />
              </button>
            </Reveal>
          </div>

          <Reveal delay={120}>
            <div className="relative">
              <div className="relative aspect-[4/5] overflow-hidden rounded-sm bg-navy-900">
                <img
                  src="/images/hero-office.jpg"
                  alt="My Law Firm consultation room"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950/70 via-transparent to-transparent" />
                <div className="absolute bottom-7 left-7 right-7 border-l-2 border-gold-400 pl-5 text-ivory-50">
                  <p className="font-serif text-2xl italic">“Clarity is the first step toward resolution.”</p>
                  <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-300">
                    My Law Firm · Kumasi
                  </p>
                </div>
              </div>

              <div className="absolute -left-6 -top-6 hidden items-center gap-3 border border-ivory-300 bg-white px-5 py-4 shadow-card sm:flex">
                <div className="flex h-10 w-10 items-center justify-center rounded-sm bg-gold-500/15 text-gold-600">
                  <Clock3 className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-serif text-xl font-semibold text-navy-900">Fast response</div>
                  <div className="text-[11px] text-ink-500">Confirmation in seconds</div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
