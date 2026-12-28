/** @jsxRuntime automatic @jsxImportSource react */
// Renders every registered template with complete and empty data, so new templates are covered automatically.
import { test } from "node:test";
import assert from "node:assert/strict";
import { renderToStaticMarkup } from "react-dom/server";
import { defaultTheme, emptyResume } from "@rb/schema";
import { TEMPLATES, resolvePage, sampleResume } from "@rb/templates";

for (const { id, component: Template } of Object.values(TEMPLATES)) {
  for (const locale of ["fa", "en"] as const) {
    test(`template ${id} (${locale}): renders sample and empty resumes`, () => {
      const theme = defaultTheme(id, locale);
      const full = renderToStaticMarkup(<Template data={sampleResume(locale)} theme={theme} />);
      assert.ok(full.includes(sampleResume(locale).basics.fullName));
      assert.ok(full.includes(`dir="${locale === "fa" ? "rtl" : "ltr"}"`));

      const empty = renderToStaticMarkup(<Template data={emptyResume(locale)} theme={theme} />);
      assert.ok(empty.length > 0);
    });
  }
}

test("multi-page templates render every page and reject unknown ones", () => {
  for (const t of Object.values(TEMPLATES).filter((x) => x.pages)) {
    const data = sampleResume("fa");
    const pages = t.pages!(data);
    assert.equal(pages[0], "/");
    for (const page of pages) {
      assert.equal(resolvePage(t, data, page + "/"), page);
      const html = renderToStaticMarkup(<t.component data={data} theme={defaultTheme(t.id, "fa")} page={page} link={(p) => `/s/x${p}`} />);
      assert.ok(!html.includes("پیدا نشد"), `${t.id} ${page}`);
      assert.ok(html.includes('href="/s/x/"') || html.includes('href="/s/x'), `${t.id} ${page} links`);
    }
    assert.equal(resolvePage(t, data, "/nope"), null);
    assert.equal(resolvePage(t, emptyResume("fa"), "/projects/none"), null);
  }
});

// Templates translated to English: in English, every page of the English sample shows no right-to-left text.
const ENGLISH_READY = ["sepid-portfolio", "kafe-site", "escape-site", "pardeh-site", "barg-shop", "tanin-site", "grogin-shop", "pulad-site", "papo-shop", "homemart-shop", "arka-site", "ashiyaneh-site", "golsara-shop", "ladiva-site", "therapy-site", "cropit-site", "narenj-site", "juno-shop", "boutique-shop", "shirin-shop", "zarin-shop", "patio-shop", "minimal-portfolio", "vitrine-portfolio", "aseman-portfolio", "grid-portfolio", "vcard-portfolio", "code-portfolio", "simple-portfolio", "studio-portfolio", "split-portfolio", "bento-portfolio"];
test("English templates show no Persian on any page", () => {
  for (const id of ENGLISH_READY) {
    const t = TEMPLATES[id]!;
    const data = t.sample ? t.sample("en") : sampleResume("en");
    for (const page of t.pages ? t.pages(data) : ["/"]) {
      const html = renderToStaticMarkup(<t.component data={data} theme={defaultTheme(id, "en")} page={page} link={(p) => `/s/x${p}`} />);
      const text = html.replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ");
      const persian = text.match(/[؀-ۿ][؀-ۿ‌ ]*/g);
      assert.equal(persian, null, `${id} ${page}: ${persian?.slice(0, 5).join(" | ")}`);
    }
  }
});

test("an English render does not leak into the next Persian one", () => {
  const t = TEMPLATES["escape-site"]!;
  renderToStaticMarkup(<t.component data={t.sample!("en")} theme={defaultTheme(t.id, "en")} page="/appointment" link={(p) => p} />);
  const fa = renderToStaticMarkup(<t.component data={t.sample!("fa")} theme={defaultTheme(t.id, "fa")} page="/appointment" link={(p) => p} />);
  assert.ok(!fa.includes("Pick a day") && fa.includes("یک روز را انتخاب کنید"));
});
