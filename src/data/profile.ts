// Single source of truth for personal details shown on the site.
// Facts here come from the current resume (public/Shubham_Kushvanshi_Resume.pdf).
// When something changes, edit it here; components read from this file only.

export const profile = {
  name: "Shubham Kushvanshi",
  /** Official job title. */
  title: "Software Developer",
  company: "V2 Retail Ltd",
  companyShort: "V2 Retail",
  location: "Gurugram, Haryana",
  /** One-line positioning used in the hero, page title and social previews. */
  headline: "I lead data pipelines and the internal apps that run on them.",
  intro:
    "I move retail data out of SAP S/4HANA into Snowflake, and build the React, TypeScript and Supabase apps that buyers, vendors and store teams use to act on it.",
  email: "shubhamkushvanshi@gmail.com",
  links: {
    github: "https://github.com/Kushvanshi-Shubham",
    linkedin: "https://www.linkedin.com/in/shubham-kushvanshi/",
  },
  resume: {
    href: "/Shubham_Kushvanshi_Resume.pdf",
    fileName: "Shubham_Kushvanshi_Resume.pdf",
  },
  siteUrl: "https://shubhamkushvanshi.vercel.app",
} as const;

/** Headline numbers. Every figure must be traceable to the resume. */
export const highlights = [
  {
    value: "75M",
    unit: "rows / day",
    label: "Loaded from SAP S/4HANA into Snowflake every day at 99.5% run success, with drift detection, freshness alerts and reconciliation against SAP.",
  },
  {
    value: "80+",
    unit: "buyers",
    label: "Use the buying platform every day, from range planning and open-to-buy through approvals to SAP purchase orders.",
  },
  {
    value: "24",
    unit: "TB cleaned up",
    label: "About 9.9 million old objects deleted from cloud storage with 0 failures, using a batched retention tool and lifecycle rules.",
  },
] as const;

export interface RoleGroup {
  heading: string;
  points: string[];
}

export interface Position {
  title: string;
  /** e.g. "Current role" or "Joined Sep 2025". Only dates the resume supports. */
  period: string;
  current?: boolean;
  summary?: string;
  groups: RoleGroup[];
}

/** One employer, with the roles held there newest first (shown as a timeline). */
export interface Job {
  company: string;
  period: string;
  place: string;
  summary: string;
  positions: Position[];
}

