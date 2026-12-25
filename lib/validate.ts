// lib/validate.ts — small, dependency-free input checks used by public forms.

export function cleanText(value: unknown, max = 500): string {
  if (typeof value !== "string") return "";
  // strip control characters, collapse stray whitespace at the ends
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, max);
}

export function isEmail(value: string): boolean {
  return value.length <= 254 && /^[^\s@<>()\[\]\\,;:"]+@[^\s@<>()\[\]\\,;:"]+\.[A-Za-z]{2,}$/.test(value);
}

/** Accepts +92 300 1234567, (042) 123-4567, 03001234567 … and needs 7–15 digits. */
export function isPhone(value: string): boolean {
  if (!/^[+\d][\d\s\-().]*$/.test(value)) return false;
  const digits = value.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15;
}

/** Only real web links. Blocks javascript:, data:, file: and similar. */
export function isHttpUrl(value: string): boolean {
  if (value.length > 600) return false;
  try {
    const u = new URL(value);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}

export function normalizeUrl(value: string): string {
  const v = value.trim();
  if (!v) return "";
  if (/^https?:\/\//i.test(v)) return v;
  return `https://${v}`;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function digitsOnly(value: string): string {
  return value.replace(/\D/g, "");
}
