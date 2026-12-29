import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Trash2 } from 'lucide-react';
import type { PublishStatus } from '../../types/portfolio';

interface SectionItemControlsProps {
  index: number;
  total: number;
  status: PublishStatus;
  busy?: boolean;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onToggleStatus: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function SectionItemControls({
  index,
  total,
  status,
  busy = false,
  onMoveUp,
  onMoveDown,
  onToggleStatus,
  onEdit,
  onDelete,
}: SectionItemControlsProps) {
  return (
    <div className="flex shrink-0 flex-wrap items-center gap-2">
      <button
        type="button"
        disabled={busy || index === 0}
        onClick={onMoveUp}
        aria-label="Move up"
        title="Move up"
        className="rounded-lg border border-line bg-card p-1.5 text-ink-body transition-colors hover:border-accent/60 hover:text-accent-text disabled:cursor-not-allowed disabled:opacity-35"
      >
        <ArrowUp className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        disabled={busy || index === total - 1}
        onClick={onMoveDown}
        aria-label="Move down"
        title="Move down"
        className="rounded-lg border border-line bg-card p-1.5 text-ink-body transition-colors hover:border-accent/60 hover:text-accent-text disabled:cursor-not-allowed disabled:opacity-35"
      >
        <ArrowDown className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={onToggleStatus}
        title="Toggle Draft / Published"
        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors disabled:opacity-50 ${
          status === 'published'
            ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300'
            : 'border-amber-500/35 bg-amber-500/10 text-amber-800 hover:bg-amber-500/20 dark:text-amber-300'
        }`}
      >
        {status === 'published' ? (
          <Eye className="h-3 w-3" />
        ) : (
          <EyeOff className="h-3 w-3" />
        )}
        <span className="capitalize">{status}</span>
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={onEdit}
        className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-2.5 py-1.5 text-xs font-medium text-ink transition-colors hover:border-accent/60 hover:text-accent-text disabled:opacity-50"
      >
        <Pencil className="h-3 w-3 text-accent-text" />
        <span>Edit</span>
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={onDelete}
        aria-label="Delete item"
        className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-500/20 disabled:opacity-50 dark:text-rose-300"
      >
        <Trash2 className="h-3 w-3" />
        <span>Delete</span>
      </button>
    </div>
  );
}
