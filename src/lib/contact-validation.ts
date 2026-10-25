// Shared by the contact form (client) and /api/contact (server).
// The server re-validates everything; client checks are only for fast feedback.

export const LIMITS = {
  name: 100,
  email: 254,
  messageMin: 10,
  message: 5000,
} as const;

/** Minimum time (ms) between rendering the form and submitting it. Bots are usually faster. */
export const MIN_FILL_MS = 3000;

export interface ContactInput {
  name: string;
  email: string;
  message: string;
}

export type ContactErrors = Partial<Record<keyof ContactInput, string>>;

const EMAIL = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/;

export function normalize(input: Partial<Record<keyof ContactInput, unknown>>): ContactInput {
  const text = (value: unknown) => (typeof value === "string" ? value : "");
  return {
    name: text(input.name).replace(/[\r\n\t]+/g, " ").trim(),
    email: text(input.email).trim(),
    message: text(input.message).replace(/\r\n/g, "\n").trim(),
  };
}

export function validate(input: ContactInput): ContactErrors {
  const errors: ContactErrors = {};
  if (!input.name) errors.name = "Please enter your name.";
  else if (input.name.length > LIMITS.name) errors.name = `Please keep your name under ${LIMITS.name} characters.`;

  if (!input.email) errors.email = "Please enter your email address.";
  else if (input.email.length > LIMITS.email || !EMAIL.test(input.email)) errors.email = "Please enter a valid email address.";

  if (input.message.length < LIMITS.messageMin) errors.message = "Please write a slightly longer message.";
  else if (input.message.length > LIMITS.message) errors.message = `Please keep your message under ${LIMITS.message} characters.`;

  return errors;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
