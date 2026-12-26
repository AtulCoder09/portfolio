import { Check, Mail, RefreshCw, Trash2 } from 'lucide-react';
import { formatDisplayDate } from '../../lib/validation';
import type { ContactMessage } from '../../types/portfolio';

interface MessagesPanelProps {
  messages: ContactMessage[];
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
  onToggleRead: (msg: ContactMessage) => void;
  onDelete: (id: string) => void;
}

export function MessagesPanel({
  messages,
  loading,
  error,
  onRefresh,
  onToggleRead,
  onDelete,
}: MessagesPanelProps) {
  return (
    <div className="surface-card rounded-lg p-6">
      <div className="mb-5 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-white">Contact Messages</h2>
          <p className="text-xs text-slate-400">
            Inquiries submitted through your public portfolio contact form.
          </p>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          className="inline-flex items-center gap-1.5 rounded-xl border border-blue-500/25 bg-navy-900 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-blue-400 hover:text-white"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="py-10 text-center text-sm text-slate-400">Loading messages...</div>
      ) : error ? (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">
          {error}
        </div>
      ) : messages.length === 0 ? (
        <div className="py-12 text-center">
          <Mail className="mx-auto h-8 w-8 text-slate-500" />
          <p className="mt-2 text-sm text-slate-400">No contact messages received yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`rounded-xl border p-4 transition ${
                msg.is_read
                  ? 'border-blue-500/15 bg-navy-950/50'
                  : 'border-blue-400/40 bg-blue-500/10'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-white">{msg.subject}</span>
                    {!msg.is_read && (
                      <span className="rounded-full bg-blue-500 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                        New
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-400">
                    From <span className="text-slate-200">{msg.name}</span> ({msg.email}) &bull;{' '}
                    {formatDisplayDate(msg.created_at)}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleRead(msg)}
                    className="inline-flex items-center gap-1 rounded-lg border border-blue-500/25 bg-navy-900 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:border-blue-400"
                  >
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    {msg.is_read ? 'Mark Unread' : 'Mark Read'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(msg.id)}
                    aria-label="Delete message"
                    className="rounded-lg border border-rose-500/25 bg-rose-500/10 p-1.5 text-rose-300 transition hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-200">
                {msg.message}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
