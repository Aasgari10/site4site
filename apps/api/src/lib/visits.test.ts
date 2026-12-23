import { test } from "node:test";
import assert from "node:assert/strict";
import { isBot, sourceOf, tehranDay, visitorKey, visitPath } from "./visits";

const CHROME = "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36";

test("where a visitor came from", () => {
  assert.equal(sourceOf("", `${CHROME} Instagram 300.0`, "site4site.ir"), "instagram");
  assert.equal(sourceOf("https://l.instagram.com/", CHROME, "site4site.ir"), "instagram");
  assert.equal(sourceOf("https://www.google.com/", CHROME, "site4site.ir"), "google");
  assert.equal(sourceOf("https://t.me/", CHROME, "site4site.ir"), "telegram");
  assert.equal(sourceOf("https://m.facebook.com/", CHROME, "site4site.ir"), "facebook");
  assert.equal(sourceOf("https://example.com/x", CHROME, "site4site.ir"), "other");
  assert.equal(sourceOf("https://site4site.ir/templates", CHROME, "site4site.ir"), "direct");
  assert.equal(sourceOf("", CHROME, "site4site.ir"), "direct");
});

test("only the public pages, blog posts and template try-outs are counted", () => {
  assert.equal(visitPath("/"), "/");
  assert.equal(visitPath("/templates/?x=1"), "/templates");
  assert.equal(visitPath("/blog/some-post"), "/blog/some-post");
  assert.equal(visitPath("/try/escape-site"), "/try/escape-site");
  assert.equal(visitPath("/admin"), null);
  assert.equal(visitPath("/account/orders"), null);
  assert.equal(visitPath("/try/../etc"), null);
});

test("crawlers are not people; a visitor key lasts one day", () => {
  assert.equal(isBot("Googlebot/2.1"), true);
  assert.equal(isBot("facebookexternalhit/1.1"), true);
  assert.equal(isBot(""), true);
  assert.equal(isBot(CHROME), false);
  const a = visitorKey("2026-12-14", "1.2.3.4", CHROME, "s");
  assert.equal(a, visitorKey("2026-12-14", "1.2.3.4", CHROME, "s"));
  assert.notEqual(a, visitorKey("2026-12-15", "1.2.3.4", CHROME, "s"));
  assert.equal(tehranDay(Date.UTC(2026, 11, 13, 21, 0)), "2026-12-14"); // 00:30 local time
});
