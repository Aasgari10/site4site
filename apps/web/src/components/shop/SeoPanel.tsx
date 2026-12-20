// The site's SEO settings: how the home page and each inner page look in Google, the picture shown when
// a link is shared, keeping the site out of search results, and the Search Console verification code.
// Stored in data.site.seo; anything left empty is made from the site's own content when it is published.
// Shown as a tab of the site's management panel, or on its own for templates without one.

import type { ResumeData } from "@rb/schema";
import { BUSINESS_TYPE, PRIVATE_PAGES, buildSeo, pageTitle, type TemplateDefinition } from "@rb/templates";
import { Field, ImagePicker } from "./fields";
import { P, Pf, dateLocale, numLocale, panelLang, pnum } from "./panelLang";

type Seo = NonNullable<NonNullable<ResumeData["site"]>["seo"]>;

const fa = (n: number) => n.toLocaleString(numLocale());

/** How each business type is named to the owner. */
const TYPE_LABEL = (): Record<string, string> => ({
  ClothingStore: P("فروشگاه پوشاک"),
  Florist: P("گل‌فروشی"),
  Restaurant: P("رستوران"),
  CafeOrCoffeeShop: P("کافه"),
  BeautySalon: P("سالن زیبایی"),
  ProfessionalService: P("خدمات حرفه‌ای"),
  EntertainmentBusiness: P("مجموعه‌ی تفریحی"),
  LodgingBusiness: P("اقامتگاه"),
  MedicalBusiness: P("مرکز درمانی"),
  ToyStore: P("فروشگاه اسباب‌بازی"),
  GroceryStore: P("سوپرمارکت"),
  BookStore: P("کتاب‌فروشی"),
  HomeGoodsStore: P("فروشگاه لوازم خانگی"),
  JewelryStore: P("طلا و جواهر"),
  Bakery: P("شیرینی‌پزی"),
  ExerciseGym: P("باشگاه ورزشی"),
  PetStore: P("پت‌شاپ"),
  HomeAndConstructionBusiness: P("معماری و دکوراسیون"),
});

/** Pages with their own settings elsewhere (products, posts) or none at all (cart, accounts). */
const ownPage = (p: string) => p !== "/" && !PRIVATE_PAGES.some((x) => p === x || p.startsWith(x + "/")) && !/^\/(product|room|blog|category|projects|page)\//.test(p);

/** A search result as Google shows it. */
function Serp({ title, url, description }: { title: string; url: string; description: string }) {
  return (
    <div className="shm-serp seo-serp" aria-label={P("پیش‌نمایش در گوگل")}>
      <small dir="ltr">{url}</small>
      <b>{title}</b>
      <span>{description || "—"}</span>
    </div>
  );
}

