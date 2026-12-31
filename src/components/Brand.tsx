import { Scale } from 'lucide-react';

export function Logo({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-3">
      <span
        className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border ${
          light ? 'border-gold-500/70 bg-navy-950/60' : 'border-gold-500/40 bg-navy-900'
        }`}
      >
        <Scale className="h-5 w-5 text-gold-400" strokeWidth={1.6} />
        <span className="absolute -bottom-1 -right-1 h-2 w-2 bg-gold-500" />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`font-serif text-[22px] font-semibold tracking-[0.01em] ${
            light ? 'text-ivory-50' : 'text-navy-900'
          }`}
        >
          My Law Firm
        </span>
        {!compact && (
          <span
            className={`mt-1 text-[9px] font-semibold uppercase tracking-[0.28em] ${
              light ? 'text-gold-300/90' : 'text-gold-600'
            }`}
          >
            Counsel & Advocacy
          </span>
        )}
      </span>
    </span>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  italic,
  description,
  align = 'left',
  light = false,
}: {
  eyebrow: string;
  title: string;
  italic?: string;
  description?: string;
  align?: 'left' | 'center';
  light?: boolean;
}) {
  return (
    <div className={align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
      <div className={`eyebrow ${align === 'center' ? 'justify-center' : ''}`}>
        <span className="h-px w-7 bg-gold-500" />
        {eyebrow}
      </div>
      <h2
        className={`mt-4 text-4xl font-semibold leading-[1.12] sm:text-5xl ${
          light ? 'text-ivory-50' : 'text-navy-900'
        }`}
      >
        {title} {italic && <em className="font-normal italic text-gold-500">{italic}</em>}
      </h2>
      {description && (
        <p className={`mt-5 text-[15px] leading-relaxed ${light ? 'text-ivory-200/75' : 'text-ink-500'}`}>
          {description}
        </p>
      )}
    </div>
  );
}
