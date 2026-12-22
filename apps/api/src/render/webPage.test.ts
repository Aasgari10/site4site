import { test } from "node:test";
import assert from "node:assert/strict";
import { classify, pageUrl, renderMainRobots, renderMainSitemap, renderWebPage } from "./webPage";
import { shortLinkTarget } from "@rb/schema";

const SHELL = `<!doctype html>
<html lang="fa" dir="rtl">
  <head>
    <meta charset="UTF-8" />
    <title>site4site | default</title>
    <meta name="description" content="default description" />
    <meta property="og:title" content="default" />
    <meta property="og:image" content="/og.jpg" />
    <meta name="twitter:card" content="summary_large_image" />
    <script type="module" src="/assets/index-abc.js"></script>
  </head>
  <body>
    <div id="root"></div>
  </body>
</html>`;
const BASE = "https://site4site.ir";
const input = { shell: SHELL, base: BASE, templates: ["کافتو (کافه)", "پاپو (پت‌شاپ)"], posts: [] };

test("web pages: public pages, posts, app pages and missing addresses", () => {
  assert.deepEqual(classify("/"), { kind: "public", path: "/" });
  assert.deepEqual(classify("/pricing/"), { kind: "public", path: "/pricing" });
  assert.deepEqual(classify("/blog/" + encodeURIComponent("سئو-سایت")), { kind: "post", slug: "سئو-سایت" });
  assert.equal(classify("/account/orders").kind, "app");
  assert.equal(classify("/resumes/new").kind, "app");
  assert.equal(classify("/admin").kind, "app");
  assert.equal(classify("/nothing-here").kind, "missing");
  assert.equal(classify("/blog/a/b").kind, "missing");
  assert.equal(classify("/%E0%A4%A").kind, "missing"); // broken encoding
});

test("web pages: a public page gets its own head, structured data and text, once", () => {
  const { status, html } = renderWebPage({ ...input, route: { kind: "public", path: "/pricing" } });
  assert.equal(status, 200);
  assert.equal(html.match(/<title>/g)?.length, 1);
  assert.match(html, /<title>تعرفه طراحی سایت \| site4site<\/title>/);
  assert.equal(html.match(/name="description"/g)?.length, 1);
  assert.equal(html.match(/property="og:title"/g)?.length, 1);
  assert.match(html, /<link rel="canonical" href="https:\/\/site4site\.ir\/pricing">/);
  assert.match(html, /<meta property="og:image" content="https:\/\/site4site\.ir\/og\.jpg">/);
  assert.match(html, /"@type":"BreadcrumbList"/);
  assert.match(html, /<noscript><div dir="rtl" lang="fa"><nav>.*<h1>تعرفه طراحی سایت<\/h1>.*بسته‌ی حرفه‌ای/s);
  assert.match(html, /<\/noscript><div id="root"><\/div>/);
  assert.match(html, /src="\/assets\/index-abc\.js"/); // the app's script is kept
  assert.doesNotMatch(html, /name="robots"/);
});

test("web pages: home has the organization and the site; templates are listed", () => {
  const { html } = renderWebPage({ ...input, route: { kind: "public", path: "/" } });
  assert.match(html, /<link rel="canonical" href="https:\/\/site4site\.ir\/">/);
  assert.match(html, /"@type":"Organization"/);
  assert.match(html, /"@type":"WebSite"/);
  assert.match(html, /"logo":"https:\/\/site4site\.ir\/icon-512\.png"/);
  assert.match(html, /<li>پاپو \(پت‌شاپ\)<\/li>/);
});

