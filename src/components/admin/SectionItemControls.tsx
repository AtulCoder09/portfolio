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
    <div className="flex flex-wrap items-center gap-1.5">
      <button
        type="button"
        disabled={busy || index === 0}
        onClick={onMoveUp}
        aria-label="Move up"
        title="Move up"
        className="rounded-md border border-slate-800 bg-[#07090F] p-1.5 text-slate-300 transition hover:border-[#2F6BFF] hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
      >
        <ArrowUp className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        disabled={busy || index === total - 1}
        onClick={onMoveDown}
        aria-label="Move down"
        title="Move down"
        className="rounded-md border border-slate-800 bg-[#07090F] p-1.5 text-slate-300 transition hover:border-[#2F6BFF] hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
      >
        <ArrowDown className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={onToggleStatus}
        title="Toggle Draft / Published"
        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
          status === 'published'
            ? 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
            : 'border-amber-500/35 bg-amber-500/15 text-amber-300 hover:bg-amber-500/25'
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
        className="inline-flex items-center gap-1 rounded-md border border-slate-800 bg-[#07090F] px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:border-[#2F6BFF] hover:text-white"
      >
        <Pencil className="h-3 w-3 text-[#2F6BFF]" />
        Edit
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={onDelete}
        aria-label="Delete item"
        className="inline-flex items-center gap-1 rounded-md border border-rose-500/25 bg-rose-500/10 px-2.5 py-1.5 text-xs font-medium text-rose-300 transition hover:bg-rose-500/20"
      >
        <Trash2 className="h-3 w-3" />
        Delete
      </button>
    </div>
  );
}
