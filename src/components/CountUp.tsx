import { useEffect, useRef, useState } from "react";

/**
 * Animates the number inside a label like "58M", "3.67M" or "200+" when it scrolls into view.
 * The final text is always what screen readers get, and what shows with reduced motion.
 */
export default function CountUp({ value, className }: { value: string; className?: string }) {
  const match = /^([\d.]+)(.*)$/.exec(value);
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    const node = ref.current;
    if (!node || !match || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const target = parseFloat(match[1]);
    const decimals = (match[1].split(".")[1] ?? "").length;
    const suffix = match[2];
    let frame = 0;

    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      const start = performance.now();
      const duration = 1200;
      const step = (now: number) => {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        setDisplay(`${(target * eased).toFixed(decimals)}${suffix}`);
        if (p < 1) frame = requestAnimationFrame(step);
      };
      setDisplay(`${(0).toFixed(decimals)}${suffix}`);
      frame = requestAnimationFrame(step);
    });
    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <span ref={ref} className={className}>
      <span aria-hidden="true">{display}</span>
      <span className="sr-only">{value}</span>
    </span>
  );
}
