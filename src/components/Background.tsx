import { useEffect, useRef, useState } from "react";
import type { OrbScene, OrbVariant } from "@/components/scene/orb-scene";
import TechIcon from "@/components/TechIcon";
import { orbitLogos } from "@/data/tech";
import { useEffects } from "@/lib/performance";
import { cn } from "@/lib/utils";

function webglSupported() {
  return typeof window !== "undefined" && "WebGLRenderingContext" in window;
}

interface GpuLike {
  requestAdapter(): Promise<{ isFallbackAdapter?: boolean; info?: { isFallbackAdapter?: boolean } } | null>;
}

/**
 * Asks WebGPU (cheap and async) whether a hardware GPU is available. Returns undefined when the
 * browser can't say; in that case the scene's own renderer check decides.
 */
async function hasHardwareGpu(): Promise<boolean | undefined> {
  const gpu = (navigator as Navigator & { gpu?: GpuLike }).gpu;
  if (!gpu) return undefined;
  try {
    const adapter = await gpu.requestAdapter();
    if (!adapter) return false;
    return !(adapter.info?.isFallbackAdapter ?? adapter.isFallbackAdapter ?? false);
  } catch {
    return undefined;
  }
}

function isPhone() {
  return window.matchMedia?.("(pointer: coarse)").matches && window.innerWidth < 768;
}

function explicitFull() {
  try {
    return localStorage.getItem("effects") === "full";
  } catch {
    return false;
  }
}

const whenIdle = (fn: () => void) => {
  const w = window as Window & { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number };
  if (w.requestIdleCallback) w.requestIdleCallback(fn, { timeout: 1500 });
  else window.setTimeout(fn, 400);
};

/**
 * Fixed background behind every page: a soft colour wash, a CSS orb that appears instantly,
 * and the WebGL glass orb (loaded after the page is idle) that fades in over it.
 */
export default function Background({ variant: requested }: { variant: OrbVariant }) {
  const { lite } = useEffects();
  // On the home page the orb sits beside the hero, then glides to the corner once you scroll past it.
  const [pastHero, setPastHero] = useState(false);
  useEffect(() => {
    if (requested !== "hero") return;
    const onScroll = () => setPastHero(window.scrollY > window.innerHeight * 0.5);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [requested]);
  const variant: OrbVariant = requested === "hero" && !pastHero ? "hero" : "ambient";
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<OrbScene | null>(null);
  const [ready, setReady] = useState(false);
  const [unsupported, setUnsupported] = useState(false);
  const variantRef = useRef(variant);
  variantRef.current = variant;

  // Phones get the CSS orb by default (WebGL costs battery and main-thread time there);
  // the 3D scene is one tap away via the effects toggle, which stores an explicit choice.
  const phoneDefault = isPhone() && !explicitFull();

  useEffect(() => {
    if (lite || phoneDefault || unsupported || !webglSupported()) return;
    let cancelled = false;

    whenIdle(async () => {
      if ((await hasHardwareGpu()) === false) {
        if (!cancelled) setUnsupported(true);
        return;
      }
      if (cancelled) return;
      import("@/components/scene/orb-scene")
        .then(({ createOrbScene }) => {
          if (cancelled || !canvasRef.current) return;
          const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
          const lowPower = window.matchMedia?.("(pointer: coarse)").matches || window.innerWidth < 768;
          const scene = createOrbScene(canvasRef.current, { still, lowPower, logos: orbitLogos, initialVariant: variantRef.current });
          sceneRef.current = scene;
          scene.ready.then(() => requestAnimationFrame(() => !cancelled && setReady(true)));
        })
        .catch(() => {
          // No hardware WebGL (or it failed to start): the CSS orb stays as the fallback.
          if (!cancelled) setUnsupported(true);
        });
    });

    const themeObserver = new MutationObserver(() => sceneRef.current?.applyColors());
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    return () => {
      cancelled = true;
      themeObserver.disconnect();
      sceneRef.current?.dispose();
      sceneRef.current = null;
      setReady(false);
    };
  }, [lite, phoneDefault, unsupported]);

  useEffect(() => {
    sceneRef.current?.setVariant(variant);
  }, [variant]);

  const hero = variant === "hero";

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div
        className="absolute inset-0 transition-opacity duration-700"
        style={{
          backgroundImage:
            "radial-gradient(60rem 40rem at 85% 10%, rgb(var(--orb-a) / 0.12), transparent 60%), radial-gradient(40rem 30rem at 0% 100%, rgb(var(--orb-c) / 0.08), transparent 60%)",
        }}
      />

      {/* CSS orb: instant, and the fallback for lite mode / no WebGL. */}
      <div
        className={cn(
          "absolute transition-[opacity,transform,top,right,width,height] duration-700",
          hero
            ? "right-[22vw] top-[calc(4rem+8vw)] h-[56vw] w-[56vw] sm:right-[-6vw] sm:top-[8vh] sm:h-[44vw] sm:w-[44vw] lg:right-[5vw] lg:top-[16vh] lg:h-[28vw] lg:w-[28vw]"
            : "right-[-12vw] top-[-5vh] h-[42vw] w-[42vw] opacity-50 lg:h-[22vw] lg:w-[22vw]",
          ready && "opacity-0",
        )}
      >
        <div
          className="orb-fallback absolute inset-0 rounded-full"
          style={{
            background:
              "radial-gradient(circle at 32% 30%, rgb(255 255 255 / 0.55) 0%, transparent 18%), radial-gradient(circle at 50% 50%, rgb(var(--orb-b) / 0.35) 0%, rgb(var(--orb-a) / 0.28) 45%, rgb(var(--orb-c) / 0.18) 68%, transparent 72%)",
            boxShadow: "0 0 120px 40px rgb(var(--orb-a) / 0.18), inset 0 0 80px rgb(var(--orb-b) / 0.3)",
          }}
        />
        <div className="absolute inset-[4%]" style={{ transform: "perspective(900px) rotateX(72deg)" }}>
          <div className="orb-ring h-full w-full rounded-full border-2 border-[rgb(var(--orb-b)/0.18)] border-t-[rgb(var(--orb-b)/0.6)]" />
        </div>
        {/* Tech logos orbiting the CSS orb on the home hero (the 3D scene draws its own). */}
        {hero && (
          <div className="logo-orbit absolute inset-[-12%]" style={{ containerType: "size" }}>
            {orbitLogos.slice(0, 8).map((logo, i, list) => (
              <span
                key={logo.title}
                className="absolute left-1/2 top-1/2"
                style={{ transform: `translate(-50%, -50%) rotate(${(360 / list.length) * i}deg) translateY(-50cqw) rotate(${(-360 / list.length) * i}deg)` }}
              >
                <span className="logo-orbit-item grid h-9 w-9 place-items-center rounded-full border border-rule bg-surface/80 shadow-[0_0_16px_-4px_rgb(var(--orb-a)/0.6)] backdrop-blur-sm sm:h-10 sm:w-10">
                  <TechIcon mark={logo} className="h-[18px] w-[18px] sm:h-5 sm:w-5" />
                </span>
              </span>
            ))}
          </div>
        )}
      </div>

      {!lite && !phoneDefault && !unsupported && (
        <canvas
          ref={canvasRef}
          className={cn("absolute inset-0 h-full w-full transition-opacity duration-1000", ready ? "opacity-100" : "opacity-0")}
        />
      )}
    </div>
  );
}
