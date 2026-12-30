import { useCallback, useEffect, useRef, type PointerEvent, type ReactNode } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  spotlight?: boolean;
  tilt?: boolean;
  reveal?: boolean;
  delay?: number;
  as?: 'div' | 'article';
}

const DESKTOP_POINTER_QUERY = '(hover: hover) and (pointer: fine) and (min-width: 1024px)';

export function SpotlightCard({
  children,
  className = '',
  spotlight = true,
  tilt = false,
  reveal = false,
  delay = 0,
  as = 'div',
}: SpotlightCardProps) {
  const prefersReduced = useReducedMotion();
  const cardRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number>(0);

  const rotateXRaw = useMotionValue(0);
  const rotateYRaw = useMotionValue(0);
  const rotateX = useSpring(rotateXRaw, { stiffness: 260, damping: 24, mass: 0.4 });
  const rotateY = useSpring(rotateYRaw, { stiffness: 260, damping: 24, mass: 0.4 });

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handlePointerMove = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (prefersReduced || (!spotlight && !tilt)) return;
      if (typeof window === 'undefined' || !window.matchMedia(DESKTOP_POINTER_QUERY).matches) {
        return;
      }

      const el = cardRef.current;
      if (!el) return;

      const clientX = event.clientX;
      const clientY = event.clientY;

      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect();
        const x = clientX - rect.left;
        const y = clientY - rect.top;

        if (spotlight) {
          el.style.setProperty('--spot-x', `${x}px`);
          el.style.setProperty('--spot-y', `${y}px`);
        }

        if (tilt && rect.width > 0 && rect.height > 0) {
          const px = x / rect.width - 0.5;
          const py = y / rect.height - 0.5;
          rotateYRaw.set(px * 7);
          rotateXRaw.set(-py * 7);
        }
      });
    },
    [prefersReduced, rotateXRaw, rotateYRaw, spotlight, tilt],
  );

  const handlePointerLeave = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rotateXRaw.set(0);
    rotateYRaw.set(0);
  }, [rotateXRaw, rotateYRaw]);

  const MotionTag = as === 'article' ? motion.article : motion.div;
  const useTilt = tilt && !prefersReduced;

  return (
    <MotionTag
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      initial={reveal ? { opacity: 0, y: 16 } : undefined}
      whileInView={reveal ? { opacity: 1, y: 0 } : undefined}
      viewport={reveal ? { once: true, amount: 0.15 } : undefined}
      transition={
        reveal
          ? { duration: 0.4, delay: Math.min(delay, 0.3), ease: [0.22, 1, 0.36, 1] }
          : undefined
      }
      style={
        useTilt
          ? {
              rotateX,
              rotateY,
              transformPerspective: 1000,
              transformStyle: 'preserve-3d',
            }
          : undefined
      }
      className={`bento-card ${spotlight ? 'bento-spotlight' : ''} ${className}`}
    >
      {children}
    </MotionTag>
  );
}
