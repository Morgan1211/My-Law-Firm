import { Quote, Star } from 'lucide-react';
import { TESTIMONIALS } from '../../shared/firm.js';
import { Reveal } from './Reveal';
import { SectionHeading } from './Brand';

export function Testimonials() {
  return (
    <section className="section-pad bg-ivory-100">
      <div className="container-x">
        <Reveal>
          <SectionHeading
            eyebrow="Client Stories"
            title="Trusted by those we"
            italic="stand beside"
            description="Our reputation is built on the confidence our clients place in us — and the results we deliver together."
            align="center"
          />
        </Reveal>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((item, idx) => (
            <Reveal key={item.name} delay={idx * 80}>
              <figure className="flex h-full flex-col border border-ivory-300 bg-white p-8 shadow-card">
                <div className="flex items-center justify-between">
                  <Quote className="h-8 w-8 text-gold-400/60" strokeWidth={1.4} />
                  <div className="flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-gold-500 text-gold-500" />
                    ))}
                  </div>
                </div>
                <blockquote className="mt-6 flex-1 font-serif text-[21px] leading-[1.5] text-navy-900">
                  “{item.quote}”
                </blockquote>
                <figcaption className="mt-7 flex items-center gap-3 border-t border-ivory-300 pt-5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-navy-900 text-[12px] font-semibold text-gold-300">
                    {item.initials}
                  </span>
                  <div>
                    <div className="text-[13px] font-semibold text-navy-900">{item.name}</div>
                    <div className="text-[11px] text-ink-500">
                      {item.role} · {item.area}
                    </div>
                  </div>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
