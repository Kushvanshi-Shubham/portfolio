import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

/**
 * Small client-side router for a one-page site. Every section still has its own URL
 * ("/experience", "/skills", ...) so it can be shared and refreshed: opening one scrolls the
 * single page to that section. "/projects/:slug" opens that project's dialog over the page.
 */
export const pages = ["home", "projects", "experience", "skills", "about", "resume", "contact"] as const;
export type PageKey = (typeof pages)[number];

export const pagePaths: Record<PageKey, string> = {
  home: "/",
  projects: "/projects",
  experience: "/experience",
  skills: "/skills",
  about: "/about",
  resume: "/resume",
  contact: "/contact",
};

export type Route = { kind: "page"; page: PageKey; slug?: string } | { kind: "not-found" };

export function parsePath(pathname: string): Route {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (path === "/" || path === "/index.html") return { kind: "page", page: "home" };
  for (const page of pages) {
    if (page !== "home" && path === pagePaths[page]) return { kind: "page", page };
  }
  const match = /^\/projects\/([a-z0-9-]+)$/.exec(path);
  if (match) return { kind: "page", page: "projects", slug: match[1] };
  return { kind: "not-found" };
}

/** Only same-origin, single-slash paths are navigable. */
export function isInternalPath(to: string) {
  return to.startsWith("/") && !to.startsWith("//");
}

/** The element id of each section on the one page. */
export const sectionId = (page: PageKey) => `section-${page}`;

function prefersReducedMotion() {
  return Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
}

/**
 * Scrolls the one page to a section. `focus` moves keyboard and screen-reader focus there too,
 * for when someone picked it from the menu.
 */
/** While a menu jump is scrolling, the scroll spy holds still so the menu doesn't flicker through sections. */
export const scrollLock = { until: 0, page: null as PageKey | null };

const INSTANT = "instant" as ScrollBehavior;

function sectionTop(page: PageKey) {
  const target = page === "home" ? null : document.getElementById(sectionId(page));
  if (!target) return 0;
  const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  return Math.max(0, target.getBoundingClientRect().top + window.scrollY - padding);
}

export function scrollToSection(page: PageKey, { smooth = true, focus = false } = {}) {
  const target = document.getElementById(sectionId(page));
  if (focus) (target ?? document.getElementById("main"))?.focus({ preventScroll: true });
  const top = sectionTop(page);
  if (!smooth || prefersReducedMotion()) return window.scrollTo({ top, behavior: INSTANT });

  scrollLock.until = performance.now() + 1500;
  scrollLock.page = page;
  // Long jumps snap most of the way, then glide the last stretch, so they feel smooth but never crawl.
  const glide = window.innerHeight * 0.6;
  const distance = top - window.scrollY;
  if (Math.abs(distance) > glide * 2) window.scrollTo({ top: top - Math.sign(distance) * glide, behavior: INSTANT });
  window.scrollTo({ top, behavior: "smooth" });
  // Some embedded browsers barely animate smooth scrolling: make sure we land.
  window.setTimeout(() => {
    const finalTop = sectionTop(page);
    if (Math.abs(window.scrollY - finalTop) > 4) window.scrollTo({ top: finalTop, behavior: INSTANT });
  }, 900);
}

export function useRouteState() {
  const [route, setRoute] = useState<Route>(() => parsePath(window.location.pathname));
  const current = useRef(route);
  current.current = route;

  useEffect(() => {
    const onPop = () => {
      const previous = current.current;
      const next = parsePath(window.location.pathname);
      setRoute(next);
      // Back/forward between sections scrolls; opening or closing a project dialog doesn't.
      const dialogChange = (previous.kind === "page" && previous.slug) || (next.kind === "page" && next.slug);
      if (next.kind === "page" && !dialogChange) window.setTimeout(() => scrollToSection(next.page), 0);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const navigate = useCallback((to: string, options: { replace?: boolean; scroll?: boolean } = {}) => {
    if (!isInternalPath(to)) return;
    const [path] = to.split("#");
    const state = { internal: true };
    if (options.replace) window.history.replaceState(state, "", path);
    else window.history.pushState(state, "", path);
    const next = parsePath(path);
    setRoute(next);
    if (next.kind === "page" && !next.slug && options.scroll !== false) {
      window.setTimeout(() => scrollToSection(next.page, { focus: true }), 0);
    }
  }, []);

  return { route, navigate };
}

interface RouterValue {
  route: Route;
  navigate: (to: string, options?: { replace?: boolean; scroll?: boolean }) => void;
  /** The section currently on screen (follows scrolling). */
  active: PageKey | null;
}

export const RouterContext = createContext<RouterValue | null>(null);

export function useRouter() {
  const value = useContext(RouterContext);
  if (!value) throw new Error("useRouter must be used inside RouterContext");
  return value;
}
