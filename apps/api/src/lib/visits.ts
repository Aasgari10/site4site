// Counting visits to site4site itself: which pages, how many people, from where. Nothing that identifies
// a person is kept: the visitor is a one-way hash of the address and browser for one day only.

import { createHash } from "node:crypto";
import { PUBLIC_PAGE_PATHS } from "@rb/schema";

export const VISIT_SOURCES = ["instagram", "google", "telegram", "whatsapp", "facebook", "other", "direct"] as const;
export type VisitSource = (typeof VISIT_SOURCES)[number];

/** Crawlers, link previews and scripts: not people. */
const BOTS = /bot|crawl|spider|slurp|preview|facebookexternalhit|headless|lighthouse|curl|wget|python|axios|node-fetch|go-http|java\//i;
export const isBot = (ua: string) => !ua || BOTS.test(ua);

/** Where a visitor came from, by the page that sent them and the app they are in. */
export function sourceOf(referrer: string, ua: string, own: string): VisitSource {
  const r = referrer.toLowerCase();
  if (/instagram/i.test(ua) || r.includes("instagram.com")) return "instagram";
  if (/telegram/i.test(ua) || /(^|\/\/|\.)t\.me\b|telegram/.test(r)) return "telegram";
  if (/whatsapp/i.test(ua) || /whatsapp|wa\.me/.test(r)) return "whatsapp";
  if (/fban|fbav/i.test(ua) || r.includes("facebook.com")) return "facebook";
  if (/(^|\.)google\./.test(hostOf(r))) return "google";
  const host = hostOf(r);
  if (!host || host === own) return "direct";
  return "other";
}

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

const TEMPLATE_ID = /^[a-z0-9-]{2,40}$/;

/**
 * The page a visit is counted under, or null for pages that are not counted (the admin, accounts, the
 * editor itself). Template try-outs arrive as "/try/<id>".
 */
export function visitPath(raw: string): string | null {
  const path = raw.split(/[?#]/)[0]!.replace(/\/+$/, "") || "/";
  if ((PUBLIC_PAGE_PATHS as readonly string[]).includes(path)) return path;
  const post = /^\/blog\/([^/]{1,120})$/.exec(path);
  if (post) return path;
  const tried = /^\/try\/([^/]+)$/.exec(path);
  if (tried && TEMPLATE_ID.test(tried[1]!)) return path;
  return null;
}

/** The Tehran calendar day of a moment, as YYYY-MM-DD. */
export function tehranDay(now = Date.now()): string {
  return new Date(now + 3.5 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

/** The day's anonymous visitor key: the same person counts once a day, and cannot be followed across days. */
export function visitorKey(day: string, ip: string, ua: string, secret: string): string {
  return createHash("sha256").update(`${day}|${ip}|${ua}|${secret}`).digest("base64url").slice(0, 22);
}
