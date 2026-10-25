import { createContext, useCallback, useContext, useEffect, useState } from "react";

const KEY = "effects";

/** Reduced motion, or a device that's likely to struggle with WebGL. */
function defaultLite(): boolean {
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return true;
  const cores = navigator.hardwareConcurrency || 4;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory || 4;
  return cores < 4 || memory < 4;
}

function stored(): boolean | null {
  try {
    const value = localStorage.getItem(KEY);
    return value === "lite" ? true : value === "full" ? false : null;
  } catch {
    return null;
  }
}

/** "Lite" mode turns off the 3D scene and looping animations. Users can toggle it from the header. */
export function useEffectsState() {
  const [lite, setLite] = useState<boolean>(() => stored() ?? defaultLite());

  useEffect(() => {
    document.documentElement.dataset.effects = lite ? "lite" : "full";
  }, [lite]);

  const toggle = useCallback(() => {
    setLite((current) => {
      const next = !current;
      try {
        localStorage.setItem(KEY, next ? "lite" : "full");
      } catch {
        // Not persisted; still applies for this visit.
      }
      return next;
    });
  }, []);

  return { lite, toggle };
}

export const EffectsContext = createContext<{ lite: boolean; toggle: () => void }>({ lite: true, toggle: () => {} });

export const useEffects = () => useContext(EffectsContext);
