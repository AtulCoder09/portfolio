import { motion } from 'framer-motion';
import type { SkillGroup } from '../../types/portfolio';
import { RevealOnScroll } from '../ui/RevealOnScroll';
import { SectionHeader } from '../ui/SectionHeader';

export function SkillsSection({ skillGroups }: { skillGroups: SkillGroup[] }) {
  return (
    <section id="skills" className="border-t border-slate-800/80 bg-[#080B12] py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <RevealOnScroll>
          <SectionHeader
            index="02"
            eyebrow="Skills"
            title="Technical Toolkit"
            subtitle="Grouped capabilities across SQL, Python, BI visualization, data modelling, ETL, and statistics."
          />

          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {skillGroups.map((group) => (
              <article
                key={group.title}
                className="surface-card min-w-0 rounded-lg p-4 transition-colors duration-200 hover:border-[#2F6BFF]/45"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-[#F6F4EF]">{group.title}</h3>
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#22D3EE]" />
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
                      className="cursor-default rounded border border-slate-800 bg-[#07090F] px-2.5 py-1 font-mono text-[11px] text-slate-200 transition-colors hover:border-[#22D3EE]/50 hover:text-[#22D3EE]"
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
