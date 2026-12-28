import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

/**
 * Soft violet glow that follows the pointer.
 * Desktop only: skipped for touch devices and for users who prefer reduced motion.
 */
export function CursorGlow() {
  const ref = useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (prefersReduced) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    const el = ref.current;
    if (!el) return;

    let frame = 0;
    const handleMove = (event: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        el.style.opacity = '1';
        el.style.transform = `translate3d(${event.clientX - 200}px, ${event.clientY - 200}px, 0)`;
      });
    };
    const handleLeave = () => {
      el.style.opacity = '0';
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    document.addEventListener('pointerleave', handleLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', handleMove);
      document.removeEventListener('pointerleave', handleLeave);
    };
  }, [prefersReduced]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-0 h-[400px] w-[400px] rounded-full opacity-0 transition-opacity duration-300"
      style={{
        background: 'radial-gradient(circle, rgba(139,92,246,0.13) 0%, transparent 65%)',
        willChange: 'transform',
      }}
    />
  );
}