export const experience: Job[] = [
  {
    company: "V2 Retail Ltd",
    period: "Sep 2025 – Present",
    place: "Gurugram · On-site",
    summary:
      "An Indian fashion retailer with about 600 stores. I build and run its data platform, BI reports and internal apps, all connected to SAP S/4HANA, Snowflake and Supabase.",
    positions: [
      {
        title: "Software Developer, leading data engineering and internal apps",
        period: "Aug 2026 – Present",
        current: true,
        summary:
          "Own the SAP → Snowflake data platform and BI reports, and build and run the company's internal apps. Most of the work runs as parallel AI-assisted workstreams, each with pull-request review, CI and a rolled-back trial before every database change.",
        groups: [
          {
            heading: "Data platform: SAP → Snowflake",
            points: [
              "Run the SAP S/4HANA → Snowflake sync: an incremental OData loader for about 47 SAP tables (date-window deltas and MERGE upserts, hourly lanes for the live PO chain), plus .NET RFC loaders for about 34 custom tables and 141 daily table dumps.",
              "About 75 million rows a day at 99.5% run success, into 1,097 Bronze tables holding about 24.8 billion rows.",
              "Added column-drift detection from the SAP data dictionary, freshness alerts every 4 hours and known-answer reconciliation against SAP. Together they caught loader failures that the schedulers had reported as successful.",
              "Moved 22 legacy SQL Server feeds to Snowflake with SAP-exact results, and moved heavy loads to a second SAP app server with failover.",
              "New product variants reach the purchase-planning app in about 10 minutes instead of 2–3 hours, through an hourly serving layer on Snowflake Dynamic Tables (about 3.67M articles).",
              "Daily delivery of about 58 million report rows into SQL Server is 2.4× faster: switching from row inserts to CSV + BCP bulk loading took it from about 30–67 minutes to 13–16 minutes.",
              "Found that 10 of 12 Dynamic Tables had silently stopped refreshing and added health monitoring; fixed a nightly incremental load that caught only ~3% of real changes and rebuilt the 74-million-row table behind it.",
              "Cut daily Snowflake compute cost by tuning warehouse auto-suspend and polling schedules.",
            ],
          },
          {
            heading: "BI reports",
            points: [
              "Rebuilt 9 legacy Excel and SQL Server reports (store sales, inventory, open-to-buy, T&A, ASN, goods receipts and PO pending) on Snowflake and the internal BI portal.",
              "Parity proven against the old reports and SAP: inventory within about 0.001% of SAP across 504 plants for 7 days running, and the T&A report equal to Excel on 25,569 lines.",
              "Rebuilt the goods-receipt report as an hourly pipeline: app reads went from 7.8 s to 54 ms, with an exact match to the legacy system over a 10-day check. Stock and ageing reports feed the Auto Replenishment System (ARS).",
              "T&A reports are ready by 07:15 instead of 09:41 at no extra cost, and the portal's median query time fell from 2.49 s to 0.18 s.",
              "Built an inventory engine (SAP stock anchor plus goods movements, valued at moving-average price) with a daily reconciliation gate, and guarded snapshots that publish only when the data is complete.",
              "Found and fixed reporting errors that overstated store stock value by about 8% and one month's sales by about 7%, and a frozen product dimension that hid part of the trading stock.",
            ],
          },
          {
            heading: "Buying platform and supplier portal",
            points: [
              "Build and run the buying platform used daily by 80+ buyers (React, TypeScript, Supabase): range planning, open-to-buy, draft POs, costing checks and a four-level approval ladder up to the PO committee, with 150 merged pull requests.",
              "Integrated it with SAP S/4HANA through custom RFCs for PO creation, cost update, store price, variants and line changes, with retry-safe writes and DEV → QA → PROD transports. Unblocked 68 stuck SAP POs and fixed a release path that had never worked.",
              "Own the supplier portal used by about 3,400 vendors and internal teams since Oct 2026, with 255 pull requests merged in two months: PO undeletion across the portal and SAP, and a support desk with working-hour SLAs.",
              "Derived GST from the SAP tax code with a database trigger, which corrected about 36,000 purchase orders, plus a weekly self-check. User deletion went from failing at 13.6 s to 0.2 s.",
              "Reviewed about 106 serverless functions by risk and closed unauthenticated endpoints behind a shared caller guard, proving each fix live.",
            ],
          },
          {
            heading: "Cloud, mobile and integrations",
            points: [
              "Deleted about 24 TB (9.9 million objects) from cloud storage with 0 failures, and traced the refill to uncompressed uploads; the app team's compression fix then cut average upload size by 77%.",
              "Migrated 367,000 product images to Cloudflare R2 in about 4 hours at 99.998% success (103 GB stored as 22 GB) with a resumable Node.js and sharp pipeline, about 6× faster than before.",
              "Built an internal chat, task and meeting app for web, Android and iPhone (React Native, Expo, Supabase) in 7 days, with single sign-on, a 15-minute sync of 26,537 staff records and signed media links on Cloudflare Workers, then handed it over. Cut the Android app size by 45%.",
              "Diagnosed an SAP RFC gateway outage across DEV, QA and PROD and shipped the fix and a live trace endpoint the same day.",
              "Built a hardened C# / ASP.NET bill-payment relay, from spec to deployment in about 2 hours: strict allowlist, fail-closed auth, no relay-side retries and 27 of 27 security tests passing.",
            ],
          },
        ],
      },
      {
        title: "Software Developer",
        period: "Sep 2025 – Aug 2026",
        summary: "Full-stack development of internal tools for buyers, vendors and quality teams, an AI article-creation app, an Azure API platform, and the first SAP → Snowflake pipelines.",
        groups: [
          {
            heading: "Supplier Relationship Management (SRM) portal",
            points: [
              "Built an internal portal where vendors and company teams track purchase orders, production progress, quality checks and shipments.",
              "Built pages and workflows in React, TypeScript and Supabase, with separate access levels for vendors, buyers, quality-control teams and administrators.",
              "Worked on backend functions and SAP integrations that sync purchase orders, goods receipts, vendor details and inventory, using batching and retries for large updates.",
              "Added reports, exports and automated WhatsApp, email and SMS notifications so users can follow up on pending orders.",
            ],
          },
          {
            heading: "Azure API platform",
            points: [
              "Ran the platform that serves about 95 on-prem SQL Server tables as REST APIs (Microsoft Data API Builder on Azure App Service), with a one-click deployment manager.",
              "Rebuilt deploys as server-side Azure Container Registry builds with a “verified live” check: from hanging forever to about 2 minutes, with no more false successes.",
              "Isolated a 30-hour site-to-site VPN outage to the office edge device from IKEv2 logs (KQL), and added automated recovery within about 1.5 minutes of the tunnel returning.",
            ],
          },
          {
            heading: "AI article-creation app",
            points: [
              "Built an app that drafts new product articles from a garment photo (React, Node.js, Express, Prisma, PostgreSQL): vision LLMs from OpenAI, Claude and Gemini fill up to 32 attributes across 283+ categories.",
              "Every answer is mapped to the company's attribute master (department, category, allowed values), so the output matches what the catalogue accepts.",
              "Multi-model voting with confidence weighting, a per-image cost cap, and strict validation of the model output, including replies that come back as an apology instead of JSON.",
            ],
          },
          {
            heading: "SAP → Snowflake groundwork (2026)",
            points: [
              "Planned the migration of legacy SAP data loads to Snowflake and built the first pipelines with Python, SQL, RFC and OData.",
              "Built a Snowflake-native monitoring app (Streamlit) showing the health of every sync, with a heartbeat that catches loads that fail silently.",
            ],
          },
        ],
      },
    ],
  },
  {
    company: "IndiGG",
    period: "Nov 2022 – May 2023",
    place: "Remote",
    summary: "Tested early versions of Web3 games, reported bugs and gave feedback on gameplay and user experience.",
    positions: [{ title: "Beta Tester", period: "Nov 2022 – May 2023", groups: [] }],
  },
];

