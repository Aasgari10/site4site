/** Rials to a currency label, e.g. 2000000 → "200,000". */
export function formatToman(rials: number): string {
  return `${Math.round(rials / 10).toLocaleString("fa-IR")} تومان`;
}

/** Where to return after the payment gateway; survives the round trip in this tab only. */
export const RETURN_KEY = "rb:payment-return";

export function rememberReturnPath(path: string) {
  try {
    sessionStorage.setItem(RETURN_KEY, path);
  } catch {
    // storage unavailable; the result page falls back to the dashboard
  }
}

/** Read-only, so repeated renders and page refreshes return the same path. */
export function readReturnPath(): string {
  try {
    const path = sessionStorage.getItem(RETURN_KEY);
    if (path && path.startsWith("/") && !path.startsWith("//")) return path;
  } catch {
    // ignore
  }
  return "/dashboard";
}

const dateFormatter = new Intl.DateTimeFormat("fa-IR", { year: "numeric", month: "long", day: "numeric" });

/** A date in the solar calendar, e.g. "6 Dec 2026"; "—" when there is none. */
export function formatDate(iso: string | null): string {
  return iso ? dateFormatter.format(new Date(iso)) : "—";
}
