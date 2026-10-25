import { useEffect, useState } from "react";
import { Download, Menu, X, Zap, ZapOff } from "lucide-react";
import Link from "@/components/Link";
import ThemeMenu from "@/components/ThemeMenu";
import { profile } from "@/data/profile";
import { useEffects } from "@/lib/performance";
import { nav } from "@/data/nav";
import { useRouter } from "@/lib/route";
import type { ThemeId } from "@/lib/theme";
import { cn } from "@/lib/utils";

interface Props {
  theme: ThemeId;
  onThemeChange: (theme: ThemeId) => void;
}

export default function Header({ theme, onThemeChange }: Props) {
  const { route } = useRouter();
  const { lite, toggle } = useEffects();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const active = route.kind === "page" ? route.page : null;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [active]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    // The menu covers the page, so stop the page behind it from scrolling.
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = previous;
    };
  }, [open]);

  const effectsLabel = lite ? "Turn on 3D and animations" : "Switch to lite mode: no 3D or animations";

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-40 border-b transition-[background-color,border-color] duration-300",
          scrolled || open ? "border-rule bg-paper/75 backdrop-blur-xl" : "border-transparent bg-transparent",
        )}
      >
        <div className="page-x flex h-16 items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="grid h-8 w-8 place-items-center rounded-lg bg-ink font-serif text-[0.95rem] text-paper shadow-[0_0_18px_-4px_rgb(var(--accent)/0.6)]"
            >
              SK
            </span>
            <span className="font-serif text-xl leading-none max-sm:sr-only">{profile.name}</span>
          </Link>

          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-0.5 rounded-full border border-rule bg-surface/50 p-1 backdrop-blur-md">
              {nav.map((item) => {
                const current = item.page === active;
                return (
                  <li key={item.page}>
                    <Link
                      to={item.href}
                      aria-current={current ? "page" : undefined}
                      className={cn(
                        "block rounded-full px-3.5 py-1.5 text-[0.92rem] transition-colors",
                        current ? "bg-ink text-paper" : "text-muted hover:text-ink",
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-1">
            <a
              href={profile.resume.href}
              download={profile.resume.fileName}
              className="mr-1 hidden min-h-10 items-center gap-2 rounded-full border border-ink/20 px-4 text-sm font-medium transition-colors hover:border-ink sm:inline-flex"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Resume
            </a>
            <button
              type="button"
              onClick={toggle}
              aria-pressed={!lite}
              aria-label={effectsLabel}
              title={effectsLabel}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-muted transition-colors hover:bg-ink/5 hover:text-ink"
            >
              {lite ? <ZapOff className="h-[18px] w-[18px]" aria-hidden="true" /> : <Zap className="h-[18px] w-[18px]" aria-hidden="true" />}
            </button>
            <ThemeMenu theme={theme} onChange={onThemeChange} />
            <button
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-ink/5 lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((value) => !value)}
            >
              {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>
        </div>

      </header>
        {/* Full-screen mobile menu: large numbered links, contact links at the bottom. */}
        <nav
          id="mobile-nav"
          aria-label="Main"
          hidden={!open}
          className="fixed inset-x-0 bottom-0 top-16 z-30 overflow-y-auto border-t border-rule bg-paper/95 backdrop-blur-xl lg:hidden"
        >
          <div className="page-x flex min-h-full flex-col py-6">
            <ul className="flex-1">
              {nav.map((item, index) => (
                <li key={item.page} className="menu-item border-b border-rule/70" style={{ "--i": index } as React.CSSProperties}>
                  <Link
                    to={item.href}
                    aria-current={item.page === active ? "page" : undefined}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-baseline gap-4 py-3.5 font-serif text-[2rem] leading-none tracking-tight transition-colors",
                      item.page === active ? "text-accent" : "hover:text-accent",
                    )}
                  >
                    <span className="w-7 font-mono text-xs text-muted">{String(index).padStart(2, "0")}</span>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-8 grid gap-2 text-sm">
              <a href={`mailto:${profile.email}`} className="break-all py-1 font-medium">
                {profile.email}
              </a>
              <div className="flex flex-wrap gap-x-5 gap-y-1 text-muted">
                <a href={profile.links.github} target="_blank" rel="noopener noreferrer" className="py-1 hover:text-ink">
                  GitHub ↗
                </a>
                <a href={profile.links.linkedin} target="_blank" rel="noopener noreferrer" className="py-1 hover:text-ink">
                  LinkedIn ↗
                </a>
                <a href={profile.resume.href} download={profile.resume.fileName} className="py-1 hover:text-ink">
                  Resume (PDF)
                </a>
              </div>
            </div>
          </div>
        </nav>
    </>
  );
}
