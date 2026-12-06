// Project content for the "Work" section and the project dialog.
//
// Rules for editing:
// - Employer work (kind: "work") uses only what the resume already states publicly.
//   No internal screenshots, hostnames, data, or repository links.
// - Outcomes list only results that can be backed up. Leave the array empty otherwise.
// - Screenshots live in /public/projects/<slug>/ and must be real captures of the app.

export type DiagramKind = "pipeline" | "srm";

export interface Shot {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
}

export interface Project {
  slug: string;
  name: string;
  kind: "work" | "personal";
  /** Shown as the small label on cards, e.g. "V2 Retail · 2026" or "Personal · 2024". */
  context: string;
  /** What kind of thing it is, shown as a tag, e.g. "Data pipeline". */
  category: string;
  /** One sentence: what it is. */
  summary: string;
  /** Who it is for and what problem it solves. */
  problem: string;
  /** What Shubham did. */
  role: string;
  capabilities: string[];
  /** Technical decisions and notes worth a reviewer's time. */
  technical: string[];
  /** Verified outcomes only. */
  outcomes: string[];
  stack: string[];
  links?: { live?: string; source?: string; sourceLabel?: string };
  shots?: Shot[];
  diagram?: DiagramKind;
  /** Logos for small thumbnails when there's no screenshot; flow = draw arrows (data moves left to right). */
  thumb?: { items: string[]; flow?: boolean };
  /** Honest caveat shown in the dialog (e.g. backend asleep, learning project). */
  note?: string;
}

const workProjects: Project[] = [
  {
    slug: "sap-snowflake-pipelines",
    name: "SAP → Snowflake data platform and BI reports",
    kind: "work",
    context: "V2 Retail · 2026 · Lead Data Engineer",
    category: "Data pipeline",
    summary: "The sync that copies SAP S/4HANA into Snowflake every day, and the reports stores, warehouses and buyers rely on.",
    problem:
      "Buying, replenishment and finance teams need stock, sales, purchasing and T&A data that is complete, correct and on time. It starts in SAP and in legacy SQL Server and Excel reports, and has to land in Snowflake, the internal BI portal and the internal apps every day.",
    role:
      "Own the platform: the SAP loaders, the monitoring around them, the Bronze/Silver/Gold models in Snowflake, the rebuilt reports and the daily delivery into SQL Server.",
    capabilities: [
      "Incremental OData loader for about 47 SAP tables, with date-window deltas, MERGE upserts and hourly lanes for the live PO chain",
      ".NET RFC loaders for about 34 custom SAP tables, plus 141 daily table dumps",
      "Bronze (raw), Silver (cleaned) and Gold (reporting) layers in Snowflake, with an hourly serving layer on Dynamic Tables",
      "9 legacy Excel and SQL Server reports rebuilt on Snowflake and the internal BI portal",
      "An inventory engine (SAP stock anchor plus goods movements, valued at moving-average price) with a daily reconciliation gate",
      "Column-drift detection, freshness alerts every 4 hours and known-answer reconciliation against SAP",
      "Daily delivery of report tables into SQL Server, and stock and ageing reports for the Auto Replenishment System (ARS)",
    ],
    technical: [
      "Monitoring caught loader failures that the schedulers had reported as successful, so a run that \"succeeds\" is checked against SAP rather than trusted.",
      "Guarded snapshots publish a report only when its data is complete; a view can be replayed at any past date (0 differences on 30.4M rows).",
      "Switched the ~58M-row daily transfer into SQL Server to CSV export + BCP bulk loading.",
      "Traced SAP slowdowns to article-valuation locks from variant creation and set up a quiet window; heavy loads moved to a second SAP app server with failover.",
    ],
    outcomes: [
      "About 75 million rows a day at 99.5% run success, into 1,097 Bronze tables (about 24.8 billion rows).",
      "T&A reports ready by 07:15 instead of 09:41, and the portal's median query time down from 2.49 s to 0.18 s.",
      "Inventory within about 0.001% of SAP across 504 plants, 7 days running; the T&A report equal to Excel on 25,569 lines.",
      "New product variants reach the purchase-planning app in about 10 minutes instead of 2–3 hours.",
      "Daily SQL Server delivery is 2.4× faster: about 30–67 minutes down to 13–16 minutes.",
      "22 legacy SQL Server feeds moved to Snowflake with SAP-exact results.",
    ],
    stack: ["Python", "SQL", "Snowflake", "SAP RFC", "SAP OData", "C#", "SQL Server", "BCP"],
    diagram: "pipeline",
    thumb: { items: ["SAP", "Snowflake", "SQL Server"], flow: true },
    note: "Internal system. There is no public demo or repository; the diagram is a simplified illustration, not a screenshot.",
  },
  {
    slug: "srm-portal",
    name: "Supplier Relationship Management portal",
    kind: "work",
    context: "V2 Retail · 2025–2026",
    category: "Internal web app",
    summary: "The portal where about 3,400 vendors and company teams follow purchase orders from presentation and confirmation through quality checks to delivery.",
    problem:
      "Vendors, buyers and quality-control teams all need to follow the same purchase orders from production to delivery, and raise and resolve issues along the way. The portal gives each group the orders and steps relevant to them in one place, kept in step with SAP.",
    role:
      "Built pages, workflows and SAP sync functions as a developer, and have owned the portal since Oct 2026, with 255 pull requests merged in the first two months.",
    capabilities: [
      "Track presentations, PO confirmation, T&A stages, ASN, quality checks, gate entry and shipments",
      "Separate access levels for vendors, buyers, quality control and administrators",
      "Sync purchase orders, goods receipts, vendor details and inventory with SAP",
      "PO undeletion across the portal and SAP, including a custom function-module change moved DEV → QA → PROD",
      "Support desk with working-hour SLAs (paused while waiting on the vendor), overdue alerts and bulk assign",
      "Automated WhatsApp, email and SMS reminders for pending orders",
    ],
    technical: [
      "GST type and rate are derived from the SAP tax code by a database trigger, with a weekly self-check.",
      "User deletion uses 14 foreign-key indexes and a batched, restorable move of the user's history.",
      "SAP sync uses batch processing and retry logic for large updates; new-vendor temporary codes are re-keyed to SAP codes.",
      "A privilege audit across about 1,350 tables came with a fully reversible revoke plan.",
    ],
    outcomes: [
      "Used by about 3,400 vendors and company teams.",
      "About 36,000 purchase orders with the wrong GST corrected after a sweep of about 944,000 lines.",
      "User deletion went from failing at 13.6 s to 0.2 s.",
    ],
    stack: ["React", "TypeScript", "Supabase", "PostgreSQL", "SAP integration"],
    diagram: "srm",
    thumb: { items: ["React", "Supabase", "SAP"] },
    note: "Internal system used by V2 Retail and its vendors. No public demo; the diagram is a simplified illustration, not a screenshot.",
  },
];

