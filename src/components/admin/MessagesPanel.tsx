import { useMemo, useState } from 'react';
import { Check, Mail, RefreshCw, Trash2 } from 'lucide-react';
import { formatDisplayDate } from '../../lib/validation';
import type { ContactMessage } from '../../types/portfolio';

interface MessagesPanelProps {
  messages: ContactMessage[];
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
  onToggleRead: (msg: ContactMessage) => void;
  onDelete: (msg: ContactMessage) => void;
}

export function MessagesPanel({
  messages,
  loading,
  error,
  onRefresh,
  onToggleRead,
  onDelete,
}: MessagesPanelProps) {
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const visibleMessages = useMemo(() => {
    if (filter === 'unread') return messages.filter((msg) => !msg.is_read);
    return messages;
  }, [filter, messages]);

  const unreadCount = useMemo(
    () => messages.filter((msg) => !msg.is_read).length,
    [messages],
  );

  return (
    <div className="bento-card p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
        <div>
          <h2 className="font-display text-lg font-bold text-ink">Contact Messages</h2>
          <p className="mt-1 text-xs text-muted">
            Inquiries submitted through your public portfolio contact form.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Filter messages"
            className="inline-flex rounded-xl border border-line bg-elevated p-0.5"
          >
            <button
              type="button"
              aria-pressed={filter === 'all'}
              onClick={() => setFilter('all')}
              className={`rounded-lg px-3 py-1.5 font-mono text-[11px] font-medium transition-colors ${
                filter === 'all' ? 'bg-accent-btn text-white' : 'text-muted hover:text-ink'
              }`}
            >
              All ({messages.length})
            </button>
            <button
              type="button"
              aria-pressed={filter === 'unread'}
              onClick={() => setFilter('unread')}
              className={`rounded-lg px-3 py-1.5 font-mono text-[11px] font-medium transition-colors ${
                filter === 'unread' ? 'bg-accent-btn text-white' : 'text-muted hover:text-ink'
              }`}
            >
              Unread ({unreadCount})
            </button>
          </div>

          <button
            type="button"
            onClick={onRefresh}
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-elevated px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:border-accent/60 hover:text-accent-text"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3" aria-busy="true">
          <span className="sr-only">Loading messages...</span>
          {[1, 2].map((row) => (
            <div key={row} className="skeleton-shimmer h-28 w-full rounded-xl" />
          ))}
        </div>
      ) : error ? (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-800 dark:text-rose-200"
        >
          {error}
        </div>
      ) : visibleMessages.length === 0 ? (
        <div className="rounded-xl border border-line bg-elevated py-12 text-center">
          <Mail className="mx-auto h-8 w-8 text-muted" />
          <p className="mt-2 text-sm text-muted">
            {filter === 'unread'
              ? 'No unread messages — you are all caught up.'
              : 'No contact messages received yet.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleMessages.map((msg) => (
            <article
              key={msg.id}
              className={`rounded-xl border p-5 transition-colors ${
                msg.is_read
                  ? 'border-line bg-elevated/60'
                  : 'border-accent/40 bg-accent/10'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-ink">{msg.subject}</h3>
                    {!msg.is_read ? (
                      <span className="rounded-full bg-accent-btn px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-white">
                        New
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-xs text-muted">
                    From <span className="font-medium text-ink">{msg.name}</span> ({msg.email})
                    {' · '}
                    {formatDisplayDate(msg.created_at)}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleRead(msg)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-2.5 py-1.5 text-xs font-medium text-ink transition-colors hover:border-accent/60 hover:text-accent-text"
                  >
                    <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>{msg.is_read ? 'Mark Unread' : 'Mark Read'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(msg)}
                    aria-label={`Delete message from ${msg.name}`}
                    className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-1.5 text-rose-700 transition-colors hover:bg-rose-500/20 dark:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <p className="mt-3 max-w-[75ch] whitespace-pre-line text-sm leading-relaxed text-ink-body">
                {msg.message}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
