import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "@/App";
import { projects } from "@/data/projects";
import { profile } from "@/data/profile";

beforeAll(() => {
  // jsdom lacks these browser APIs.
  window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
  Element.prototype.scrollIntoView ??= () => {};
  Element.prototype.scrollTo ??= () => {};
  window.scrollTo = () => {};
});

function visit(path: string) {
  window.history.replaceState(null, "", path);
  return render(<App />);
}

describe("pages", () => {
  it("renders the home page with primary actions", () => {
    visit("/");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/data pipelines/i);
    expect(screen.getByRole("link", { name: /view my work/i })).toHaveAttribute("href", "/projects");
    const resume = screen.getAllByRole("link", { name: /resume/i }).filter((link) => link.hasAttribute("download"));
    expect(resume.length).toBeGreaterThan(0);
    for (const link of resume) expect(link).toHaveAttribute("href", profile.resume.href);
  });

  it("is one scrolling page: every section in order, one h1, a footer, and a link to the current project", () => {
    visit("/");
    const ids = [...document.querySelectorAll("main > section")].map((section) => section.id);
    expect(ids).toEqual(["home", "projects", "experience", "skills", "about", "resume", "contact"].map((key) => `section-${key}`));
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getAllByRole("contentinfo").length).toBeGreaterThan(0);
    expect(screen.getByRole("link", { name: /now building\s*kliptos/i })).toHaveAttribute("href", "/projects/kliptos");
  });

  it("opens the full-screen mobile menu with numbered links and closes it on Escape", async () => {
    const user = userEvent.setup();
    visit("/");
    await user.click(screen.getByRole("button", { name: "Open menu" }));
    const menu = document.getElementById("mobile-nav")!;
    expect(menu).toBeVisible();
    expect(within(menu).getByRole("link", { name: /01\s*Projects/ })).toHaveAttribute("href", "/projects");
    expect(document.documentElement.style.overflow).toBe("hidden");
    await user.keyboard("{Escape}");
    expect(menu).not.toBeVisible();
    expect(document.documentElement.style.overflow).toBe("");
  });

  it("scrolls to a section from the menu and marks it as current", async () => {
    const user = userEvent.setup();
    visit("/");
    const nav = screen.getAllByRole("navigation", { name: "Main" })[0];
    await user.click(within(nav).getByRole("link", { name: "Skills" }));
    await waitFor(() => expect(document.activeElement?.id).toBe("section-skills"));
    expect(window.location.pathname).toBe("/skills");
    expect(within(nav).getByRole("link", { name: "Skills" })).toHaveAttribute("aria-current", "location");
    expect(document.title).toMatch(/^Skills/);
  });

  it.each([
    ["/experience", /Where I've worked/],
    ["/about", /A bit about me/],
    ["/resume", /Resume/],
    ["/contact", /Let's talk/],
    ["/projects", /Systems in daily use/],
  ])("loads %s directly", (path, heading) => {
    visit(path);
    expect(screen.getByRole("heading", { level: 2, name: heading })).toBeInTheDocument();
  });

  it("shows both roles at V2 Retail, newest first", () => {
    visit("/experience");
    const titles = screen.getAllByRole("heading", { level: 3 }).map((heading) => heading.textContent);
    const current = titles.indexOf("Software Developer, leading data engineering and internal apps");
    expect(current).toBeGreaterThanOrEqual(0);
    expect(current).toBeLessThan(titles.indexOf("Software Developer"));
    expect(titles.some((title) => title?.includes("Lead Data Engineer"))).toBe(false);
    expect(screen.getByText("Current")).toBeInTheDocument();
    expect(screen.getByText(/earlier in the role/i)).toBeInTheDocument();
  });

  it("points every section's canonical URL at the one page", () => {
    const link = document.createElement("link");
    link.rel = "canonical";
    document.head.appendChild(link);
    visit("/skills");
    expect(link.getAttribute("href")).toBe(`${profile.siteUrl}/`);
    link.remove();
  });

  it("opens external links safely", () => {
    visit("/contact");
    for (const link of document.querySelectorAll<HTMLAnchorElement>('a[target="_blank"]')) {
      expect(link.rel).toContain("noopener");
    }
  });

  it("shows a 404 view for unknown paths", () => {
    visit("/nope");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/doesn't exist/i);
  });

  it("switches colour theme from the theme menu", async () => {
    const user = userEvent.setup();
    visit("/");
    await user.click(screen.getByRole("button", { name: /change colour theme/i }));
    await user.click(await screen.findByRole("radio", { name: /cyber neon/i }));
    expect(document.documentElement.dataset.theme).toBe("neon");
    expect(document.documentElement).toHaveClass("dark");
  });

  it("toggles lite mode", async () => {
    const user = userEvent.setup();
    visit("/");
    const toggle = screen.getByRole("button", { name: /3D/i });
    const before = document.documentElement.dataset.effects;
    await user.click(toggle);
    expect(document.documentElement.dataset.effects).not.toBe(before);
  });
});

