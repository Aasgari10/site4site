// Templates in English. A template's fixed texts are written in Persian and passed through L(); when the
// site's locale is English, L returns the template's own English for that text (each template registers a
// dictionary), so the Persian source stays the one place the text is edited. Sentences with values in them
// use Lf("… {0} … {1}", a, b), so English can put the values where English needs them.
// The locale is set by the template at the top of its render (useTemplateLang); one template renders at a
// time, on the server and in the browser alike.

export type Locale = "fa" | "en";

let current: Locale = "fa";
let dict: Record<string, string> = {};

/** Shared English for texts several templates use (forms, booking, accounts, footers). */
const SHARED: Record<string, string> = {};

/** Adds texts to the shared dictionary (booking, accounts and other parts every template uses). */
export function sharedEnglish(entries: Record<string, string>) {
  Object.assign(SHARED, entries);
}

/** Called by a template before it renders: its locale and its own English dictionary. */
export function useTemplateLang(locale: Locale, english: Record<string, string> = {}) {
  current = locale;
  dict = english;
}

export const templateLocale = () => current;

const missing = new Set<string>();
/** Persian texts with no English yet (for the coverage test). */
export const missingEnglish = () => [...missing];

/** The text in the template's language. */
export function L(fa: string): string {
  if (current === "fa") return fa;
  const en = dict[fa] ?? SHARED[fa];
  if (en === undefined) {
    missing.add(fa);
    return fa;
  }
  return en;
}

/** A sentence with values: "{0}", "{1}" … are replaced by the arguments, in either language. */
export function Lf(fa: string, ...values: (string | number)[]): string {
  return L(fa).replace(/\{(\d+)\}/g, (_, i) => String(values[Number(i)] ?? ""));
}

/** Digits in the template's language (Persian digits for Persian, Latin for English). */
export function digits(v: string | number): string {
  const s = String(v);
  return current === "fa" ? s.replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]!) : s.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));
}
