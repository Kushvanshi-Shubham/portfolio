import { createContext, useCallback, useContext, useEffect, useState } from "react";

/**
 * Small client-side router. Each page has its own URL so it can be shared and refreshed;
 * "/projects/:slug" shows the Projects page with that project's dialog open.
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

export function useRouteState() {
  const [route, setRoute] = useState<Route>(() => parsePath(window.location.pathname));

  useEffect(() => {
    const onPop = () => setRoute(parsePath(window.location.pathname));
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const navigate = useCallback((to: string, options: { replace?: boolean } = {}) => {
    if (!isInternalPath(to)) return;
    const [path, hash] = to.split("#");
    const state = { internal: true };
    if (options.replace) window.history.replaceState(state, "", to);
    else window.history.pushState(state, "", to);
    setRoute(parsePath(path));
    if (hash) requestAnimationFrame(() => document.getElementById(hash)?.scrollIntoView());
  }, []);

  return { route, navigate };
}

interface RouterValue {
  route: Route;
  navigate: (to: string, options?: { replace?: boolean }) => void;
}

export const RouterContext = createContext<RouterValue | null>(null);

export function useRouter() {
  const value = useContext(RouterContext);
  if (!value) throw new Error("useRouter must be used inside RouterContext");
  return value;
}
