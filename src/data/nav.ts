import type { PageKey } from "@/lib/route";

export const nav: { page: PageKey; href: string; label: string }[] = [
  { page: "home", href: "/", label: "Home" },
  { page: "projects", href: "/projects", label: "Projects" },
  { page: "experience", href: "/experience", label: "Experience" },
  { page: "skills", href: "/skills", label: "Skills" },
  { page: "about", href: "/about", label: "About" },
  { page: "resume", href: "/resume", label: "Resume" },
  { page: "contact", href: "/contact", label: "Contact" },
];

