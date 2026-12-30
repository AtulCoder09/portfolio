import { useEffect, useRef, useState } from 'react';
import { animate, useInView, useReducedMotion } from 'framer-motion';

interface CountUpValueProps {
  target: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
}

export function CountUpValue({
  target,
  decimals = 0,
  prefix = '',
  suffix = '',
}: CountUpValueProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const isInView = useInView(ref, { once: true, amount: 0.4 });
  const prefersReduced = useReducedMotion();
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!isInView || prefersReduced) return;

    const controls = animate(0, target, {
      duration: 0.5,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setValue(latest),
      onComplete: () => setValue(target),
    });

    return () => controls.stop();
  }, [isInView, prefersReduced, target]);

  const current = prefersReduced ? target : value;
  const formatted =
    decimals > 0
      ? current.toFixed(decimals)
      : Math.round(current).toLocaleString('en-US');

  return (
    <span ref={ref}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}
