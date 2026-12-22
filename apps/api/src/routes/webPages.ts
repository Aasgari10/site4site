// The pages of site4site itself, robots.txt and the sitemap, for requests nginx passes here with the
// header "X-Site4site-Page: 1" (see deploy/server/nginx-site4site.conf): page addresses that are not a
// file of the built app. Anything else goes on to the other routes. When this fails (for example the built
// app is missing), it answers 503 and nginx sends the plain index.html instead, as before.

import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { Router, type Response } from "express";
import { SITE_TEMPLATES } from "@rb/templates";
import { prisma } from "../db";
import { env } from "../env";
import { shortLinkTarget } from "@rb/schema";
import { classify, renderMainRobots, renderMainSitemap, renderWebPage, type BlogCardData } from "../render/webPage";

export const PAGE_HEADER = "x-site4site-page";

export const webPagesRouter = Router();

// The built web app: next to dist/ after the build (apps/api/dist → apps/web/dist), or from src/ in development.
const here = dirname(fileURLToPath(import.meta.url));
const shellFile = [process.env.WEB_DIST && resolve(process.env.WEB_DIST, "index.html"), resolve(here, "../../web/dist/index.html"), resolve(here, "../../../web/dist/index.html")]
  .filter((f): f is string => Boolean(f))
  .find((f) => existsSync(f));

let cached: { mtime: number; html: string } | null = null;
/** The built index.html, read again when a new build replaces it. */
function shell(): string {
  if (!shellFile) throw new Error("apps/web/dist/index.html not found");
  const mtime = statSync(shellFile).mtimeMs;
  if (!cached || cached.mtime !== mtime) cached = { mtime, html: readFileSync(shellFile, "utf8") };
  return cached.html;
}

const TEMPLATE_NAMES = SITE_TEMPLATES.map((t) => t.name);

async function publishedPosts(): Promise<BlogCardData[]> {
  return prisma.blogPost.findMany({
    where: { published: true },
    orderBy: { publishedAt: "desc" },
    take: 500,
    select: { slug: true, title: true, summary: true, coverUrl: true, publishedAt: true, updatedAt: true },
  });
}

function send(res: Response, status: number, type: string, body: string) {
  res
    .status(status)
    .set({
      "Content-Type": `${type}; charset=utf-8`,
      // Always checked again: the page names the current build's scripts.
      "Cache-Control": "no-cache",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin",
    })
    .send(body);
}

webPagesRouter.get("*", async (req, res, next) => {
  if (req.get(PAGE_HEADER) !== "1") return next();
  try {
    if (req.path === "/robots.txt") return send(res, 200, "text/plain", renderMainRobots(env.appUrl));
    const short = shortLinkTarget(req.path);
    if (short) return res.redirect(302, short);
    if (req.path === "/sitemap.xml") return send(res, 200, "application/xml", renderMainSitemap(env.appUrl, await publishedPosts()));

    const route = classify(req.path);
    const needsPosts = route.kind === "public" && route.path === "/blog";
    const posts = needsPosts ? await publishedPosts() : [];
    const post =
      route.kind === "post"
        ? (await prisma.blogPost.findFirst({
            where: { slug: route.slug, published: true },
            select: { slug: true, title: true, summary: true, coverUrl: true, publishedAt: true, updatedAt: true, body: true },
          })) ?? undefined
        : undefined;
    const page = renderWebPage({ shell: shell(), base: env.appUrl, route, templates: TEMPLATE_NAMES, posts, post, contact: env.site4siteContact });
    send(res, page.status, "text/html", page.html);
  } catch (err) {
    console.error("web page failed:", err);
    res.status(503).set("Cache-Control", "no-store").send("unavailable");
  }
});
