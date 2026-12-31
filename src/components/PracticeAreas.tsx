import { ArrowUpRight } from 'lucide-react';
import { PRACTICE_AREAS } from '../../shared/firm.js';
import { AreaIcon } from './AreaIcon';
import { Reveal } from './Reveal';
import { SectionHeading } from './Brand';

export function PracticeAreas({ onBook }: { onBook: (areaId?: string, lawyerId?: string) => void }) {
  return (
    <section id="practice" className="section-pad bg-ivory-50">
      <div className="container-x">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <Reveal>
            <SectionHeading
              eyebrow="Our Expertise"
              title="Focused legal"
              italic="practice areas"
              description="Whatever you are facing, you will be guided by a lawyer who specialises in that exact field — never a generalist guessing at the details."
            />
          </Reveal>
          <Reveal delay={80}>
            <button onClick={() => onBook()} className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-gold-600 transition hover:text-navy-900">
              Unsure where to start? Book an intro call
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-px bg-ivory-300 sm:grid-cols-2 lg:grid-cols-4">
          {PRACTICE_AREAS.map((area, idx) => (
            <Reveal key={area.id} delay={idx * 45} className="h-full">
              <article className="group relative flex h-full flex-col bg-ivory-50 p-7 transition duration-300 hover:bg-white hover:shadow-card">
                <div className="absolute left-0 top-0 h-0.5 w-0 bg-gold-gradient transition-all duration-300 group-hover:w-full" />
                <div className="flex h-12 w-12 items-center justify-center rounded-sm border border-gold-500/30 bg-navy-900 text-gold-400 transition duration-300 group-hover:bg-gold-gradient group-hover:text-navy-950">
                  <AreaIcon name={area.icon} className="h-5 w-5" />
                </div>
                <h3 className="mt-6 text-[22px] font-semibold leading-snug text-navy-900">{area.title}</h3>
                <p className="mt-3 flex-1 text-[13px] leading-[1.75] text-ink-500">{area.short}</p>
                <ul className="mt-5 space-y-1.5 border-t border-ivory-300 pt-4">
                  {area.details.slice(0, 2).map((d) => (
                    <li key={d} className="flex items-center gap-2 text-[11px] text-ink-500">
                      <span className="h-1 w-1 rounded-full bg-gold-500" />
                      {d}
                    </li>
                  ))}
                </ul>
                <button
                  onClick={() => onBook(area.id)}
                  className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-navy-900 transition group-hover:text-gold-600"
                >
                  Book in this area
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
