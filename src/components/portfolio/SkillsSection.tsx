import { motion } from 'framer-motion';
import type { SkillGroup } from '../../types/portfolio';
import { RevealOnScroll } from '../ui/RevealOnScroll';
import { SectionHeader } from '../ui/SectionHeader';

// Asymmetric bento spans on large screens (4-column grid, rows add up to 4)
const BENTO_SPANS = ['lg:col-span-2', '', '', '', '', 'lg:col-span-2', 'lg:col-span-2', 'lg:col-span-2'];

export function SkillsSection({ skillGroups }: { skillGroups: SkillGroup[] }) {
  return (
    <section id="skills" className="border-t border-slate-800/80 bg-[#0D0D0D] py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <RevealOnScroll>
          <SectionHeader
            index="02"
            eyebrow="Skills"
            title="Technical Toolkit"
            subtitle="Grouped capabilities across SQL, Python, BI visualization, data modelling, ETL, and statistics."
          />

          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-flow-dense lg:grid-cols-4">
            {skillGroups.map((group, idx) => (
              <article
                key={group.title}
                className={`surface-card min-w-0 rounded-2xl p-5 ${BENTO_SPANS[idx % BENTO_SPANS.length]}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-[#F5F5F5]">{group.title}</h3>
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#A78BFA]" />
                </div>

                {group.description && (
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    {group.description}
                  </p>
                )}

                <div className="mt-3 flex flex-wrap gap-1.5 border-t border-slate-800/80 pt-3">
                  {group.skills.map((skill) => (
                    <motion.span
                      key={skill}
                      whileHover={{ scale: 1.05 }}
                      transition={{ duration: 0.16 }}
                      className="cursor-default rounded border border-slate-800 bg-[#0A0A0A] px-2.5 py-1 font-mono text-[11px] text-slate-200 transition-colors hover:border-[#A78BFA]/50 hover:text-[#A78BFA]"
                    >
                      {skill}
                    </motion.span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}