/** Skills grouped by what they're used for — no ratings or percentages. */
export const skills = [
  {
    area: "Data engineering",
    blurb: "Getting business data out of source systems and into a shape people can report on.",
    items: ["Snowflake", "SQL", "Python", "ETL pipelines", "Incremental loads (MERGE)", "Layered models (raw → cleaned → reporting)", "Data reconciliation", "SQL Server", "CSV / BCP bulk loading", "Data completeness checks"],
  },
  {
    area: "Integration",
    blurb: "Connecting internal tools to the systems of record.",
    items: ["SAP S/4HANA", "SAP RFC", "SAP OData", "REST APIs", "Batch processing & retries", "WhatsApp / email / SMS notifications"],
  },
  {
    area: "Backend",
    blurb: "APIs, data models and access control.",
    items: ["Node.js", "Express.js", "FastAPI", "Celery", "Supabase (PostgreSQL)", "Supabase Edge Functions", "ASP.NET Web API", "C#", "MongoDB", "Prisma", "Redis", "JWT authentication", "Role-based access"],
  },
  {
    area: "AI",
    blurb: "Putting language and vision models to work, and checking what they return.",
    items: ["OpenAI vision API", "Claude API", "Gemini API", "Multi-model voting", "Structured output validation", "Whisper", "Claude Code"],
  },
  {
    area: "Frontend",
    blurb: "Internal apps that people use every day.",
    items: ["React", "TypeScript", "JavaScript", "Next.js", "React Native (Expo)", "TanStack Query", "Vite", "Tailwind CSS", "shadcn/ui", "HTML & CSS"],
  },
  {
    area: "Delivery & tooling",
    blurb: "Shipping and running it.",
    items: ["Git & GitHub", "GitHub Actions", "Docker", "Azure App Service", "Azure Container Registry", "Azure Data API Builder", "IIS", "PowerShell", "Cloudflare R2", "Cloudflare Workers", "Postman"],
  },
] as const;

export const education = {
  degree: "B.Tech, Computer Science",
  school: "IILM University, Greater Noida",
};

export const certifications = [
  "Full Stack Development — Udemy",
  "Fullstack Web3 Developer — Udemy",
  "Ethereum Blockchain Developer — Udemy",
];
