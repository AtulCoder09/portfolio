import { useEffect, useRef, useState } from 'react';
import { animate, motion, useInView, useReducedMotion } from 'framer-motion';
import { ArrowRight, Database, FileText, Layers, TrendingUp } from 'lucide-react';
import { PROFILE_CONFIG } from '../../config/profile';
import type { ProfileConfig } from '../../types/portfolio';
import { GitHubIcon, LinkedInIcon } from '../ui/BrandIcons';

const TYPED_ROLES = ['Data Analyst', 'BI Developer', 'Aspiring Data Scientist'];

const RESULT_CARDS = [
  {
    code: '01',
    icon: Layers,
    countTarget: 18,
    prefix: '',
    suffix: '-table HR data model',
    detail: '2,299 employees, 67 KPIs, SQL-to-BI match within ±0.1.',
    tools: 'MySQL • Power BI • Tableau • DAX',
  },
  {
    code: '02',
    icon: TrendingUp,
    countTarget: 7043,
    prefix: '',
    suffix: ' churn records analysed',
    detail: '26.5% churn rate across contract, payment, and tenure segments.',
    tools: 'Excel • Python • Power BI',
  },
  {
    code: '03',
    icon: Database,
    countTarget: 9,
    prefix: '',
    suffix: ' tables migrated to a data lake',
    detail: 'Bronze, silver, and gold Parquet layers producing 4 analytical datasets.',
    tools: 'Python • MySQL • Pandas • Parquet',
  },
] as const;

function CountUpNumber({ target }: { target: number }) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const isInView = useInView(ref, { once: true, amount: 0.4 });
  const prefersReduced = useReducedMotion();
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!isInView || prefersReduced) return;

    const controls = animate(0, target, {
      duration: 0.55,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setValue(Math.round(latest)),
      onComplete: () => setValue(target),
    });

    return () => controls.stop();
  }, [isInView, prefersReduced, target]);

  const displayed = prefersReduced ? target : value;
  return <span ref={ref}>{displayed.toLocaleString('en-US')}</span>;
}

