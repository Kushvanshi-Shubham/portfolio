import { useCallback, useEffect, useMemo, useRef } from "react";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";
import Background from "@/components/Background";
import BackToTop from "@/components/BackToTop";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import NotFound from "@/components/NotFound";
import ProjectDialog from "@/components/ProjectDialog";
import { getProject } from "@/data/projects";
import { profile } from "@/data/profile";
import { EffectsContext, useEffectsState } from "@/lib/performance";
import { RouterContext, pagePaths, useRouteState, type PageKey } from "@/lib/route";
import { useTheme } from "@/lib/theme";
import AboutPage from "@/pages/AboutPage";
import ContactPage from "@/pages/ContactPage";
import ExperiencePage from "@/pages/ExperiencePage";
import HomePage from "@/pages/HomePage";
import ProjectsPage from "@/pages/ProjectsPage";
import ResumePage from "@/pages/ResumePage";
import SkillsPage from "@/pages/SkillsPage";

// Vercel Web Analytics + Speed Insights (cookieless) run only on the deployed site, not locally or in tests.
const onVercel = import.meta.env.PROD && typeof window !== "undefined" && !/^(localhost|127\.0\.0\.1|\[::1\])$/.test(window.location.hostname);

const titles: Record<PageKey, string> = {
  home: `${profile.name} · ${profile.title}`,
  projects: `Projects · ${profile.name}`,
  experience: `Experience · ${profile.name}`,
  skills: `Skills · ${profile.name}`,
  about: `About · ${profile.name}`,
  resume: `Resume · ${profile.name}`,
  contact: `Contact · ${profile.name}`,
};

export default function App() {
  const router = useRouteState();
  const { route, navigate } = router;
  const { theme, setTheme } = useTheme();
  const effects = useEffectsState();
  // True when a project dialog was opened by clicking inside the site, so closing can go "back".
  const openedInApp = useRef(false);

  const page = route.kind === "page" ? route.page : null;
  const slug = route.kind === "page" ? route.slug : undefined;
  const activeProject = slug ? getProject(slug) : undefined;
  const notFound = route.kind === "not-found" || (slug !== undefined && !activeProject);

  // Scroll to the top when the page changes (not when a project dialog opens or closes).
  const lastPage = useRef(page);
  useEffect(() => {
    if (lastPage.current !== page && !window.location.hash) {
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      // Tell keyboard and screen-reader users the page changed by moving focus to the new content.
      document.getElementById("main")?.focus({ preventScroll: true });
    }
    lastPage.current = page;
  }, [page]);

  // Each page is its own canonical URL (index.html ships the homepage's).
  useEffect(() => {
    if (notFound) return;
    const path = page === "home" || !page ? "/" : slug ? `/projects/${slug}` : `/${page}`;
    const url = `${profile.siteUrl}${path}`;
    document.querySelector('link[rel="canonical"]')?.setAttribute("href", url);
    document.querySelector('meta[property="og:url"]')?.setAttribute("content", url);
  }, [page, slug, notFound]);

  useEffect(() => {
    document.title = notFound
      ? `Page not found · ${profile.name}`
      : activeProject
        ? `${activeProject.name} · ${profile.name}`
        : titles[page ?? "home"];
  }, [page, activeProject, notFound]);

  const openProject = useCallback(
    (next: string) => {
      openedInApp.current = true;
      navigate(`/projects/${next}`, { replace: Boolean(slug) });
    },
    [navigate, slug],
  );

  const closeProject = useCallback(() => {
    if (openedInApp.current && window.history.state?.internal) {
      openedInApp.current = false;
      window.history.back();
    } else {
      navigate("/projects", { replace: true });
    }
  }, [navigate]);

  const content = useMemo(() => {
    if (notFound) return <NotFound />;
    switch (page) {
      case "projects":
        return <ProjectsPage onOpen={openProject} />;
      case "experience":
        return <ExperiencePage />;
      case "skills":
        return <SkillsPage />;
      case "about":
        return <AboutPage />;
      case "resume":
        return <ResumePage />;
      case "contact":
        return <ContactPage />;
      default:
        return <HomePage />;
    }
  }, [page, notFound, openProject]);

  return (
    <RouterContext.Provider value={router}>
      <EffectsContext.Provider value={effects}>
        <a
          href="#main"
          className="sr-only z-[60] rounded bg-ink px-4 py-2 text-paper focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
        <Background variant={page === "home" && !notFound ? "hero" : "ambient"} />
        <Header theme={theme} onThemeChange={setTheme} />
        <main id="main" tabIndex={-1} key={notFound ? "404" : page} className="page-enter min-h-[70vh] outline-none">
          {content}
        </main>
        {page !== "home" && !notFound ? <Footer /> : null}
        {page !== "home" && <BackToTop />}
        {page === "projects" && <ProjectDialog project={activeProject} onClose={closeProject} onNavigate={openProject} />}
        {onVercel && (
          <>
            <Analytics />
            <SpeedInsights route={notFound ? "/404" : slug ? "/projects/[slug]" : pagePaths[page ?? "home"]} />
          </>
        )}
      </EffectsContext.Provider>
    </RouterContext.Provider>
  );
}
