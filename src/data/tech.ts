import {
  siCelery,
  siClaude,
  siCloudflareworkers,
  siDotnet,
  siReactquery,
  siShadcnui,
  siDocker,
  siFfmpeg,
  siCloudflare,
  siExpress,
  siFastapi,
  siGit,
  siGithubactions,
  siGooglechrome,
  siGooglegemini,
  siHtml5,
  siJavascript,
  siJsonwebtokens,
  siMongodb,
  siNextdotjs,
  siNodedotjs,
  siPostgresql,
  siPostman,
  siPrisma,
  siPython,
  siReact,
  siRedis,
  siSap,
  siSnowflake,
  siSqlalchemy,
  siSupabase,
  siTailwindcss,
  siTypescript,
  siVite,
  siWhatsapp,
  siZod,
} from "simple-icons";
import { Boxes, Cloud, Database, Gauge, Layers, Mic, ScanEye, Vote, RefreshCw, Scale, Server, ShieldCheck, SquareTerminal, Workflow, type LucideIcon } from "lucide-react";

/**
 * Logos for the technologies named in profile.ts and projects.ts.
 * Brand marks come from Simple Icons (CC0). Brands it doesn't carry (e.g. Microsoft SQL Server, Azure)
 * and general concepts use a plain line icon instead of a logo.
 */
export interface BrandMark {
  kind: "brand";
  title: string;
  path: string;
  hex: string;
}
export interface GenericMark {
  kind: "generic";
  title: string;
  icon: LucideIcon;
}
export type TechMark = BrandMark | GenericMark;

const brand = (icon: { title: string; path: string; hex: string }): BrandMark => ({ kind: "brand", title: icon.title, path: icon.path, hex: icon.hex });
const generic = (title: string, icon: LucideIcon): GenericMark => ({ kind: "generic", title, icon });

// Keys are lower-cased; lookups also try the first word and strip "(...)" suffixes.
const marks: Record<string, TechMark> = {
  python: brand(siPython),
  snowflake: brand(siSnowflake),
  sql: generic("SQL", Database),
  "sql server": generic("SQL Server", Database),
  "csv / bcp bulk loading": generic("BCP", Gauge),
  bcp: generic("BCP", Gauge),
  "etl pipelines": generic("ETL", Workflow),
  "layered models": generic("Layers", Layers),
  "data completeness checks": generic("Checks", ShieldCheck),
  sap: brand(siSap),
  "sap rfc": brand(siSap),
  "sap odata": brand(siSap),
  "sap integration": brand(siSap),
  "rest apis": generic("REST", Boxes),
  "batch processing & retries": generic("Retries", RefreshCw),
  "whatsapp / email / sms notifications": brand(siWhatsapp),
  "node.js": brand(siNodedotjs),
  "express.js": brand(siExpress),
  express: brand(siExpress),
  supabase: brand(siSupabase),
  postgresql: brand(siPostgresql),
  mongodb: brand(siMongodb),
  prisma: brand(siPrisma),
  redis: brand(siRedis),
  "jwt authentication": brand(siJsonwebtokens),
  "role-based access": generic("RBAC", ShieldCheck),
  react: brand(siReact),
  typescript: brand(siTypescript),
  javascript: brand(siJavascript),
  "next.js": brand(siNextdotjs),
  vite: brand(siVite),
  "tailwind css": brand(siTailwindcss),
  "html & css": brand(siHtml5),
  "git & github": brand(siGit),
  "github actions": brand(siGithubactions),
  "azure container registry": generic("Azure", Cloud),
  "azure data api builder": generic("Azure", Cloud),
  iis: generic("IIS", Server),
  "cloudflare r2": brand(siCloudflare),
  postman: brand(siPostman),
  fastapi: brand(siFastapi),
  celery: brand(siCelery),
  docker: brand(siDocker),
  ffmpeg: brand(siFfmpeg),
  sqlalchemy: brand(siSqlalchemy),
  whisper: generic("Whisper", Mic),
  "gemini api": brand(siGooglegemini),
  zod: brand(siZod),
  "chrome extension": brand(siGooglechrome),
  "incremental loads": generic("MERGE", RefreshCw),
  "data reconciliation": generic("Reconcile", Scale),
  "asp.net web api": brand(siDotnet),
  "c#": brand(siDotnet),
  "tanstack query": brand(siReactquery),
  "shadcn/ui": brand(siShadcnui),
  "cloudflare workers": brand(siCloudflareworkers),
  "azure app service": generic("Azure", Cloud),
  powershell: generic("PowerShell", SquareTerminal),
  "claude code": brand(siClaude),
  "openai vision api": generic("OpenAI", ScanEye),
  "claude api": brand(siClaude),
  "multi-model voting": generic("Voting", Vote),
  "structured output validation": generic("Validate", ShieldCheck),
};

export function techMark(name: string): TechMark | undefined {
  const key = name.toLowerCase().trim();
  return marks[key] ?? marks[key.replace(/\s*\(.*\)$/, "")] ?? marks[key.split(" ")[0]];
}

/** Brand colours that are too dark to see on dark themes; these switch to the text colour there. */
export function isDarkBrand(hex: string): boolean {
  const n = parseInt(hex, 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.06;
}

/** Logos that orbit the glass orb — the core of the day-to-day stack. */
export const orbitLogos: BrandMark[] = [
  siPython,
  siSnowflake,
  siSap,
  siReact,
  siTypescript,
  siNodedotjs,
  siPostgresql,
  siSupabase,
  siNextdotjs,
  siFastapi,
  siMongodb,
  siTailwindcss,
].map(brand);
