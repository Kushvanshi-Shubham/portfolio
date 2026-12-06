import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
import { RouterContext, pagePaths, scrollLock, scrollToSection, sectionId, useRouteState, type PageKey } from "@/lib/route";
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

// The sections of the one page, top to bottom.
const sections: PageKey[] = ["home", "projects", "experience", "skills", "about", "resume", "contact"];

export default function App() {
  const routeState = useRouteState();
  const { route, navigate } = routeState;
  const { theme, setTheme } = useTheme();
  const effects = useEffectsState();
  // True when a project dialog was opened by clicking inside the site, so closing can go "back".
  const openedInApp = useRef(false);

  const page = route.kind === "page" ? route.page : null;
  const slug = route.kind === "page" ? route.slug : undefined;
  const activeProject = slug ? getProject(slug) : undefined;
  const notFound = route.kind === "not-found" || (slug !== undefined && !activeProject);

  // The section on screen. Follows navigation right away, then scrolling.
  const [active, setActive] = useState<PageKey | null>(page);
  useEffect(() => setActive(page), [page]);

  // A link straight to a section ("/skills") opens the page scrolled to it.
  useEffect(() => {
    // The browser's own scroll restore would fight the jump to the linked section.
    if ("scrollRestoration" in window.history) window.history.scrollRestoration = "manual";
    if (!page || page === "home" || notFound) return;
    const jump = () => scrollToSection(page, { smooth: false });
    jump();
    window.addEventListener("load", jump, { once: true });
    return () => window.removeEventListener("load", jump);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Scroll spy: mark the section crossing the middle of the screen, and keep the URL in step with it.
  const slugRef = useRef(slug);
  slugRef.current = slug;
  useEffect(() => {
    if (notFound || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((entry) => entry.isIntersecting);
        if (!hit || performance.now() < scrollLock.until) return;
        const key = sections.find((section) => sectionId(section) === hit.target.id);
        if (!key) return;
        setActive(key);
        if (!slugRef.current && window.location.pathname !== pagePaths[key]) {
          window.history.replaceState(window.history.state, "", pagePaths[key]);
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    for (const section of sections) {
      const node = document.getElementById(sectionId(section));
      if (node) observer.observe(node);
    }
    return () => observer.disconnect();
  }, [notFound]);

  // It is one page now, so every section shares the homepage's canonical URL.
  useEffect(() => {
    if (notFound) return;
    document.querySelector('link[rel="canonical"]')?.setAttribute("href", `${profile.siteUrl}/`);
    document.querySelector('meta[property="og:url"]')?.setAttribute("content", `${profile.siteUrl}/`);
  }, [notFound]);

  useEffect(() => {
    document.title = notFound
      ? `Page not found · ${profile.name}`
      : activeProject
        ? `${activeProject.name} · ${profile.name}`
        : titles[active ?? "home"];
  }, [active, activeProject, notFound]);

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
      navigate("/projects", { replace: true, scroll: false });
    }
  }, [navigate]);

  const router = useMemo(() => ({ ...routeState, active }), [routeState, active]);

  const content = useMemo(() => {
    if (notFound) return <NotFound />;
    const body: Record<PageKey, React.ReactNode> = {
      home: <HomePage />,
      projects: <ProjectsPage onOpen={openProject} />,
      experience: <ExperiencePage />,
      skills: <SkillsPage />,
      about: <AboutPage />,
      resume: <ResumePage />,
      contact: <ContactPage />,
    };
    return sections.map((section) => (
      <section
        key={section}
        id={sectionId(section)}
        tabIndex={-1}
        aria-label={section === "home" ? "Introduction" : section[0].toUpperCase() + section.slice(1)}
        className="outline-none"
      >
        {body[section]}
      </section>
    ));
  }, [notFound, openProject]);

  return (
    <RouterContext.Provider value={router}>
      <EffectsContext.Provider value={effects}>
        <a
          href="#main"
          className="sr-only z-[60] rounded bg-ink px-4 py-2 text-paper focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
        <Background variant={notFound ? "ambient" : "hero"} />
        <Header theme={theme} onThemeChange={setTheme} />
        <main id="main" tabIndex={-1} className="page-enter min-h-[70vh] outline-none">
          {content}
        </main>
        <Footer />
        <BackToTop />
        {!notFound && <ProjectDialog project={activeProject} onClose={closeProject} onNavigate={openProject} />}
        {onVercel && (
          <>
            <Analytics />
            <SpeedInsights route={notFound ? "/404" : "/"} />
          </>
        )}
      </EffectsContext.Provider>
    </RouterContext.Provider>
  );
}