function TypingRoles() {
  const prefersReduced = useReducedMotion();
  const [roleIdx, setRoleIdx] = useState(0);
  const [charCount, setCharCount] = useState(TYPED_ROLES[0].length);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (prefersReduced) return;
    const currentWord = TYPED_ROLES[roleIdx];

    let delay = deleting ? 42 : 68;
    if (!deleting && charCount === currentWord.length) {
      delay = 1400;
    } else if (deleting && charCount === 0) {
      delay = 220;
    }

    const timer = window.setTimeout(() => {
      if (!deleting && charCount === currentWord.length) {
        setDeleting(true);
      } else if (deleting && charCount === 0) {
        setDeleting(false);
        setRoleIdx((prev) => (prev + 1) % TYPED_ROLES.length);
      } else {
        setCharCount((prev) => prev + (deleting ? -1 : 1));
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [charCount, deleting, prefersReduced, roleIdx]);

  const text = prefersReduced ? TYPED_ROLES[0] : TYPED_ROLES[roleIdx].slice(0, charCount);

  return (
    <span className="inline-flex min-h-[1.4em] items-center font-mono text-xs uppercase tracking-[0.14em] text-[#A78BFA]">
      <span>{text}</span>
      {!prefersReduced && (
        <span
          aria-hidden="true"
          className="animate-caret ml-1 inline-block h-3.5 w-[2px] bg-[#A78BFA]"
        />
      )}
    </span>
  );
}

export function HeroSection({ profile = PROFILE_CONFIG }: { profile?: ProfileConfig }) {
  return (
    <section id="home" className="relative overflow-hidden pb-12 pt-10 sm:pb-16 sm:pt-14">
      <div aria-hidden="true" className="pointer-events-none absolute -top-32 left-1/2 h-80 w-[36rem] -translate-x-1/2 rounded-full bg-[#8B5CF6]/15 blur-[110px]" />
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Hero Column */}
          <div className="min-w-0 lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-wrap items-center gap-3"
            >
              <TypingRoles />
              <span className="text-slate-600">&bull;</span>
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-slate-300">
                {profile.location}
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
              className="text-gradient-violet mt-3 text-5xl font-bold tracking-tight sm:text-6xl lg:text-[5rem] lg:leading-[1.02]"
            >
              {profile.fullName}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="mt-2 font-mono text-xs text-[#A78BFA] sm:text-sm"
            >
              {profile.roleTitle}
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="mt-5 max-w-2xl text-2xl font-semibold leading-snug text-[#F5F5F5] sm:text-3xl"
            >
              {profile.heroHeadline}
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base"
            >
              {profile.tagline}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 flex flex-wrap items-center gap-3"
            >
              <motion.a
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.18 }}
                href="#projects"
                className="inline-flex items-center gap-2 rounded-lg bg-[#8B5CF6] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_24px_-8px_rgba(139,92,246,0.7)] transition-colors hover:bg-[#7C3AED]"
              >
                Explore My Work
                <ArrowRight className="h-4 w-4" />
              </motion.a>

              <motion.a
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.18 }}
                href={profile.resumeUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-[#151515] px-5 py-2.5 text-sm font-semibold text-[#F5F5F5] transition-colors hover:border-[#8B5CF6]"
              >
                <FileText className="h-4 w-4 text-[#A78BFA]" />
                Download Resume
              </motion.a>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.45, delay: 0.36 }}
              className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-800/80 pt-4 text-xs text-slate-300"
            >
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 font-mono transition-colors hover:text-[#A78BFA]"
              >
                <GitHubIcon className="h-3.5 w-3.5 text-[#8B5CF6]" />
                github.com/AtulCoder09
              </a>
              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 font-mono transition-colors hover:text-[#A78BFA]"
              >
                <LinkedInIcon className="h-3.5 w-3.5 text-[#A78BFA]" />
                linkedin.com/in/atulkankal09
              </a>
            </motion.div>
          </div>

          {/* Right: asymmetric bento of result tiles */}
          <div className="grid min-w-0 grid-cols-2 gap-3 lg:col-span-5">
            {RESULT_CARDS.map((card, idx) => {
              const Icon = card.icon;
              const large = idx === 0;
              return (
                <motion.article
                  key={card.code}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.45,
                    delay: 0.14 + idx * 0.08,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  whileHover={{ y: -3 }}
                  className={`surface-card rounded-2xl p-5 ${large ? 'col-span-2' : 'col-span-1'}`}
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-[#0A0A0A] text-[#A78BFA]">
                    <Icon className="h-4 w-4" />
                  </span>
                  <p className="mt-4 font-mono text-[11px] text-[#8B5CF6]">RESULT // {card.code}</p>
                  <h2
                    className={`mt-1 font-bold leading-tight text-[#F5F5F5] ${
                      large ? 'text-2xl sm:text-3xl' : 'text-base sm:text-lg'
                    }`}
                  >
                    {card.prefix}
                    <CountUpNumber target={card.countTarget} />
                    {card.suffix}
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">{card.detail}</p>
                  <p className="mt-3 font-mono text-[11px] text-[#A78BFA]">{card.tools}</p>
                </motion.article>
              );
            })}

            <motion.article
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.38, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -3 }}
              className="surface-card col-span-2 flex items-center justify-between gap-4 rounded-2xl border-[#8B5CF6]/30 bg-[#8B5CF6]/10 p-5"
            >
              <div>
                <p className="font-mono text-[11px] text-[#A78BFA]">RESULT // 04</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">
                  SQL-to-BI KPI parity across priority metrics.
                </p>
              </div>
              <p className="text-4xl font-bold text-[#F5F5F5]">&plusmn;0.1</p>
            </motion.article>
          </div>
        </div>
      </div>
    </section>
  );
}