const personalProjects: Project[] = [
  {
    slug: "kliptos",
    name: "Kliptos",
    kind: "personal",
    context: "Personal · 2026 · current",
    category: "SaaS · AI pipeline",
    summary: "A live multi-user platform that turns a topic or a script into a narrated, captioned Hindi, Hinglish or English Short and publishes it to YouTube.",
    problem:
      "Making short-form video every day means finding a topic, writing a script, recording a voice-over, sourcing footage, adding captions and uploading — by hand, every time. Kliptos runs that whole chain as one pipeline, while the creator reviews and approves each step.",
    role: "Built it on my own: the FastAPI backend and Celery pipeline, the PostgreSQL data model, the Next.js dashboard, and deployment.",
    capabilities: [
      "Finds trending topics in a creator's niche and suggests a format",
      "Writes the script, generates the voice-over, transcribes word-level captions and matches stock footage",
      "Assembles the final video and publishes or schedules it to YouTube (Instagram Reels publishing is built but not live yet; it needs Meta app review)",
      "AI-illustrated scenes, with a character lock that keeps a recurring character the same in every scene",
      "Creators can edit every line, swap visuals or use their own footage before rendering",
      "Separate recipes for formats such as shayari, facts, news and gaming, with a fact-check pass on fact scripts",
      "Credits with a per-user ledger and automatic refunds (free during beta; paid plans not switched on yet)",
      "Live progress for each render job",
    ],
    technical: [
      "Rendering is a Celery task pipeline on Redis (script → speech → Whisper captions → AI illustrations or footage → FFmpeg assembly), separate from the FastAPI request path.",
      "Voices from ElevenLabs, Cartesia and Sarvam, picked per video format; AI illustrations fall back across image models and back off on quota limits.",
      "A scheduled “reaper” fails jobs that stall, refunds the credit and resets the video so it can be rendered again.",
      "Async SQLAlchemy on PostgreSQL with Alembic migrations; media stored in Cloudflare R2.",
      "900+ backend tests; CI runs them plus frontend lint, type-check and production build. Deployed with Docker on a VPS behind Caddy, with the dashboard on Vercel.",
    ],
    outcomes: [
      "Live at kliptos.app and open to creators, free during beta.",
      "900+ backend tests run in CI on every change.",
    ],
    stack: ["Python", "FastAPI", "Celery", "Redis", "PostgreSQL", "SQLAlchemy", "Next.js", "React", "TypeScript", "Whisper", "FFmpeg", "Docker", "Cloudflare R2"],
    links: { live: "https://www.kliptos.app/" },
    shots: [
      {
        src: "/shots/kliptos/landing.webp",
        alt: "Kliptos landing page: “Idea दो. Short लो.”, a Hindi-first AI studio, free during beta, next to a finished sample Short.",
        width: 1280,
        height: 800,
        caption: "Public landing page",
      },
      {
        src: "/shots/kliptos/workflow.webp",
        alt: "How Kliptos works in three steps: bring anything, shape the script, render and publish, with extra features listed below.",
        width: 1280,
        height: 800,
        caption: "The three-step workflow",
      },
      {
        src: "/shots/kliptos/features.webp",
        alt: "Sample Shorts made with Kliptos: a monsoon love shayari, a motivational story and a facts video, each in Hindi.",
        width: 1280,
        height: 800,
        caption: "Sample renders, straight from the renderer",
      },
    ],
    note: "My current main project. The source repository is private; the live site shows the product and sample renders.",
  },
  {
    slug: "braintox",
    name: "Braintox",
    kind: "personal",
    context: "Personal · 2025–2026",
    category: "Web app + extension",
    summary: "A “second brain” for saving links from anywhere, organising them into collections and seeing what people you follow are saving.",
    problem:
      "People who bookmark across many platforms lose track of what they saved. Braintox keeps links in one place, tags and summarises them, and makes collections easy to share.",
    role: "Designed and built it end to end: the React front end, the Express and MongoDB API, and a Chrome extension for saving pages.",
    capabilities: [
      "Save links with AI-generated tags and summaries",
      "Collections with collaborators and public share links",
      "Follow people, with social and trending feeds",
      "Google sign-in, email verification and password reset",
      "Bookmark import and export",
      "Chrome extension (Manifest V3) for saving the current page",
    ],
    technical: [
      "JWT sessions for the web app; the extension authenticates with hashed per-user API keys.",
      "Rate limiting on the API and auth routes, helmet, input sanitising and Zod validation on requests.",
      "AI tagging runs on Gemini under a monthly quota, with a keyword-extraction fallback when the quota runs out.",
      "Front end on Vercel, API on Render.",
    ],
    outcomes: [],
    stack: ["React", "TypeScript", "Vite", "Tailwind CSS", "Node.js", "Express", "MongoDB", "Zod", "Gemini API", "Chrome extension"],
    links: {
      live: "https://braintox-fe-coral.vercel.app/",
      source: "https://github.com/Kushvanshi-Shubham/braintox-fe",
      sourceLabel: "Front-end code",
    },
    shots: [
      {
        src: "/shots/braintox/landing.webp",
        alt: "Braintox landing page with the headline “Your AI second brain” and sign-up buttons.",
        width: 1280,
        height: 800,
        caption: "Public landing page",
      },
      {
        src: "/shots/braintox/sign-in.webp",
        alt: "Braintox sign-in form with username or email and password fields.",
        width: 1280,
        height: 800,
        caption: "Sign-in page",
      },
    ],
    note: "The API repository is private; the front end is public.",
  },
  {
    slug: "rbac-config-tool",
    name: "RBAC Config Tool",
    kind: "personal",
    context: "Personal · 2025",
    category: "Admin tool",
    summary: "An admin dashboard for defining roles and permissions and assigning them to users, with a plain-English command bar.",
    problem:
      "Apps with several kinds of users need one place to decide who can do what. This tool keeps roles, permissions and user assignments together in a single dashboard.",
    role: "Built it on my own as a short, focused project: data model, server actions, authentication and UI.",
    capabilities: [
      "Create, edit and delete roles and permissions",
      "Assign roles to users",
      "Every dashboard route requires sign-in",
      "Command bar that turns plain-English instructions into role and permission changes",
    ],
    technical: [
      "Next.js server actions with Zod validation on every write.",
      "Supabase (PostgreSQL) for data and authentication, with middleware that redirects signed-out users.",
      "The command bar sends the instruction to Gemini and maps the reply onto a small, fixed set of allowed actions.",
    ],
    outcomes: [],
    stack: ["Next.js", "React", "TypeScript", "Supabase", "PostgreSQL", "Zod", "Gemini API"],
    links: { live: "https://rbac-config-tool-xi.vercel.app/" },
    shots: [
      {
        src: "/shots/rbac-config-tool/landing.webp",
        alt: "RBAC Config Tool start page titled “Permissions & Roles Configurator” with a Go to Login button.",
        width: 1280,
        height: 800,
        caption: "Public start page — the dashboard itself requires an account",
      },
    ],
    note: "The dashboard needs an account, so only the public start page is shown. The source repository is private.",
  },
];

