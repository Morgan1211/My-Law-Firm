import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import { FIRM, PRACTICE_AREAS } from '../../shared/firm.js';
import { Logo } from './Brand';

export function Footer({
  onBook,
  onManage,
}: {
  onBook: (areaId?: string) => void;
  onManage: () => void;
}) {
  return (
    <footer className="bg-navy-950 text-ivory-200/70">
      <div className="container-x py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.35fr_1fr_0.9fr_1fr]">
          <div>
            <Logo light />
            <p className="mt-6 max-w-sm text-[13px] leading-[1.8] text-ivory-200/65">
              {FIRM.tagline}. Delivering principled, practical and personal legal services to
              individuals, families and businesses across Ghana.
            </p>
            <button onClick={() => onBook()} className="btn-primary mt-7 px-5 py-3">
              Book a Consultation
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>

          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-300">Practice Areas</h3>
            <ul className="mt-5 space-y-2.5 text-[13px]">
              {PRACTICE_AREAS.slice(0, 6).map((area) => (
                <li key={area.id}>
                  <button
                    onClick={() => onBook(area.id)}
                    className="text-left transition hover:text-gold-300"
                  >
                    {area.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-300">Quick Links</h3>
            <ul className="mt-5 space-y-2.5 text-[13px]">
              <li><a href="#practice" className="transition hover:text-gold-300">Our Services</a></li>
              <li><a href="#lawyers" className="transition hover:text-gold-300">Our Lawyers</a></li>
              <li><a href="#process" className="transition hover:text-gold-300">How Booking Works</a></li>
              <li><a href="#resources" className="transition hover:text-gold-300">FAQs & Insights</a></li>
              <li>
                <button onClick={onManage} className="transition hover:text-gold-300">
                  Manage My Booking
                </button>
              </li>
              <li><a href="#contact" className="transition hover:text-gold-300">Contact Us</a></li>
              <li><a href="#admin" className="transition hover:text-gold-300">Admin Portal</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-300">Visit & Contact</h3>
            <ul className="mt-5 space-y-4 text-[13px] leading-relaxed">
              <li className="flex gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                <span>{FIRM.address}</span>
              </li>
              <li className="flex gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                <a href={`tel:${FIRM.phoneHref}`} className="transition hover:text-gold-300">{FIRM.phone}</a>
              </li>
              <li className="flex gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                <a href={`mailto:${FIRM.email}`} className="transition hover:text-gold-300">{FIRM.email}</a>
              </li>
            </ul>
            <p className="mt-5 text-[11px] leading-relaxed text-ivory-200/50">{FIRM.hours}</p>
          </div>
        </div>

        <div className="mt-14 border-t border-ivory-50/10 pt-7">
          <p className="max-w-4xl text-[11px] leading-[1.7] text-ivory-200/45">
            <strong className="text-ivory-200/60">Legal Notice:</strong> The information on this website is
            provided for general informational purposes only and does not constitute legal advice or
            create a lawyer-client relationship. Please do not send confidential information until a
            formal engagement has been agreed.
          </p>
          <div className="mt-6 flex flex-col justify-between gap-3 text-[11px] text-ivory-200/50 sm:flex-row">
            <span>© {new Date().getFullYear()} {FIRM.name}. All rights reserved.</span>
            <span>Confidentiality · Professional Conduct · Ghana Bar Association</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
