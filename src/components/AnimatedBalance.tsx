import { useEffect, useRef, useState } from 'react';
import { formatCurrency } from '../utils/format';

interface AnimatedBalanceProps {
  value: number;
  className?: string;
}

export function AnimatedBalance({ value, className = '' }: AnimatedBalanceProps) {
  const [displayValue, setDisplayValue] = useState<number>(value);
  const previousValueRef = useRef<number>(value);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    const startValue = previousValueRef.current;
    const targetValue = value;
    previousValueRef.current = targetValue;

    if (Math.abs(targetValue - startValue) < 0.005) {
      setDisplayValue(targetValue);
      return;
    }

    const duration = 460;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = startValue + (targetValue - startValue) * eased;
      setDisplayValue(current);

      if (progress < 1) {
        frameRef.current = requestAnimationFrame(step);
      } else {
        setDisplayValue(targetValue);
      }
    };

    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
    }
    frameRef.current = requestAnimationFrame(step);

    return () => {
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
      }
    };
  }, [value]);

  const formatted = formatCurrency(displayValue);
  const [whole, cents] = formatted.split('.');

  return (
    <span className={`tabular-nums-strict inline-flex items-baseline tracking-tight ${className}`}>
      <span>{whole}</span>
      {cents !== undefined && (
        <span className="text-[0.68em] font-semibold text-blue-100/80">.{cents}</span>
      )}
    </span>
  );
}
