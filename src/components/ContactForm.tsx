import { useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { profile } from "@/data/profile";
import { LIMITS, normalize, validate, type ContactErrors, type ContactInput } from "@/lib/contact-validation";
import { cn } from "@/lib/utils";

type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "sent" }
  | { kind: "error"; message: string; fallback: boolean };

const empty: ContactInput = { name: "", email: "", message: "" };

function mailtoFor(input: ContactInput) {
  const subject = encodeURIComponent(`Hello from ${input.name || "your portfolio"}`);
  const body = encodeURIComponent(input.message);
  return `mailto:${profile.email}?subject=${subject}&body=${body}`;
}

export default function ContactForm() {
  const [values, setValues] = useState<ContactInput>(empty);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const startedAt = useRef(Date.now());
  const honeypot = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const update = (field: keyof ContactInput) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setValues((current) => ({ ...current, [field]: event.target.value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const input = normalize(values);
    const found = validate(input);
    setErrors(found);
    const firstInvalid = (Object.keys(found) as (keyof ContactInput)[])[0];
    if (firstInvalid) {
      formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
      return;
    }

    setStatus({ kind: "sending" });
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...input, website: honeypot.current?.value ?? "", startedAt: startedAt.current }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string; fields?: ContactErrors };
      if (response.ok) {
        setStatus({ kind: "sent" });
        setValues(empty);
        return;
      }
      if (response.status === 400 && data.fields) {
        setErrors(data.fields);
        setStatus({ kind: "idle" });
        return;
      }
      setStatus({
        kind: "error",
        message: response.status === 429 ? "Too many messages from this connection. Wait a few minutes, or" : "The form couldn't send your message. Try again in a moment, or",
        fallback: true,
      });
    } catch {
      setStatus({ kind: "error", message: "Couldn't reach the server. Check your connection, or", fallback: true });
    }
  };

  if (status.kind === "sent") {
    return (
      <div role="status" className="mt-6 rounded-xl border border-rule bg-paper p-5">
        <p className="font-medium">Thanks — your message is on its way.</p>
        <p className="mt-1 text-sm text-muted">I'll reply to the email address you gave.</p>
        <button
          type="button"
          className="text-link mt-4 text-sm"
          onClick={() => {
            startedAt.current = Date.now();
            setStatus({ kind: "idle" });
          }}
        >
          Send another message
        </button>
      </div>
    );
  }

  const sending = status.kind === "sending";

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="mt-6 space-y-4">
      <Field id="contact-name" label="Name" error={errors.name}>
        <input
          id="contact-name"
          name="name"
          type="text"
          autoComplete="name"
          maxLength={LIMITS.name}
          value={values.name}
          onChange={update("name")}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "contact-name-error" : undefined}
          className={inputClass(Boolean(errors.name))}
        />
      </Field>
      <Field id="contact-email" label="Email" error={errors.email}>
        <input
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          maxLength={LIMITS.email}
          value={values.email}
          onChange={update("email")}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "contact-email-error" : undefined}
          className={inputClass(Boolean(errors.email))}
        />
      </Field>
      <Field id="contact-message" label="Message" error={errors.message}>
        <textarea
          id="contact-message"
          name="message"
          rows={5}
          maxLength={LIMITS.message}
          value={values.message}
          onChange={update("message")}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? "contact-message-error" : undefined}
          className={cn(inputClass(Boolean(errors.message)), "min-h-32 resize-y py-2.5")}
        />
      </Field>

      {/* Spam trap: hidden from people and assistive tech. */}
      <div aria-hidden="true" className="absolute left-[-10000px] h-px w-px overflow-hidden">
        <label htmlFor="contact-website">Website</label>
        <input ref={honeypot} id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>

      <div aria-live="polite">
        {status.kind === "error" && (
          <p className="rounded-lg border border-accent/40 bg-accent-soft p-3 text-sm">
            {status.message}{" "}
            {status.fallback && (
              <>
                please{" "}
                <a href={mailtoFor(normalize(values))} className="text-link font-medium">
                  email me directly
                </a>{" "}
                — your message will be copied into the email.
              </>
            )}
          </p>
        )}
      </div>

      <button type="submit" disabled={sending} className="btn-primary w-full disabled:cursor-wait disabled:opacity-70">
        {sending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {sending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}

function inputClass(invalid: boolean) {
  return cn(
    "block min-h-11 w-full rounded-lg border bg-paper px-3 text-base text-ink transition-colors placeholder:text-muted/70 focus:border-ink focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
    invalid ? "border-accent" : "border-rule",
  );
}

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-accent">
          {error}
        </p>
      )}
    </div>
  );
}
