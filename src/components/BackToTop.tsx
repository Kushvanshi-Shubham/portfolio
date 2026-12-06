import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { cn } from "@/lib/utils";

/** Floating "back to top" button: appears when you scroll back up after going at least a screen down. */
export default function BackToTop() {
  const [show, setShow] = useState(false);

  // Shown only while scrolling back up (or at the very end), so it never sits on top of text you're reading.
  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const atEnd = window.innerHeight + y >= document.documentElement.scrollHeight - 160;
      if (Math.abs(y - lastY) > 4 || atEnd) setShow(y > window.innerHeight && (y < lastY || atEnd));
      lastY = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <button
      type="button"
      onClick={() => {
        window.scrollTo({ top: 0 });
        document.getElementById("main")?.focus({ preventScroll: true });
      }}
      aria-label="Back to top"
      tabIndex={show ? 0 : -1}
      aria-hidden={!show}
      className={cn(
        "glass fixed bottom-5 right-5 z-30 grid h-12 w-12 place-items-center !rounded-full shadow-lg transition-[opacity,transform] duration-300 hover:border-accent/60 hover:text-accent",
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0",
      )}
    >
      <ArrowUp className="h-5 w-5" aria-hidden="true" />
    </button>
  );
}
