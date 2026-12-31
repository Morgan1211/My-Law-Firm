import { ArrowUpRight, Award, Star } from 'lucide-react';
import { LAWYERS, getAreaById } from '../../shared/firm.js';
import { Reveal } from './Reveal';
import { SectionHeading } from './Brand';

export function Attorneys({ onBook }: { onBook: (areaId?: string, lawyerId?: string) => void }) {
  return (
    <section id="lawyers" className="section-pad dark-grain bg-navy-950 text-ivory-50">
      <div className="container-x">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <Reveal>
            <SectionHeading
              eyebrow="Our People"
              title="Meet the counsel"
              italic="behind your case"
              description="Experienced, approachable lawyers who take the time to know you and your objectives. Select the person you would like to speak with, or let us match you."
              light
            />
          </Reveal>
          <Reveal delay={80}>
            <button
              onClick={() => onBook()}
              className="inline-flex items-center gap-2 border border-gold-500/50 px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-300 transition hover:bg-gold-500/15"
            >
              Match me with a lawyer
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {LAWYERS.map((lawyer, idx) => (
            <Reveal key={lawyer.id} delay={idx * 70}>
              <article className="group flex h-full flex-col border border-ivory-50/10 bg-navy-900/70 transition duration-300 hover:border-gold-500/45 hover:bg-navy-900">
                <div className="relative aspect-[4/4.6] overflow-hidden bg-navy-800">
                  <img
                    src={lawyer.image}
                    alt={lawyer.name}
                    loading="lazy"
                    className="h-full w-full object-cover object-top transition duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/10 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-5">
                    <div className="mb-2 inline-flex items-center gap-1.5 rounded-sm bg-navy-950/80 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-gold-300 backdrop-blur-sm">
                      <Star className="h-3 w-3 fill-gold-400 text-gold-400" />
                      {lawyer.rating} · {lawyer.experience} yrs
                    </div>
                    <h3 className="text-[23px] font-semibold leading-tight text-ivory-50">{lawyer.name}</h3>
                    <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-300">
                      {lawyer.title}
                    </p>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <p className="text-[11px] text-ivory-200/55">{lawyer.credentials}</p>
                  <p className="mt-3 flex-1 text-[12.5px] leading-[1.7] text-ivory-200/75">{lawyer.bio}</p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {lawyer.areas.slice(0, 3).map((id) => {
                      const area = getAreaById(id);
                      return (
                        <span
                          key={id}
                          className="border border-ivory-50/15 px-2 py-1 text-[10px] text-ivory-200/70"
                        >
                          {area?.title}
                        </span>
                      );
                    })}
                  </div>

                  <div className="mt-4 flex items-center gap-2 border-t border-ivory-50/10 pt-4 text-[10px] text-ivory-200/60">
                    <Award className="h-3.5 w-3.5 shrink-0 text-gold-400" />
                    <span className="truncate">{lawyer.highlight}</span>
                  </div>

                  <button
                    onClick={() => onBook(undefined, lawyer.id)}
                    className="mt-5 inline-flex w-full items-center justify-center gap-2 border border-gold-500/60 px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-300 transition hover:bg-gold-gradient hover:text-navy-950"
                  >
                    Book with {lawyer.name.split(' ')[0]}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
