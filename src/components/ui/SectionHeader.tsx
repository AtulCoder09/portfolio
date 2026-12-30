interface SectionHeaderProps {
  index: string;
  eyebrow: string;
  title: string;
  subtitle?: string;
}

export function SectionHeader({ index, eyebrow, title, subtitle }: SectionHeaderProps) {
  return (
    <div className="mb-8 border-b border-line pb-6">
      <div className="mb-2 flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-accent-text">
        <span>{index}</span>
        <span className="h-px w-6 bg-accent/60" aria-hidden="true" />
        <span>{eyebrow}</span>
      </div>
      <div className="grid gap-4 lg:grid-cols-12 lg:items-end">
        <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl lg:col-span-7">
          {title}
        </h2>
        {subtitle ? (
          <p className="max-w-[65ch] text-sm leading-relaxed text-muted sm:text-base lg:col-span-5">
            {subtitle}
          </p>
        ) : null}
      </div>
    </div>
  );
}
