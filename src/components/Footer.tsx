import { nav } from "@/data/nav";
import Link from "@/components/Link";
import { profile } from "@/data/profile";

const strip = ["Data platform", "SAP → Snowflake", "BI reports", "React · TypeScript · Supabase", "Internal apps", "Building Kliptos", "Gurugram, India"];

export default function Footer() {
  return (
    <footer className="border-t border-rule bg-paper/60 pb-10 backdrop-blur-md">
      {/* Decorative loop strip; the same facts are on the pages themselves. */}
      <div aria-hidden="true" className="marquee overflow-hidden border-b border-rule py-3">
        <p className="marquee-track flex w-max font-mono text-xs uppercase tracking-[0.18em] text-muted" style={{ "--marquee-duration": "45s" } as React.CSSProperties}>
          {[0, 1].map((copy) => (
            <span key={copy} className="flex shrink-0">
              {strip.map((item) => (
                <span key={item} className="flex items-center">
                  <span className="px-5">{item}</span>
                  <span className="text-accent">✦</span>
                </span>
              ))}
            </span>
          ))}
        </p>
      </div>
      <div className="page-x mt-10 flex flex-col gap-6 text-sm text-muted md:flex-row md:items-center md:justify-between">
        <p>
          © {new Date().getFullYear()} {profile.name}
        </p>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-5 gap-y-1">
            {nav.map((item) => (
              <li key={item.page}>
                <Link to={item.href} className="inline-block py-1 hover:text-ink">
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <a href={profile.links.github} target="_blank" rel="noopener noreferrer" className="inline-block py-1 hover:text-ink">
                GitHub
              </a>
            </li>
            <li>
              <a href={profile.links.linkedin} target="_blank" rel="noopener noreferrer" className="inline-block py-1 hover:text-ink">
                LinkedIn
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
