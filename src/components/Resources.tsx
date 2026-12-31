import { useState } from 'react';
import { ArrowRight, ChevronDown, FileText, MessageSquareText } from 'lucide-react';
import { FAQS } from '../../shared/firm.js';
import { Reveal } from './Reveal';
import { SectionHeading } from './Brand';

const GUIDES = [
  {
    title: 'Before You Sign a Commercial Contract',
    areaId: 'corporate',
    summary: 'Five clauses every business owner should review — from payment terms to limitation of liability.',
    tag: 'Business',
  },
  {
    title: 'Verifying Land Title in Ghana',
    areaId: 'property',
    summary: 'A practical checklist for searches, indentures and avoiding costly ownership disputes.',
    tag: 'Property',
  },
  {
    title: 'Planning Your Will & Estate',
    areaId: 'probate',
    summary: 'Why a properly executed will protects your family and simplifies probate administration.',
    tag: 'Private Client',
  },
];

export function Resources({ onBook }: { onBook: (areaId?: string) => void }) {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="resources" className="section-pad bg-white">
      <div className="container-x">
        <div className="grid gap-14 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <Reveal>
              <SectionHeading
                eyebrow="Client Resources"
                title="Answers &"
                italic="practical guidance"
                description="Straightforward information to help you understand your options before your first conversation with us."
              />
            </Reveal>

            <Reveal delay={100}>
              <div className="mt-10 border border-ivory-300 bg-ivory-100 p-7">
                <div className="flex h-10 w-10 items-center justify-center rounded-sm bg-navy-900 text-gold-300">
                  <MessageSquareText className="h-5 w-5" />
                </div>
                <h3 className="mt-5 text-2xl font-semibold text-navy-900">Have a different question?</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-ink-500">
                  Every matter is unique. Book a complimentary 30-minute consultation and get advice
                  tailored to your circumstances — in complete confidence.
                </p>
                <button onClick={() => onBook()} className="mt-6 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-600 hover:text-navy-900">
                  Book a consultation
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </Reveal>
          </div>

          <Reveal delay={80}>
            <div className="divide-y divide-ivory-300 border-y border-ivory-300">
              {FAQS.map((faq, idx) => {
                const isOpen = open === idx;
                return (
                  <div key={faq.q}>
                    <button
                      onClick={() => setOpen(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-5 py-5 text-left transition hover:text-gold-600"
                    >
                      <span className="font-serif text-[21px] font-semibold leading-snug text-navy-900">
                        {faq.q}
                      </span>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 text-gold-600 transition-transform duration-300 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    <div
                      className={`grid transition-all duration-300 ${
                        isOpen ? 'grid-rows-[1fr] pb-6 opacity-100' : 'grid-rows-[0fr] opacity-0'
                      }`}
                    >
                      <p className="overflow-hidden text-[13.5px] leading-[1.8] text-ink-500">{faq.a}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Reveal>
        </div>

        {/* Legal guides */}
        <div className="mt-20 border-t border-ivory-300 pt-14">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <SectionHeading eyebrow="Briefing Notes" title="Insights from our" italic="practice" />
              <span className="text-[11px] uppercase tracking-[0.16em] text-ink-400">
                General information · Not legal advice
              </span>
            </div>
          </Reveal>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {GUIDES.map((guide, idx) => (
              <Reveal key={guide.title} delay={idx * 70}>
                <article className="group flex h-full flex-col border border-ivory-300 bg-ivory-50 p-7 transition hover:border-gold-500/50 hover:shadow-card">
                  <div className="flex items-center justify-between">
                    <FileText className="h-5 w-5 text-gold-600" strokeWidth={1.6} />
                    <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-600">
                      {guide.tag}
                    </span>
                  </div>
                  <h3 className="mt-5 text-[22px] font-semibold leading-snug text-navy-900">{guide.title}</h3>
                  <p className="mt-3 flex-1 text-[13px] leading-[1.75] text-ink-500">{guide.summary}</p>
                  <button
                    onClick={() => onBook(guide.areaId)}
                    className="mt-6 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-navy-900 transition group-hover:text-gold-600"
                  >
                    Discuss with a lawyer
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
