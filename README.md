# Shubham Kushvanshi — portfolio

https://shubhamkushvanshi.vercel.app

Personal portfolio: a multi-page React site (Home, Projects, Experience, Skills, About, Resume, Contact) with a
three.js glass-orb background, five colour themes, deep-linkable project dialogs and a small serverless contact endpoint.

- **Stack:** Vite, React 18, TypeScript, Tailwind CSS, Radix Dialog, three.js, Simple Icons (CC0 brand logos). Fonts are self-hosted via Fontsource.
- **Hosting:** Vercel (static build + one function in `api/`). No other backend.
- **Size:** ~107 KB gzipped JavaScript up front (including the logo artwork); the 3D scene (~133 KB) loads separately once the page is idle.

### How the effects work

- **3D background** (`src/components/scene/orb-scene.ts`): plain three.js, lazy-loaded after the page is idle, with
  tech logos orbiting the glass orb on three tilted rings. It follows the active theme's `--orb-*` colours, reacts to the
  pointer, pauses when the tab is hidden, compiles shaders asynchronously and renders a still frame for reduced-motion
  users. It only starts on a hardware GPU (checked via WebGPU and the WebGL renderer string); software WebGL gets the CSS
  orb, which has its own CSS logo orbit (`Background.tsx`).
- **Home is one screen** on laptops/desktops (hero, orb, slim project strip — no footer, no scrolling); phones stack
  and scroll, with space reserved above the text for the orb.
- **Lite mode** (⚡ button): turns off WebGL and looping animations; saved per visitor. It's on by default for
  reduced-motion users and low-memory/low-core devices. Phones get the CSS orb by default; the ⚡ toggle opts into 3D.
- **Themes** (palette button): Paper, Ink, VisionOS, Cyber Neon, Dark Matte — defined in `src/index.css`
  (`[data-theme="…"]`) and listed in `src/lib/theme.ts`. Every theme's text colours pass WCAG AA.
- **Motion:** looping project showcase and tech strips (CSS, pause on hover/focus), scroll reveals, count-up numbers,
  magnetic buttons, page transitions — all disabled under `prefers-reduced-motion`.

## Run it

```sh
npm ci
npm run dev        # http://localhost:8080 (the contact form needs `vercel dev` to reach /api)
npm test           # unit + component tests (Vitest, Testing Library)
npm run lint
npm run typecheck
npm run build      # outputs dist/
```

## Updating content

Almost everything you'd want to change lives in two files:

| What | Where |
| --- | --- |
| Name, title, headline, email, links, headline numbers, experience, skills, education, certifications | `src/data/profile.ts` |
| Featured projects, case studies, smaller experiments (the first entries also feed the home showcase) | `src/data/projects.ts` |
| Navigation items | `src/data/nav.ts` |
| Tech logos (which name maps to which logo; the logos that orbit the orb) | `src/data/tech.ts` |
| Page title, description, social preview text | `index.html` (keep in sync with `profile.ts`) |

**Replacing the resume:** overwrite `public/Shubham_Kushvanshi_Resume.pdf` with the new PDF, keeping the same file name, so every
button and old link keeps working. If you rename it, update `profile.resume` in `src/data/profile.ts` and the `vercel.json` header rule.

**Adding a project screenshot:** capture the real app at 1280×800. Save it as WebP in `public/shots/<slug>/` with
a 640px-wide copy named `<name>-640.webp`, then add it to that project's `shots` array with width/height and alt text.
Only use real screenshots. Internal employer systems use the illustrative diagrams in `src/components/Diagram.tsx` instead.

**Content rules:** employer work only states what the resume already says publicly. No internal screenshots,
hostnames, data or repo links. Outcomes must be things you can back up.

**Social preview image:** `public/og-image.png` (1200×630). Regenerate it if the headline or title changes.

## Contact form

`api/contact.ts` validates input, escapes HTML, drops bot submissions (honeypot + minimum fill time), rate-limits per
IP (best effort), and sends mail through [Resend](https://resend.com). Set these in Vercel → Project → Settings →
Environment Variables:

| Variable | Required | Notes |
| --- | --- | --- |
| `RESEND_API_KEY` | yes | Server-side only. Never prefix with `VITE_`. |
| `CONTACT_TO_EMAIL` | yes | Where messages arrive. |
| `CONTACT_FROM_EMAIL` | no | A sender on a domain verified in Resend. Without one, Resend's test sender only delivers to the Resend account owner's address. |
| `ALLOWED_ORIGINS` | no | Extra origins (comma-separated), e.g. a custom domain. |

If these aren't set, the endpoint returns 503 and the form offers a pre-filled `mailto:` link instead, so messages are never lost.

## Deploying

`vercel.json` sets the build (`npm run build` → `dist`), rewrites for every page and `/projects/:slug`, security
headers (CSP, HSTS, same-origin framing so the Resume page can preview the PDF, etc.) and caching. Unknown paths get
`public/404.html`.

Live at **https://shubhamkushvanshi.vercel.app** (Vercel project `shubhamkushvanshi`).

Vercel is connected to this repository: every push to `main` deploys to production, and every other
branch or pull request gets its own preview URL. To deploy by hand instead:

```sh
npx vercel           # preview deployment
npx vercel --prod    # production
```
