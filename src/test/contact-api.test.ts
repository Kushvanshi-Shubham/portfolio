// @vitest-environment node
import { handleContact } from "../../api/contact";
import { escapeHtml, normalize, validate } from "@/lib/contact-validation";

const NOW = 1_800_000_000_000;
const env = { RESEND_API_KEY: "test-key", CONTACT_TO_EMAIL: "owner@example.com" } as unknown as NodeJS.ProcessEnv;

let ipCounter = 0;
function post(body: unknown, headers: Record<string, string> = {}) {
  ipCounter += 1;
  return new Request("https://site.example/api/contact", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      host: "site.example",
      origin: "https://site.example",
      "x-forwarded-for": `10.0.0.${ipCounter}`,
      ...headers,
    },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

const valid = { name: "Asha", email: "asha@example.com", message: "Hello, I'd like to talk about a role.", website: "", startedAt: NOW - 10_000 };

describe("contact validation", () => {
  it("accepts a normal message", () => {
    expect(validate(normalize(valid))).toEqual({});
  });

  it("flags missing and malformed fields", () => {
    const errors = validate(normalize({ name: "", email: "not-an-email", message: "hi" }));
    expect(Object.keys(errors).sort()).toEqual(["email", "message", "name"]);
  });

  it("strips line breaks from the name (header injection)", () => {
    expect(normalize({ name: "Eve\r\nBcc: x@y.z" }).name).toBe("Eve Bcc: x@y.z");
  });

  it("escapes HTML", () => {
    expect(escapeHtml(`<img src=x onerror="alert(1)">`)).toBe("&lt;img src=x onerror=&quot;alert(1)&quot;&gt;");
  });
});

describe("POST /api/contact", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    fetchMock.mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("sends a valid message with escaped HTML", async () => {
    const res = await handleContact(post({ ...valid, message: "<b>hi</b> there, nice site" }), env, NOW);
    expect(res.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const sent = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(sent.to).toEqual(["owner@example.com"]);
    expect(sent.reply_to).toBe("asha@example.com");
    expect(sent.html).toContain("&lt;b&gt;hi&lt;/b&gt;");
    expect(sent.html).not.toContain("<b>hi</b>");
  });

  it("only accepts POST", async () => {
    const res = await handleContact(new Request("https://site.example/api/contact"), env, NOW);
    expect(res.status).toBe(405);
  });

  it("rejects cross-site origins", async () => {
    const res = await handleContact(post(valid, { origin: "https://evil.example" }), env, NOW);
    expect(res.status).toBe(403);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("silently drops honeypot and too-fast submissions", async () => {
    expect((await handleContact(post({ ...valid, website: "http://spam" }), env, NOW)).status).toBe(200);
    expect((await handleContact(post({ ...valid, startedAt: NOW - 500 }), env, NOW)).status).toBe(200);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns field errors for invalid input", async () => {
    const res = await handleContact(post({ ...valid, email: "nope" }), env, NOW);
    expect(res.status).toBe(400);
    expect((await res.json()).fields.email).toBeTruthy();
  });

  it("rejects oversized and malformed bodies", async () => {
    expect((await handleContact(post({ ...valid, message: "x".repeat(20_000) }), env, NOW)).status).toBe(413);
    expect((await handleContact(post("{not json"), env, NOW)).status).toBe(400);
  });

  it("rate-limits repeated messages from one address", async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 7; i += 1) {
      const res = await handleContact(post(valid, { "x-forwarded-for": "203.0.113.9" }), env, NOW + i);
      statuses.push(res.status);
    }
    expect(statuses.slice(0, 5).every((status) => status === 200)).toBe(true);
    expect(statuses.slice(5)).toEqual([429, 429]);
  });

  it("reports 503 when email isn't configured", async () => {
    const res = await handleContact(post(valid), {} as NodeJS.ProcessEnv, NOW);
    expect(res.status).toBe(503);
  });

  it("reports 502 when the email provider fails", async () => {
    fetchMock.mockResolvedValue(new Response("{}", { status: 500 }));
    const res = await handleContact(post(valid), env, NOW);
    expect(res.status).toBe(502);
  });
});