describe("project dialog", () => {
  it("opens from a card, updates the URL, and restores focus on Escape", async () => {
    const user = userEvent.setup();
    visit("/projects");
    const project = projects[0];
    const trigger = screen.getByRole("button", { name: project.name });

    await user.click(trigger);
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByRole("heading", { name: project.name })).toBeInTheDocument();
    expect(window.location.pathname).toBe(`/projects/${project.slug}`);
    expect(dialog.contains(document.activeElement)).toBe(true);

    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => expect(window.location.pathname).toBe("/projects"));
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it("keeps focus inside while tabbing", async () => {
    const user = userEvent.setup();
    visit("/projects");
    await user.click(screen.getByRole("button", { name: projects[0].name }));
    const dialog = await screen.findByRole("dialog");
    for (let i = 0; i < 15; i += 1) {
      await user.tab();
      expect(dialog.contains(document.activeElement)).toBe(true);
    }
  });

  it("opens directly from its URL and moves to the next project", async () => {
    const user = userEvent.setup();
    visit(`/projects/${projects[0].slug}`);
    await screen.findByRole("dialog");
    await user.click(screen.getByRole("button", { name: new RegExp(`next project: ${projects[1].name}`, "i") }));
    expect(await screen.findByRole("heading", { name: projects[1].name })).toBeInTheDocument();
    expect(window.location.pathname).toBe(`/projects/${projects[1].slug}`);
  });

  it("includes Kliptos", () => {
    visit("/projects/kliptos");
    expect(screen.getByRole("dialog")).toHaveTextContent(/Celery/);
  });

  it("treats unknown project slugs as not found", () => {
    visit("/projects/does-not-exist");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/doesn't exist/i);
  });
});

describe("contact form", () => {
  it("validates before sending", async () => {
    const user = userEvent.setup();
    const fetchSpy = vi.spyOn(window, "fetch");
    visit("/contact");
    await user.click(screen.getByRole("button", { name: /send message/i }));
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(screen.getByLabelText("Name")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("Name")).toHaveFocus();
    fetchSpy.mockRestore();
  });

  it("falls back to email when the form can't send", async () => {
    const user = userEvent.setup();
    const fetchSpy = vi.spyOn(window, "fetch").mockResolvedValue(new Response(JSON.stringify({ error: "x" }), { status: 503 }));
    visit("/contact");
    await user.type(screen.getByLabelText("Name"), "Asha");
    await user.type(screen.getByLabelText("Email"), "asha@example.com");
    await user.type(screen.getByLabelText("Message"), "Hello there, let's talk.");
    await act(async () => {
      await user.click(screen.getByRole("button", { name: /send message/i }));
    });
    const fallback = await screen.findByRole("link", { name: /email me directly/i });
    expect(decodeURIComponent(fallback.getAttribute("href")!)).toContain("Hello there, let's talk.");
    fetchSpy.mockRestore();
  });
});
