// POST /api/visits: the site counts a page view (sent by the web app, so crawlers that do not run it are
// left out). GET /api/admin/visits: the numbers for the admin overview. See lib/visits.ts.

import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db";
import { env } from "../env";
import { asyncHandler, parseBody } from "../lib/http";
import {
  isBot,
  sourceOf,
  tehranDay,
  visitorKey,
  visitPath,
  VISIT_SOURCES,
} from "../lib/visits";
import { requireAdmin } from "../middleware/admin";

export const visitsRouter = Router();
export const adminVisitsRouter = Router();
adminVisitsRouter.use(requireAdmin);

const body = z.object({
  path: z.string().max(300),
  ref: z.string().max(500).optional(),
});

// A page view or two a second is plenty for a person; more is a script.
const WINDOW_MS = 60 * 1000;
const MAX_PER_WINDOW = 60;
const hits = new Map<string, { count: number; resetAt: number }>();
function allow(key: string): boolean {
  const now = Date.now();
  const entry = hits.get(key);
  if (!entry || entry.resetAt < now) {
    hits.set(key, { count: 1, resetAt: now + WINDOW_MS });
    if (hits.size > 10_000)
      for (const [k, v] of hits) if (v.resetAt < now) hits.delete(k);
    return true;
  }
  return ++entry.count <= MAX_PER_WINDOW;
}

const ownHost = (() => {
  try {
    return new URL(env.appUrl).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
})();

visitsRouter.post(
  "/",
  asyncHandler(async (req, res) => {
    res.status(204).end(); // the page never waits for this, and never sees an error from it
    try {
      await count(req);
    } catch {
      /* a lost count is not worth a failed request */
    }
  }),
);

async function count(req: import("express").Request) {
  const ua = req.get("user-agent") ?? "";
  if (isBot(ua) || !allow(req.ip ?? "unknown")) return;
  const parsed = body.safeParse(req.body);
  if (!parsed.success) return;
  const path = visitPath(parsed.data.path);
  if (!path) return;
  // the site's own administrators are not counted
  if (req.userId) {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: { role: true },
    });
    if (user?.role === "ADMIN") return;
  }
  const day = tehranDay();
  const visitor = visitorKey(day, req.ip ?? "", ua, env.sessionSecret);
  const source = sourceOf(parsed.data.ref ?? "", ua, ownHost);
  await prisma.siteVisit.upsert({
    where: { day_visitor_path: { day, visitor, path } },
    update: {},
    create: { day, visitor, path, source },
  });
}

/** GET /api/admin/visits?days=30 — visitors and page views by day, page, source and template tried. */
adminVisitsRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const days = Math.min(365, Math.max(1, Number(req.query.days) || 30));
    const today = tehranDay();
    const from = tehranDay(Date.now() - (days - 1) * 24 * 60 * 60 * 1000);
    const week = tehranDay(Date.now() - 6 * 24 * 60 * 60 * 1000);
    const n = (x: bigint | number) => Number(x);

    const [byDay, byPage, bySource, all] = await Promise.all([
      prisma.$queryRaw<{ day: string; visitors: bigint; views: bigint }[]>`
        SELECT day, COUNT(DISTINCT visitor) AS visitors, COUNT(*) AS views FROM "SiteVisit"
        WHERE day >= ${from} GROUP BY day ORDER BY day`,
      prisma.$queryRaw<{ path: string; visitors: bigint; views: bigint }[]>`
        SELECT path, COUNT(DISTINCT day || visitor) AS visitors, COUNT(*) AS views FROM "SiteVisit"
        WHERE day >= ${from} GROUP BY path ORDER BY visitors DESC LIMIT 60`,
      prisma.$queryRaw<{ source: string; visitors: bigint }[]>`
        SELECT source, COUNT(DISTINCT day || visitor) AS visitors FROM "SiteVisit"
        WHERE day >= ${from} GROUP BY source ORDER BY visitors DESC`,
      prisma.$queryRaw<
        { visitors: bigint; views: bigint; first: string | null }[]
      >`
        SELECT COUNT(DISTINCT day || visitor) AS visitors, COUNT(*) AS views, MIN(day) AS first FROM "SiteVisit"`,
    ]);

    const daily = byDay.map((d) => ({
      day: d.day,
      visitors: n(d.visitors),
      views: n(d.views),
    }));
    const sum = (since: string, key: "visitors" | "views") =>
      daily.filter((d) => d.day >= since).reduce((t, d) => t + d[key], 0);
    const pages = byPage.map((p) => ({
      path: p.path,
      visitors: n(p.visitors),
      views: n(p.views),
    }));

    res.json({
      days,
      today: { visitors: sum(today, "visitors"), views: sum(today, "views") },
      week: { visitors: sum(week, "visitors"), views: sum(week, "views") },
      range: { visitors: sum(from, "visitors"), views: sum(from, "views") },
      allTime: {
        visitors: n(all[0]?.visitors ?? 0),
        views: n(all[0]?.views ?? 0),
        since: all[0]?.first ?? null,
      },
      daily,
      pages: pages.filter((p) => !p.path.startsWith("/try/")).slice(0, 15),
      templates: pages
        .filter((p) => p.path.startsWith("/try/"))
        .map((p) => ({ id: p.path.slice(5), visitors: p.visitors })),
      sources: VISIT_SOURCES.map((s) => ({
        source: s,
        visitors: n(bySource.find((b) => b.source === s)?.visitors ?? 0),
      }))
        .filter((s) => s.visitors > 0)
        .sort((a, b) => b.visitors - a.visitors),
    });
  }),
);
