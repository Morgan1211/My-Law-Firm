import { useState } from 'react';
import { ArrowRight, CheckCircle2, Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { FIRM, PRACTICE_AREAS } from '../../shared/firm.js';
import { sendContact } from '../lib/api';
import { Reveal } from './Reveal';
import { SectionHeading } from './Brand';

export function Contact({ onBook }: { onBook: () => void }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'General enquiry',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [reference, setReference] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await sendContact(form);
      setReference(res.reference);
      setForm({ name: '', email: '', phone: '', subject: 'General enquiry', message: '' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="section-pad dark-grain bg-navy-950 text-ivory-50">
      <div className="container-x">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <Reveal>
            <SectionHeading
              eyebrow="Get In Touch"
              title="Let’s talk about"
              italic="your matter"
              description="Reach out by phone, email or the form beside us. All enquiries are treated with strict confidentiality."
              light
            />

            <div className="mt-10 space-y-6">
              <div className="flex gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border border-gold-500/30 bg-gold-500/10 text-gold-300">
                  <MapPin className="h-5 w-5" />
                </span>
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-300">Kumasi Office</div>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-ivory-200/80">{FIRM.address}</p>
                  <p className="mt-1 text-[12px] text-ivory-200/55">{FIRM.accraAddress}</p>
                </div>
              </div>

              <div className="flex gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border border-gold-500/30 bg-gold-500/10 text-gold-300">
                  <Phone className="h-5 w-5" />
                </span>
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-300">Telephone</div>
                  <a href={`tel:${FIRM.phoneHref}`} className="mt-1.5 block text-[14px] text-ivory-200/85 hover:text-gold-300">
                    {FIRM.phone}
                  </a>
                </div>
              </div>

              <div className="flex gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border border-gold-500/30 bg-gold-500/10 text-gold-300">
                  <Mail className="h-5 w-5" />
                </span>
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-300">Email</div>
                  <a href={`mailto:${FIRM.email}`} className="mt-1.5 block text-[14px] text-ivory-200/85 hover:text-gold-300">
                    {FIRM.email}
                  </a>
                </div>
              </div>

              <div className="flex gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border border-gold-500/30 bg-gold-500/10 text-gold-300">
                  <Clock className="h-5 w-5" />
                </span>
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-300">Office Hours</div>
                  <p className="mt-1.5 text-[13.5px] text-ivory-200/80">{FIRM.hours}</p>
                </div>
              </div>
            </div>

            <div className="mt-10 border-t border-ivory-50/15 pt-8">
              <p className="font-serif text-2xl italic text-ivory-200/90">Prefer to choose a time yourself?</p>
              <button onClick={onBook} className="btn-primary mt-5">
                Book a Consultation Online
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div className="rounded-sm border border-ivory-50/15 bg-ivory-50 p-7 text-ink-700 shadow-lift sm:p-10">
              <div className="flex items-center justify-between border-b border-ivory-300 pb-5">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-600">Send an Enquiry</p>
                  <h3 className="mt-1 text-[28px] font-semibold text-navy-900">Write to our team</h3>
                </div>
                <Send className="h-5 w-5 text-gold-600" />
              </div>

              {reference ? (
                <div className="py-12 text-center">
                  <CheckCircle2 className="mx-auto h-14 w-14 text-gold-600" strokeWidth={1.4} />
                  <h4 className="mt-5 text-3xl font-semibold text-navy-900">Message received</h4>
                  <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-ink-500">
                    Thank you for reaching out. A member of our team will respond within one business day.
                  </p>
                  <div className="mx-auto mt-6 inline-block border border-ivory-300 bg-ivory-100 px-5 py-2.5 text-xs font-semibold tracking-wider text-navy-900">
                    Ref: {reference}
                  </div>
                  <div className="mt-8">
                    <button onClick={() => setReference('')} className="btn-navy">
                      Send Another Enquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-7 space-y-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label className="field-label" htmlFor="contact-name">Full name *</label>
                      <input
                        id="contact-name"
                        required
                        className="field-input"
                        placeholder="Your name"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="field-label" htmlFor="contact-phone">Phone number</label>
                      <input
                        id="contact-phone"
                        type="tel"
                        className="field-input"
                        placeholder="+233 ..."
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label className="field-label" htmlFor="contact-email">Email address *</label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        className="field-input"
                        placeholder="you@example.com"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="field-label" htmlFor="contact-subject">Subject</label>
                      <select
                        id="contact-subject"
                        className="field-input"
                        value={form.subject}
                        onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      >
                        <option value="General enquiry">General enquiry</option>
                        {PRACTICE_AREAS.map((area) => (
                          <option key={area.id} value={area.title}>{area.title}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="field-label" htmlFor="contact-message">How can we help? *</label>
                    <textarea
                      id="contact-message"
                      required
                      rows={5}
                      className="field-input resize-y"
                      placeholder="Briefly describe your situation without sharing sensitive details..."
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                    />
                  </div>

                  {error && (
                    <div className="border-l-2 border-red-500 bg-red-50 px-4 py-3 text-[13px] text-red-700">
                      {error}
                    </div>
                  )}

                  <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                    <p className="max-w-xs text-[11px] leading-relaxed text-ink-500">
                      Submitting this form does not create a lawyer-client relationship. Please avoid
                      sharing confidential documents until engagement is confirmed.
                    </p>
                    <button type="submit" disabled={submitting} className="btn-primary shrink-0">
                      {submitting ? 'Sending...' : 'Send Enquiry'}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
