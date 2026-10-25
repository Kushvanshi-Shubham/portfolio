import { useEffect, useRef, useState, type ElementType } from "react";

interface Props {
  as?: ElementType;
  delay?: number;
  className?: string;
  children: React.ReactNode;
}

/**
 * Fades content up as it scrolls into view. If IntersectionObserver isn't available the
 * content is simply shown, and reduced-motion users get no movement (see index.css).
 */
export default function Reveal({ as: Tag = "div", delay = 0, className, children }: Props) {
  const ref = useRef<HTMLElement>(null);
  const [state, setState] = useState<"hidden" | "shown">(() => (typeof IntersectionObserver === "undefined" ? "shown" : "hidden"));

  useEffect(() => {
    const node = ref.current;
    if (!node || state === "shown") return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setState("shown");
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [state]);

  return (
    <Tag ref={ref} data-reveal={state} className={className} style={{ "--reveal-delay": `${delay}ms` } as React.CSSProperties}>
      {children}
    </Tag>
  );
}
