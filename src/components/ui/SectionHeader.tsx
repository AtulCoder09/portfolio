interface SectionHeaderProps {
  index: string;
  eyebrow: string;
  title: string;
  subtitle?: string;
}

export function SectionHeader({ index, eyebrow, title, subtitle }: SectionHeaderProps) {
  return (
    <div className="mb-6 border-b border-slate-800/80 pb-4 sm:mb-8 sm:pb-5">
      <div className="mb-2 flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.16em] text-[#22D3EE]">
        <span className="text-[#2F6BFF]">{index}</span>
        <span className="h-px w-5 bg-slate-700" />
        <span>{eyebrow}</span>
      </div>
      <div className="grid gap-2.5 lg:grid-cols-12 lg:items-end">
        <h2 className="text-2xl font-bold tracking-tight text-[#F6F4EF] sm:text-3xl lg:col-span-7">
          {title}
        </h2>
        {subtitle && (
          <p className="text-sm leading-relaxed text-slate-300 lg:col-span-5">{subtitle}</p>
        )}
      </div>
    </div>
  );
}
