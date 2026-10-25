import { useEffect, useRef } from "react";
import { useEffects } from "@/lib/performance";

/**
 * Pulls an element slightly towards the pointer while it hovers nearby.
 * Off for touch screens, reduced motion and lite mode.
 */
export function useMagnetic<T extends HTMLElement>(strength = 0.3) {
  const ref = useRef<T>(null);
  const { lite } = useEffects();

  useEffect(() => {
    const node = ref.current;
    if (!node || lite) return;
    if (!window.matchMedia?.("(pointer: fine)").matches) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const onMove = (event: PointerEvent) => {
      const rect = node.getBoundingClientRect();
      const x = event.clientX - (rect.left + rect.width / 2);
      const y = event.clientY - (rect.top + rect.height / 2);
      node.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
    };
    const onLeave = () => {
      node.style.transform = "";
    };
    node.style.transition = "transform 250ms cubic-bezier(0.2, 0.8, 0.2, 1)";
    node.addEventListener("pointermove", onMove);
    node.addEventListener("pointerleave", onLeave);
    return () => {
      node.removeEventListener("pointermove", onMove);
      node.removeEventListener("pointerleave", onLeave);
      node.style.transform = "";
    };
  }, [lite, strength]);

  return ref;
}
