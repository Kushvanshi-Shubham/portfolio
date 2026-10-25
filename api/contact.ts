// POST /api/contact — sends a contact-form message to the site owner via Resend.
//
// Required environment variables (set in Vercel → Project → Settings → Environment Variables):
//   RESEND_API_KEY     Resend API key (server-side only; never prefix with VITE_)
//   CONTACT_TO_EMAIL   Where messages are delivered
// Optional:
//   CONTACT_FROM_EMAIL Verified sender, e.g. "Portfolio <hello@yourdomain.com>".
//                      Defaults to Resend's test sender, which can only deliver to the Resend account's own email.
//   ALLOWED_ORIGINS    Comma-separated extra origins allowed to post (the deployment's own host is always allowed).
//
// Without RESEND_API_KEY / CONTACT_TO_EMAIL the endpoint answers 503 and the form falls back to email.

import { MIN_FILL_MS, escapeHtml, normalize, validate } from "../src/lib/contact-validation.js";

const MAX_BODY_BYTES = 10_000;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;

// Best-effort, per-instance rate limit. Serverless instances are recycled, so this slows
// down abuse from a single client but is not a hard guarantee.
const hits = new Map<string, number[]>();

function rateLimited(key: string, now: number): boolean {
  const recent = (hits.get(key) ?? []).filter((time) => now - time < WINDOW_MS);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_PER_WINDOW;
}

function json(status: number, body: Record<string, unknown>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

function originAllowed(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true; // Same-origin fetches from some browsers omit it; other checks still apply.
  let host: string;
  try {
    host = new URL(origin).host;
  } catch {
    return false;
  }
  const requestHost = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "";
  const extra = (process.env.ALLOWED_ORIGINS ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean)
    .map((value) => {
      try {
        return new URL(value).host;
      } catch {
        return value;
      }
    });
  return host === requestHost || extra.includes(host);
}

export async function handleContact(request: Request, env: NodeJS.ProcessEnv = process.env, now = Date.now()): Promise<Response> {
  if (request.method !== "POST") {
    return new Response(null, { status: 405, headers: { Allow: "POST" } });
  }
  if (!originAllowed(request)) return json(403, { error: "Forbidden." });
  if (!(request.headers.get("content-type") ?? "").includes("application/json")) {
    return json(415, { error: "Expected JSON." });
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) return json(413, { error: "Message is too large." });

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") throw new Error("not an object");
    body = parsed as Record<string, unknown>;
  } catch {
    return json(400, { error: "Invalid request." });
  }

  // Spam traps: a hidden field humans never fill, and a minimum time on the form.
  // Bots get a normal-looking success so they don't adapt.
  const startedAt = typeof body.startedAt === "number" ? body.startedAt : 0;
  if ((typeof body.website === "string" && body.website !== "") || !startedAt || now - startedAt < MIN_FILL_MS) {
    return json(200, { ok: true });
  }

  const ip = (request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || request.headers.get("x-real-ip") || "unknown";
  if (rateLimited(ip, now)) return json(429, { error: "Too many messages. Please try again later or email me directly." });

  const input = normalize(body);
  const errors = validate(input);
  if (Object.keys(errors).length > 0) return json(400, { error: "Please check the highlighted fields.", fields: errors });

  const apiKey = env.RESEND_API_KEY;
  const to = env.CONTACT_TO_EMAIL;
  if (!apiKey || !to) return json(503, { error: "The contact form isn't configured." });

  const from = env.CONTACT_FROM_EMAIL || "Portfolio contact <onboarding@resend.dev>";
  const subject = `Portfolio message from ${input.name}`.slice(0, 150);
  const text = `Name: ${input.name}\nEmail: ${input.email}\n\n${input.message}\n\n— Sent from the portfolio contact form`;
  const html = `<div style="font-family:system-ui,sans-serif;max-width:600px;line-height:1.5;color:#17181c">
<p><strong>Name:</strong> ${escapeHtml(input.name)}<br><strong>Email:</strong> ${escapeHtml(input.email)}</p>
<p style="white-space:pre-wrap">${escapeHtml(input.message)}</p>
<p style="color:#6b6f78;font-size:12px">Sent from the portfolio contact form</p></div>`;

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [to], reply_to: input.email, subject, text, html }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) {
      console.error("Resend rejected the message", response.status);
      return json(502, { error: "The message couldn't be sent." });
    }
  } catch (error) {
    console.error("Resend request failed", error instanceof Error ? error.name : "unknown");
    return json(502, { error: "The message couldn't be sent." });
  }

  return json(200, { ok: true });
}

export default {
  fetch(request: Request) {
    return handleContact(request);
  },
};
