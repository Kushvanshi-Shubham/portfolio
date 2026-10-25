import { useEffect, useId, useRef, useState } from "react";
import { Check, Palette } from "lucide-react";
import { themes, type ThemeId } from "@/lib/theme";
import { cn } from "@/lib/utils";

/**
 * Theme picker: a disclosure button with a native radio group inside, so arrow keys,
 * screen readers and form semantics work without extra libraries.
 */
export default function ThemeMenu({ theme, onChange }: { theme: ThemeId; onChange: (theme: ThemeId) => void }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    root.current?.querySelector<HTMLInputElement>("input:checked")?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  return (
    <div ref={root} className="relative">
      <button
        ref={button}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={id}
        aria-label="Change colour theme"
        title="Change colour theme"
        className={cn(
          "inline-flex h-10 w-10 items-center justify-center rounded-full text-muted transition-colors hover:bg-ink/5 hover:text-ink",
          open && "bg-ink/5 text-ink",
        )}
      >
        <Palette className="h-[18px] w-[18px]" aria-hidden="true" />
      </button>

      <div id={id} hidden={!open} className="menu-content glass absolute right-0 top-12 z-50 w-64 p-1.5 shadow-xl" data-state={open ? "open" : "closed"}>
        <fieldset>
          <legend className="px-2.5 pb-1.5 pt-1 font-mono text-[0.68rem] uppercase tracking-[0.14em] text-muted">Theme</legend>
          {themes.map((item) => (
            <label
              key={item.id}
              className="flex cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2 text-sm transition-colors hover:bg-ink/[0.07] has-[:focus-visible]:bg-ink/[0.07] has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent"
            >
              <input
                type="radio"
                name={`${id}-theme`}
                value={item.id}
                checked={theme === item.id}
                onChange={() => onChange(item.id)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    setOpen(false);
                    button.current?.focus();
                  }
                }}
                className="sr-only"
              />
              <span
                aria-hidden="true"
                className="h-6 w-6 shrink-0 rounded-full border border-rule"
                style={{ background: `linear-gradient(135deg, ${item.swatch[0]} 50%, ${item.swatch[1]} 50%)` }}
              />
              <span className="flex-1">
                <span className="block font-medium leading-tight">{item.label}</span>
                <span className="block text-xs text-muted">{item.description}</span>
              </span>
              {theme === item.id && <Check className="h-4 w-4 text-accent" aria-hidden="true" />}
            </label>
          ))}
        </fieldset>
      </div>
    </div>
  );
}
