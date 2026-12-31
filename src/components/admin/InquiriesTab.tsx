import { useState } from 'react';
import { Check, Mail, Trash2 } from 'lucide-react';
import { formatDateShort } from '../../lib/dates';
import type { Inquiry } from '../../types';
import { EmptyState, PanelTitle } from './ui';

export function InquiriesTab({
  inquiries,
  onToggleRead,
  onDelete,
  busy,
}: {
  inquiries: Inquiry[];
  onToggleRead: (inquiry: Inquiry) => Promise<void>;
  onDelete: (reference: string) => Promise<void>;
  busy: boolean;
}) {
  const [onlyUnread, setOnlyUnread] = useState(false);
  const visible = onlyUnread ? inquiries.filter((i) => !i.read) : inquiries;

  return (
    <div className="border border-ivory-300 bg-white p-6">
      <PanelTitle
        title="Contact enquiries"
        subtitle={`${inquiries.filter((i) => !i.read).length} unread of ${inquiries.length} messages`}
        action={
          <button
            onClick={() => setOnlyUnread(!onlyUnread)}
            className={`border px-3.5 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] transition ${
              onlyUnread ? 'border-navy-900 bg-navy-900 text-ivory-50' : 'border-ivory-300 text-ink-700 hover:border-gold-500'
            }`}
          >
            {onlyUnread ? 'Showing unread' : 'Show unread only'}
          </button>
        }
      />

      <div className="mt-5">
        {visible.length === 0 ? (
          <EmptyState message="No enquiries to display." />
        ) : (
          <div className="space-y-3">
            {visible.map((i) => (
              <article
                key={i.reference}
                className={`border p-5 transition ${i.read ? 'border-ivory-300 bg-white' : 'border-gold-500/50 bg-ivory-50'}`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-[15px] font-semibold text-navy-900">{i.name}</h3>
                      {!i.read && <span className="bg-gold-500 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-navy-950">New</span>}
                    </div>
                    <div className="mt-1 text-[11.5px] text-ink-500">
                      <a href={`mailto:${i.email}`} className="hover:text-gold-600">{i.email}</a>
                      {i.phone && <> · {i.phone}</>}
                      <span className="mx-2 text-ivory-300">|</span>
                      {i.subject}
                    </div>
                  </div>
                  <div className="text-right text-[10.5px] text-ink-400">
                    <div>{formatDateShort(i.createdAt.slice(0, 10))}</div>
                    <div className="font-mono">{i.reference}</div>
                  </div>
                </div>

                <p className="mt-4 whitespace-pre-line text-[13px] leading-relaxed text-ink-700">{i.message}</p>

                <div className="mt-4 flex flex-wrap gap-2 border-t border-ivory-200 pt-4">
                  <a
                    href={`mailto:${i.email}?subject=${encodeURIComponent(`Re: ${i.subject} — My Law Firm`)}`}
                    className="inline-flex items-center gap-1.5 border border-ivory-300 px-3 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-navy-900 hover:border-gold-500"
                  >
                    <Mail className="h-3.5 w-3.5" /> Reply
                  </a>
                  <button
                    onClick={() => onToggleRead(i)}
                    disabled={busy}
                    className="inline-flex items-center gap-1.5 border border-ivory-300 px-3 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-ink-700 hover:border-gold-500"
                  >
                    <Check className="h-3.5 w-3.5" /> {i.read ? 'Mark unread' : 'Mark read'}
                  </button>
                  <button
                    onClick={() => onDelete(i.reference)}
                    disabled={busy}
                    className="ml-auto inline-flex items-center gap-1.5 border border-ivory-300 px-3 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-red-700 hover:border-red-300 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
