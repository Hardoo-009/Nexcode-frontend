import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';

export default function NumberTicker({
  value,
  decimals = 0,
  duration = 520,
  suffix = '',
  className = '',
}) {
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = useState(value);
  const prevValueRef = useRef(value);

  useEffect(() => {
    if (prefersReduced) {
      prevValueRef.current = value;
      return undefined;
    }

    const from = prevValueRef.current;
    const to = value;
    if (from === to) return undefined;

    let frameId = 0;
    const start = performance.now();

    const step = (now) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / duration);
      // Exponential ease-out
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const current = from + (to - from) * eased;
      setDisplay(current);
      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      } else {
        prevValueRef.current = to;
      }
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [value, duration, prefersReduced]);

  const shownValue = prefersReduced ? value : display;
  const formatted =
    decimals > 0 ? shownValue.toFixed(decimals) : Math.round(shownValue).toString();

  return (
    <span className={`tabular-nums ${className}`}>
      {formatted}
      {suffix}
    </span>
  );
}