test("web pages: a post is an article with its body, cover and dates; text is escaped", () => {
  const post = {
    slug: "سئو-سایت",
    title: "سئو <b>سایت</b>",
    summary: "خلاصه",
    coverUrl: "/_uploads/cover.jpg",
    publishedAt: new Date("2026-12-01T10:00:00Z"),
    updatedAt: new Date("2026-12-05T10:00:00Z"),
    body: "مقدمه\n\n## بخش اول\n\n- یک\n- دو\n\n> نقل <script>",
  };
  const { status, html } = renderWebPage({ ...input, route: { kind: "post", slug: post.slug }, post });
  assert.equal(status, 200);
  assert.match(html, /<title>سئو &lt;b&gt;سایت&lt;\/b&gt; \| بلاگ site4site<\/title>/);
  assert.match(html, /<meta property="og:type" content="article">/);
  assert.match(html, /<meta property="og:image" content="https:\/\/site4site\.ir\/_uploads\/cover\.jpg">/);
  assert.match(html, new RegExp(`<link rel="canonical" href="https://site4site\\.ir/blog/${encodeURIComponent(post.slug)}">`));
  assert.match(html, /"@type":"BlogPosting"/);
  assert.match(html, /"datePublished":"2026-12-01T10:00:00.000Z"/);
  assert.match(html, /<h2 id="s1">بخش اول<\/h2><ul><li>یک<\/li><li>دو<\/li><\/ul><blockquote>نقل &lt;script&gt;<\/blockquote>/);
  assert.doesNotMatch(html, /<b>سایت/);
});

test("web pages: missing posts and addresses are 404 and kept out of search; app pages only out of search", () => {
  const missing = renderWebPage({ ...input, route: { kind: "post", slug: "x" } });
  assert.equal(missing.status, 404);
  assert.match(missing.html, /<meta name="robots" content="noindex">/);
  assert.equal(missing.html.match(/<title>/g)?.length, 1);
  assert.equal(renderWebPage({ ...input, route: { kind: "missing" } }).status, 404);
  const app = renderWebPage({ ...input, route: { kind: "app" } });
  assert.equal(app.status, 200);
  assert.match(app.html, /<meta name="robots" content="noindex">/);
  assert.match(app.html, /<title>site4site \| default<\/title>/);
});

test("web pages: robots and sitemap of the main site", () => {
  const robots = renderMainRobots(BASE);
  assert.match(robots, /Disallow: \/admin/);
  assert.doesNotMatch(robots, /Disallow: \/api/); // the pages read the API when search engines run them
  assert.match(robots, /Sitemap: https:\/\/site4site\.ir\/sitemap\.xml/);
  const xml = renderMainSitemap(BASE, [{ slug: "سلام", title: "t", summary: "s", coverUrl: null, publishedAt: new Date("2026-12-01"), updatedAt: new Date("2026-12-03") }]);
  assert.match(xml, /<loc>https:\/\/site4site\.ir\/<\/loc>/);
  assert.match(xml, /<loc>https:\/\/site4site\.ir\/pricing<\/loc>/);
  assert.match(xml, /<url><loc>https:\/\/site4site\.ir\/blog<\/loc><lastmod>2026-12-03<\/lastmod><\/url>/);
  assert.match(xml, new RegExp(`<loc>${pageUrl(BASE, "/blog/سلام")}</loc><lastmod>2026-12-03</lastmod>`));
});

test("short addresses open their template to try; other paths are not short addresses", () => {
  assert.equal(shortLinkTarget("/escape"), "/resume/new?site=escape-site");
  assert.equal(shortLinkTarget("/gym"), "/resume/new?site=pulad-site");
  assert.equal(shortLinkTarget("/cafe"), "/resume/new?site=kafe-site");
  assert.equal(shortLinkTarget("/Escape/"), "/resume/new?site=escape-site");
  assert.equal(shortLinkTarget("/templates"), null);
  assert.equal(shortLinkTarget("/escape/x"), null);
});

test("contact details come from the server's settings, not the code, and reach the app in the page", () => {
  const contact = { phone: "09120000000", telegram: "example_tg", instagram: "example_ig" };
  const { html } = renderWebPage({ ...input, route: { kind: "public", path: "/contact" }, contact });
  assert.match(html, /window\.__S4S_CONTACT__=\{"phone":"09120000000"/);
  assert.match(html, /t\.me\/example_tg/);
  const empty = renderWebPage({ ...input, route: { kind: "public", path: "/contact" } }).html;
  assert.match(empty, /window\.__S4S_CONTACT__=\{"phone":"","telegram":"","instagram":""\}/);
  assert.doesNotMatch(empty, /t\.me\//);
});