export const projects: Project[] = [...workProjects, ...personalProjects];

/** Smaller projects listed below the featured ones. */
export interface MinorProject {
  name: string;
  description: string;
  stack: string;
  source?: string;
  live?: string;
}

export const moreProjects: MinorProject[] = [
  {
    name: "MiniPaytm",
    description:
      "Course project: a wallet demo with sign-up, user search and transfers between users. Transfers run inside a MongoDB transaction with balance checks.",
    stack: "React · Express · MongoDB",
    source: "https://github.com/Kushvanshi-Shubham/MiniPaytm-FE",
    live: "https://mini-paytm-fe.vercel.app/",
  },
  {
    name: "WebChat",
    description:
      "Course project: create or join a room and chat in real time over WebSockets. The free-tier server can take up to a minute to wake up.",
    stack: "React · TypeScript · ws",
    source: "https://github.com/Kushvanshi-Shubham/webApp-fe",
    live: "https://web-app-fe-self.vercel.app/",
  },
  {
    name: "Click-to-CSV scraper",
    description: "Browser-extension experiment: click elements on any page and export what you picked as a CSV file.",
    stack: "Next.js · TypeScript · Chrome extension",
    source: "https://github.com/Kushvanshi-Shubham/scrapper-extension",
  },
];

export function getProject(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}