export function SeoPanel({ data, onData, template }: { data: ResumeData; onData: (data: ResumeData) => void; template: TemplateDefinition }) {
  const seo: Seo = data.site?.seo ?? {};
  const set = (next: Partial<Seo>) => onData({ ...data, site: { gallery: [], ...data.site, seo: { ...seo, ...next } } });
  const setPage = (path: string, next: { title?: string; description?: string }) => {
    const pages = { ...(seo.pages ?? {}) };
    const merged = { ...pages[path], ...next };
    if (!merged.title && !merged.description) delete pages[path];
    else pages[path] = merged;
    set({ pages: Object.keys(pages).length ? pages : undefined });
  };

  // What the page would say with nothing written here.
  const made = buildSeo({ ...data, site: { gallery: [], ...data.site, seo: undefined } }, {}, undefined, template.id);
  const title = seo.title?.trim() || made.title;
  const description = seo.description?.trim() || made.description;
  const pages = (template.pages ? template.pages(data) : []).filter(ownPage);
  const business = BUSINESS_TYPE[template.id];

  return (
    <div className="seo-pane">
      <p className="seo-lead">
        {P("این‌ها تعیین می‌کنند سایت در گوگل و وقتی لینکش را در تلگرام، واتس‌اپ یا اینستاگرام می‌فرستید چطور دیده شود. هر خانه‌ای که خالی بماند، از محتوای خود سایت ساخته")}
        {P("می‌شود.")}
      </p>

      <section className="seo-box">
        <h3>{P("صفحه‌ی اول")}</h3>
        <Serp title={title} url="your-site.ir" description={description} />
        <Field label={Pf("عنوان در نتایج جست‌وجو ({0} از ۷۰)", fa((seo.title ?? "").length))} hint={P("اسم کسب‌وکار و کاری که می‌کنید؛ مثلاً «کافه کافتو | قهوه‌ی تخصصی در شیراز»")}>
          <input value={seo.title ?? ""} maxLength={70} placeholder={made.title} onChange={(e) => set({ title: e.target.value || undefined })} />
        </Field>
        <Field label={Pf("توضیح در نتایج جست‌وجو ({0} از ۱۶۰)", fa((seo.description ?? "").length))} hint={P("یک یا دو جمله که بازدیدکننده را به کلیک ترغیب کند.")}>
          <textarea rows={3} maxLength={160} value={seo.description ?? ""} placeholder={made.description} onChange={(e) => set({ description: e.target.value || undefined })} />
        </Field>
        <Field label={P("عکس اشتراک‌گذاری")} hint={P("وقتی لینک سایت فرستاده می‌شود، این عکس کنارش نشان داده می‌شود. بهترین اندازه: ۱۲۰۰ در ۶۳۰.")}>
          <span className="seo-image">
            {seo.image && <img src={seo.image} alt="" />}
            <ImagePicker value={seo.image} onChange={(url) => set({ image: url })} />
            {seo.image && (
              <button type="button" className="btn ghost small" onClick={() => set({ image: undefined })}>
                {P("حذف")}
              </button>
            )}
          </span>
        </Field>
      </section>

      {pages.length > 0 && (
        <section className="seo-box">
          <h3>{P("صفحه‌های دیگر")}</h3>
          <p className="muted small">{P("محصول‌ها و نوشته‌های بلاگ تنظیمات سئوی خودشان را دارند (در فرم هر کدام).")}</p>
          {pages.map((p) => {
            const own = seo.pages?.[p] ?? {};
            const name = pageTitle(data, p) || p;
            return (
              <details key={p} className="shm-seo">
                <summary>
                  {name} <small dir="ltr">{p}</small>
                  {(own.title || own.description) && <i className="seo-set">{P("تنظیم شده")}</i>}
                </summary>
                <Field label={Pf("عنوان ({0} از ۷۰)", fa((own.title ?? "").length))}>
                  <input value={own.title ?? ""} maxLength={70} placeholder={`${name} | ${title}`} onChange={(e) => setPage(p, { title: e.target.value || undefined })} />
                </Field>
                <Field label={Pf("توضیح ({0} از ۱۶۰)", fa((own.description ?? "").length))}>
                  <textarea rows={2} maxLength={160} value={own.description ?? ""} placeholder={description} onChange={(e) => setPage(p, { description: e.target.value || undefined })} />
                </Field>
              </details>
            );
          })}
        </section>
      )}

      <section className="seo-box">
        <h3>{P("گوگل")}</h3>
        <Field label={P("کد تأیید Google Search Console")} hint={P("در Search Console روش «HTML tag» را انتخاب کنید و فقط مقدار content را این‌جا بگذارید.")}>
          <input value={seo.google ?? ""} maxLength={100} dir="ltr" placeholder={P("مثلاً abc123XYZ…")} onChange={(e) => set({ google: e.target.value.replace(/[^\w-]/g, "") || undefined })} />
        </Field>
        <label className="seo-check">
          <input type="checkbox" checked={Boolean(seo.noindex)} onChange={(e) => set({ noindex: e.target.checked || undefined })} />
          {P("سایت در نتایج جست‌وجو نیاید (برای وقتی که هنوز آماده نیست)")}
        </label>
      </section>

      <section className="seo-box seo-auto">
        <h3>{P("خودکار، بدون تنظیم")}</h3>
        <ul>
          <li>{P("نقشه‌ی سایت (sitemap.xml) با همه‌ی صفحه‌ها و محصول‌ها، و فایل robots.txt برای گوگل")}</li>
          <li>{business ? Pf("معرفی سایت به گوگل به‌عنوان «{0}» با نام، تلفن و آدرس", TYPE_LABEL()[business] ?? P("کسب‌وکار")) : P("معرفی صاحب سایت به گوگل با نام، عنوان شغلی و شبکه‌های اجتماعی")}</li>
          <li>{P("عنوان و عکس مناسب برای اشتراک لینک در شبکه‌های اجتماعی")}</li>
          <li>{P("سبد خرید، صفحه‌ی پرداخت و حساب کاربری از نتایج جست‌وجو بیرون می‌مانند")}</li>
          <li>{P("صفحه‌ها روی سرور ساخته می‌شوند و سریع باز می‌شوند؛ گوگل همه‌ی محتوا را می‌خواند")}</li>
        </ul>
      </section>
    </div>
  );
}
