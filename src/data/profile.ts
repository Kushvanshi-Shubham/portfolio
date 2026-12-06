// Single source of truth for personal details shown on the site.
// Facts here come from the current resume (public/Shubham_Kushvanshi_Resume.pdf).
// When something changes, edit it here; components read from this file only.

export const profile = {
  name: "Shubham Kushvanshi",
  /** Official job title. */
  title: "Lead Data Engineer",
  company: "V2 Retail Ltd",
  companyShort: "V2 Retail",
  location: "Gurugram, Haryana",
  /** One-line positioning used in the hero, page title and social previews. */
  headline: "I build data pipelines and the internal web apps that run on them.",
  intro:
    "I move retail data out of SAP into Snowflake and SQL Server, and build the React and Node.js tools that buyers, vendors and store teams use to act on it.",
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
    value: "58M",
    unit: "rows / day",
    label: "Report rows delivered to SQL Server daily — 2.4× faster after moving to CSV + BCP bulk loading (about 30–67 min down to 13–16 min).",
  },
  {
    value: "3.67M",
    unit: "articles",
    label: "In an hourly Snowflake product dimension. New product variants now reach the purchase-planning app in about 10 minutes instead of 2–3 hours.",
  },
  {
    value: "200+",
    unit: "vendors",
    label: "Plus internal teams use the supplier portal to track purchase orders, production, quality checks and shipments.",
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

/** One employer, with the roles held there newest first (shown like a promotion timeline). */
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
    summary: "Internal retail and supply-chain software: data pipelines, reporting and the web apps built on top of them.",
    positions: [
      {
        title: "Lead Data Engineer",
        period: "Aug 2026 – Present",
        current: true,
        summary:
          "Lead the company's move to a modern data stack: SAP data into Snowflake, organised in Bronze, Silver and Gold layers, served to reporting and internal apps. I still build and maintain internal web apps alongside.",
        groups: [
          {
            heading: "Data platform: SAP → Snowflake",
            points: [
              "Moving reporting off a legacy SQL Server database onto Snowflake, with SAP data pulled over RFC and OData and organised into Bronze (raw), Silver (cleaned) and Gold (reporting) layers.",
              "Built an hourly serving layer on Snowflake Dynamic Tables. The product dimension (~3.67M articles) refreshes every hour, and new product variants now reach the purchase-planning app in about 10 minutes instead of 2–3 hours.",
              "Rebuilt the goods-receipt report as an hourly pipeline: app reads went from 7.8 s to 54 ms, and it matched the legacy system exactly over a 10-day check.",
              "Rebuilt legacy reports — purchase orders pending, product master, inventory — directly on SAP data in Snowflake, reconciled with the old system to within 0.03%.",
              "Moved article and purchase-order data to a 20-minute sync during business hours, keeping the overnight bulk loads as a safety net.",
            ],
          },
          {
            heading: "Reporting delivery",
            points: [
              "Stock and ageing reports for the Auto Replenishment System (ARS), which helps stores and warehouses decide where inventory is needed.",
              "Daily delivery of ~58 million report rows into SQL Server is 2.4× faster: switching from row inserts to CSV + BCP bulk loading took it from about 30–67 minutes to 13–16 minutes.",
              "Checks for missing source data and row counts — including gaps where newer data exists but the report date itself is missing — so a report waits for a complete update instead of publishing partial data.",
            ],
          },
          {
            heading: "Reliability, cost and access",
            points: [
              "Found that 10 of 12 Dynamic Tables had silently stopped refreshing for weeks, and added health monitoring so it can't go unnoticed again.",
              "Found a nightly incremental load that caught only ~3% of real changes, fixed what it keys on, and rebuilt the 74-million-row table behind it.",
              "Cut daily Snowflake compute cost by tuning warehouse auto-suspend and polling schedules, measuring each change warehouse by warehouse.",
              "Found that a departed employee's Snowflake key-pair still worked after normal SSO offboarding; closed the access and added a Snowflake step to the offboarding process.",
            ],
          },
        ],
      },
      {
        title: "Software Developer",
        period: "Sep 2025 – Aug 2026",
        summary: "Full-stack development of internal tools for buyers, vendors and quality teams — and the first SAP → Snowflake pipelines.",
        groups: [
          {
            heading: "Supplier Relationship Management (SRM) portal",
            points: [
              "Developed an internal portal used by 200+ vendors and company teams to track purchase orders, production progress, quality checks and shipments.",
              "Built pages and workflows in React, TypeScript and Supabase, with separate access levels for vendors, buyers, quality-control teams and administrators.",
              "Worked on backend functions and SAP integrations that sync purchase orders, goods receipts, vendor details and inventory, using batching and retries for large updates.",
              "Added reports, exports and automated WhatsApp, email and SMS notifications so users can follow up on pending orders.",
            ],
          },
          {
            heading: "SAP → Snowflake groundwork (2026)",
            points: [
              "Planned the migration of legacy SAP data loads to Snowflake and built the first pipelines.",
              "Built a Snowflake-native monitoring app (Streamlit) showing the health of every sync, with a heartbeat that catches loads that fail silently.",
            ],
          },
          {
            heading: "Also built",
            points: [
              "PO-wise purchase planning: screens to plan purchase orders by product, size and month, with Excel upload, budget review, approvals and SAP write-back.",
              "Azure deployment manager: a web tool for deploying and updating Azure Data API Builder services, with version tracking, basic rollback and SQL Server integration.",
              "Fashion attribute management tool: an admin app for product categories and attributes with role-based access and AI-assisted features (React, Express, PostgreSQL).",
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
    items: ["Snowflake", "SQL", "Python", "ETL pipelines", "Layered models (raw → cleaned → reporting)", "SQL Server", "CSV / BCP bulk loading", "Data completeness checks"],
  },
  {
    area: "Integration",
    blurb: "Connecting internal tools to the systems of record.",
    items: ["SAP RFC", "SAP OData", "REST APIs", "Batch processing & retries", "WhatsApp / email / SMS notifications"],
  },
  {
    area: "Backend",
    blurb: "APIs, data models and access control.",
    items: ["Node.js", "Express.js", "FastAPI", "Celery", "Supabase (PostgreSQL)", "MongoDB", "Prisma", "Redis", "JWT authentication", "Role-based access"],
  },
  {
    area: "Frontend",
    blurb: "Internal apps that people use every day.",
    items: ["React", "TypeScript", "JavaScript", "Next.js", "Vite", "Tailwind CSS", "HTML & CSS"],
  },
  {
    area: "Delivery & tooling",
    blurb: "Shipping and running it.",
    items: ["Git & GitHub", "GitHub Actions", "Docker", "Azure Container Registry", "Azure Data API Builder", "IIS", "Cloudflare R2", "Postman"],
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
