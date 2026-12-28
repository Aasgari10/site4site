/** @jsxRuntime automatic @jsxImportSource react */
// Pinned per file: this package is compiled by different tools (Vite, tsx, tsup).
// A real estate agency: a photo hero with a search box (deal, type, city, bedrooms), services,
// featured listing cards, a "why us" band with a request form, property types, cities and the blog.
// Listings are the shop's products: the category is the property type, the specs hold deal, city,
// address, size, rooms and year; viewings are booked with the consultation calendar.

import type { CSSProperties, ReactNode } from "react";
import { defaultSchedule, emptyVisitor, formatToman, priceCart, takenFor, unitPrice, type Product, type ResumeData, type Schedule, type Shop, type Visitor } from "@rb/schema";
import { WebPage, webCtx, type Ctx } from "./kit";
import { safeUrl } from "../format";
import { sampleImage, sampleResume } from "../sample";
import type { TemplateProps } from "../types";
import { FormMeta, Icon, Opt, PageLink, Socials, blockOn, ed, item, outside, partsCss } from "./parts";
import { ZoomOpen } from "./zoom";
import { L, Lf, templateLocale, useTemplateLang } from "../i18n";
import { toDollars } from "../usd";
import { ASHIYANEH_EN } from "./ashiyaneh.en";
import { ashiyanehSampleEn } from "./ashiyaneh.sample-en";
import { AccountPage, CouponBox, hasChoices, InfoPage, infoPages, onSale, OptionPicker, percentOff, Reviews, saleProducts, shopkitCss, SORTS, SpecsTable, Stars, timeLeft, filterProducts, PriceFilterBox } from "./shopkit";
import { mapEmbed } from "./golsara";
import { BookingPicker, TrackBooking, bookingCss } from "./booking";

export const ASHIYANEH_BLOCKS = [
  { key: "services", label: L("خدمات (خرید، فروش، اجاره)") },
  { key: "featured", label: L("آگهی‌های ویژه") },
  { key: "inquiry", label: L("چرا ما و فرم درخواست ملک") },
  { key: "types", label: L("نوع ملک‌ها") },
  { key: "sale", label: L("تازه‌ترین‌های فروش") },
  { key: "cities", label: L("محله‌ها و شهرها") },
  { key: "blog", label: L("بلاگ") },
  { key: "contact", label: L("نوار تماس") },
] as const;

/** Pages the owner can switch off; their menu items go with them. */
export const ASHIYANEH_OPTIONAL_PAGES = [
  { path: "/about", label: L("صفحه‌ی درباره‌ی ما") },
  { path: "/blog", label: L("صفحه‌ی بلاگ") },
] as const;

/** Goods of the shop: every product but the services and the plans. */
const visible = (shop: Shop | undefined) => {
  const not = new Set([shop?.showcaseCategoryId, shop?.plansCategoryId].filter(Boolean));
  return (shop?.products ?? []).filter((p) => !p.hidden && !p.trashed && p.name.trim() && !(p.categoryId && not.has(p.categoryId)));
};
const livePosts = (shop: Shop | undefined) => (shop?.posts ?? []).filter((p) => !p.hidden && p.title.trim());
const pageOn = (data: ResumeData, path: string) => !(data.site?.hiddenPages ?? []).includes(path);

/** Every page of the site: one per project and post, the consultation and the client pages. */
export function ashiyanehPages(data: ResumeData): string[] {
  const shop = data.site?.shop;
  const own = ASHIYANEH_OPTIONAL_PAGES.map((p) => p.path).filter((p) => pageOn(data, p));
  const posts = pageOn(data, "/blog") ? livePosts(shop).map((p) => `/blog/${p.id}`) : [];
  const info = infoPages(shop).filter((p) => p !== "/contact");
  return ["/", ...own, "/listings", ...projectsOf(shop).map((p) => `/property/${p.id}`), "/contact", "/consult", ...posts, "/account", "/track", ...info];
}

type View = { ctx: Ctx; shop: Shop; link: (p: string) => string; editing: boolean; visitor: Visitor; page: string };

export function AshiyanehSite(props: TemplateProps) {
  const ctx = webCtx(props);
  useTemplateLang(ctx.data.locale, ASHIYANEH_EN);
  const shop: Shop = ctx.data.site?.shop ?? { categories: [], products: [] };
  const page = ashiyanehPages(ctx.data).includes(props.page ?? "/") ? (props.page ?? "/") : "/";
  const view: View = { ctx, shop, link: props.link ?? ((p) => p), editing: Boolean(props.editing), visitor: props.visitor ?? emptyVisitor(), page };
  const [kind, id] = page.split("/").filter(Boolean);
  let body: ReactNode;
  if (page === "/") body = <Home {...view} />;
  else if (kind === "listings") body = <ListingsPage {...view} />;
  else if (kind === "property") body = <PropertyPage {...view} id={id!} />;
  else if (kind === "consult") body = <Consult {...view} />;
  else if (kind === "account") body = <Account {...view} />;
  else if (kind === "about") body = <About {...view} />;
  else if (kind === "blog") body = id ? <Post {...view} id={id} /> : <Blog {...view} />;
  else if (kind === "track") body = <Track {...view} />;
  else if (kind === "contact") body = <Contact {...view} />;
  else
    body = (
      <>
        <PageTop view={view} title={L("اطلاعات")} />
        <div className="as-wrap as-sec">
          <InfoPage data={ctx.data} page={page} link={view.link} editing={view.editing} visitor={view.visitor} />
        </div>
      </>
    );
  return (
    <WebPage ctx={ctx} className={`as${page === "/" ? " as-home" : ""}`} css={partsCss + shopkitCss + bookingCss + css}>
      <Header {...view} />
      <main className="as-main" key={page}>
        {body}
      </main>
      <Footer {...view} />
      {!view.visitor.customer && <LoginPopup view={view} />}
    </WebPage>
  );
}

/* ───────────── Small pieces ───────────── */

const SVG: Record<string, string> = {
  bag: "M5.5 8h13l-1 12.5h-11z M9 10.5V7a3 3 0 0 1 6 0v3.5",
  search: "M10.8 4a6.8 6.8 0 1 0 0 13.6 6.8 6.8 0 0 0 0-13.6z M15.8 15.8 20.5 20.5",
  heart: "M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.4 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z",
  user: "M12 4a3.8 3.8 0 1 0 0 7.6A3.8 3.8 0 0 0 12 4z M4.5 20.5a7.5 7.5 0 0 1 15 0",
  home: "M4 11 12 4l8 7 M6 9.5V20h12V9.5",
  close: "M6 6l12 12M18 6 6 18",
  menu: "M3 6h18M3 12h18M3 18h18",
  trash: "M5 7h14 M10 7V5h4v2 M7 7l1 13h8l1-13",
  down: "M6 9l6 6 6-6",
  up: "M6 15l6-6 6 6",
  right: "M9 5l7 7-7 7",
  left: "M15 5l-7 7 7 7",
  store: "M4 10 5.5 5h13L20 10 M4 10h16v10H4z M9.5 20v-5h5v5 M4 10a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0",
  phone: "M6.5 3.5h3l1.5 4.5-2 1.5a11 11 0 0 0 5.5 5.5l1.5-2 4.5 1.5v3a2 2 0 0 1-2 2A16 16 0 0 1 4.5 5.5a2 2 0 0 1 2-2z",
  pin: "M12 21s-6.5-5.8-6.5-11a6.5 6.5 0 0 1 13 0c0 5.2-6.5 11-6.5 11z M12 7.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z",
  truck: "M3 7h11v9H3z M14 10h4l3 3v3h-7 M7 19a1.5 1.5 0 1 0 0-.1 M17 19a1.5 1.5 0 1 0 0-.1",
  shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z M9 12l2 2 4-4",
  card: "M3 6h18v12H3z M3 10h18 M7 15h4",
  undo: "M9 14 4 9l5-5 M4 9h10a6 6 0 0 1 0 12h-3",
  smile: "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17z M8.5 14a4.5 4.5 0 0 0 7 0 M9 9.5v.5 M15 9.5v.5",
  rocket: "M14 4c3-1 5.5-.5 6 0 .5.5 1 3-0 6l-6 6-6-6z M8 10l-3 1-2 3 4 0 M14 16l-1 3-3 2 0-4 M15 8.5a1 1 0 1 0 0 .1",
  gem: "M6 4h12l3 5-9 11L3 9z M3 9h18 M9 4l3 5 3-5 M12 9v11",
  clock: "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17z M12 7.5V12l3 2",
  eye: "M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
  expand: "M4 9V4h5 M20 9V4h-5 M4 15v5h5 M20 15v5h-5",
  question: "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17z M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6 M12 17v.01",
  gift: "M4 10h16v10H4z M3 7h18v3H3z M12 7v13 M12 7c-1-3-5-3.5-5-1.5S10 7 12 7c2 0 5-1 5-1.5S13 4 12 7",
  list: "M8 6h13 M8 12h13 M8 18h13 M3.5 6h.01 M3.5 12h.01 M3.5 18h.01",
  grid2: "M4 4h7v16H4z M13 4h7v16h-7z",
  grid3: "M3 4h5v16H3z M9.5 4h5v16h-5z M16 4h5v16h-5z",
  grid4: "M3 4h3.5v16H3z M8 4h3.5v16H8z M12.5 4H16v16h-3.5z M17.5 4H21v16h-3.5z",
  headset: "M4 14v-2a8 8 0 0 1 16 0v2 M4 14h3v6H5a1 1 0 0 1-1-1z M20 14h-3v6h2a1 1 0 0 0 1-1z",
  quote: "M5 17c0-4 1.5-7 5-9 M5 17h4v-4H5 M14 17c0-4 1.5-7 5-9 M14 17h4v-4h-4",
  fire: "M12 21c-3.9 0-6.5-2.7-6.5-6.3 0-3.4 2.4-5.6 3.7-8.7.4 1.8 1.3 3 2.6 3.7.2-2.9 1.6-5.4 3.7-6.7-.3 2.7.9 4.6 2 6.2 1.1 1.6 1.9 3.2 1.9 5.5 0 3.6-2.6 6.3-6.4 6.3z",
  scale: "M5 9h14l-1.5 11h-11z M9 9a3 3 0 0 1 6 0 M12 13v3",
  cake: "M4 20h16 M5 20v-6h14v6 M5 14c1.5 1.5 3 1.5 4.5 0s3-1.5 4.5 0 3 1.5 5 0 M12 10v4 M12 5.5c.9.9.9 2 0 2.5-.9-.5-.9-1.6 0-2.5z",
  calendar: "M4 6h16v14H4z M4 10h16 M8 3v4 M16 3v4",
  dumbbell: "M3 10v4 M6 7.5v9 M18 7.5v9 M21 10v4 M6 12h12",
  muscle: "M5 18c-1.5-4 0-9 3-11l2 2-1.5 2c1.5 1 3 .5 4-1 2 0 5 2 5.5 5 .5 3-2 5-5 5H8c-1.5 0-2.5-.7-3-2z",
  bolt: "M13 3 5 13.5h6L10 21l8-10.5h-6z",
  bike: "M5.5 17a3 3 0 1 0 0-.1 M18.5 17a3 3 0 1 0 0-.1 M5.5 17l4-8h6l3 8 M9.5 9 12 17h-6.5 M14 6h3",
  lotus: "M12 19c-4 0-8-2-9-6 3-.5 6 .5 9 3 3-2.5 6-3.5 9-3-1 4-5 6-9 6z M12 16c-2-2.5-2-6.5 0-10 2 3.5 2 7.5 0 10z",
  play: "M8 5v14l11-7z",
  check: "M5 12.5l4.5 4.5L19 7.5",
  arrow: "M7 17 17 7 M8 7h9v9",
  apple: "M12 7.5c-1.5-1-5-1.5-6.5 1.5S5 17 7.5 19.5c1.5 1.5 3 1 4.5.5 1.5.5 3 1 4.5-.5C19 17 20 12 18.5 9S13.5 6.5 12 7.5z M12 7.5c0-2 1-3.5 3-4",
  shirt: "M8 4 4 6.5l2 4 2-1V20h8V9.5l2 1 2-4L16 4c-.5 1.5-2 2.5-4 2.5S8.5 5.5 8 4z",
  users: "M9 4a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z M2.5 20a6.5 6.5 0 0 1 13 0 M16 4.5a3.5 3.5 0 0 1 0 6.5 M18 14a6 6 0 0 1 3.5 6",
  mail: "M4 6h16v12H4z M4 7l8 6 8-6",
  lock: "M6 11h12v9H6z M8.5 11V8a3.5 3.5 0 0 1 7 0v3",
  paw: "M12 13c-3 0-6 3.5-6 6 0 1.5 1.5 2 3 1.5 1-.3 2-.8 3-.8s2 .5 3 .8c1.5.5 3 0 3-1.5 0-2.5-3-6-6-6z M5 8.5a2 2.5 0 1 0 0 .1 M9.5 5a2 2.5 0 1 0 0 .1 M14.5 5a2 2.5 0 1 0 0 .1 M19 8.5a2 2.5 0 1 0 0 .1",
  bed: "M3 18v-7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v7 M3 14h18 M6 9V6.5A1.5 1.5 0 0 1 7.5 5h3A1.5 1.5 0 0 1 12 6.5V9 M3 18v2 M21 18v2",
  bath: "M4 12h16v3a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z M6 12V6a2 2 0 0 1 4 0 M7 19l-1 2 M17 19l1 2",
  area: "M4 4h16v16H4z M4 9h4 M4 14h2 M9 4v3 M14 4v4",
  thumb: "M7 11v9H4v-9z M7 11l4-7c1.5 0 2.5 1 2.2 2.5L12.5 10H19c1.2 0 2 1 1.8 2.2l-1.3 6.3c-.2 1-1 1.5-2 1.5H7",
};
const PERK_ICONS = ["truck", "shield", "card", "undo", "gem", "gift"];

function Svg({ name, className = "as-ico" }: { name: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d={SVG[name] ?? ""} />
    </svg>
  );
}

const fa = (n: number) => new Intl.NumberFormat(templateLocale() === "fa" ? "fa-IR" : "en-US").format(n);
const faDec = (n: number) => new Intl.NumberFormat(templateLocale() === "fa" ? "fa-IR" : "en-US", { maximumFractionDigits: 3 }).format(n);
const money = (view: View, n: number) => formatToman(n, view.ctx.data.locale);
const faDate = (iso: string, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" }) => {
  const d = new Date(iso.length <= 10 ? `${iso}T12:00:00Z` : iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString(templateLocale() === "fa" ? "fa-IR-u-ca-persian" : "en-GB", { timeZone: "Asia/Tehran", ...opts });
};
const pic = (p: Product, k = 0) => safeUrl(p.images[k]);
const productPath = (p: Product) => `/product/${p.id}`;
const telHref = (v: string) => `tel:${v.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).replace(/[^\d+]/g, "")}`;
const Para = ({ text }: { text?: string }) => (
  <>
    {(text ?? "")
      .split(/\n\s*\n|\n/)
      .map((x) => x.trim())
      .filter(Boolean)
      .map((x, k) => (
        <p key={k}>{x}</p>
      ))}
  </>
);

/** A small form that sends one cart or wishlist change and comes back to this page. */
function Act({ view, op, id, children, className, qty, size, label, back }: { view: View; op: "add" | "remove" | "wish" | "set"; id: string; children: ReactNode; className?: string; qty?: number; size?: string; label?: string; back?: string }) {
  return (
    <form method="post" action={view.link("/_cart")} className="as-act">
      <input type="hidden" name="op" value={op} />
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="back" value={back ?? view.page} />
      {qty !== undefined && <input type="hidden" name="qty" value={qty} />}
      {size !== undefined && <input type="hidden" name="size" value={size} />}
      <button type="submit" className={className} aria-label={label} title={label}>
        {children}
      </button>
    </form>
  );
}

function Price({ view, p }: { view: View; p: Product }) {
  const now = unitPrice(p);
  return (
    <span className="as-price">
      <b>{money(view, now)}</b>
      {now < p.price && <s>{money(view, p.price)}</s>}
    </span>
  );
}

function Badge({ p }: { p: Product }) {
  const soldOut = p.stock === 0;
  if (soldOut) return <span className="as-badge out">{L("ناموجود")}</span>;
  return (
    <span className="as-badges">
      {onSale(p) && <span className="as-badge off">{fa(percentOff(p))}{L("٪ تخفیف")}</span>}
      {p.badge && <span className="as-badge hot">{p.badge}</span>}
    </span>
  );
}

function ProductCard({ view, p, i = 0, row }: { view: View; p: Product; i?: number; row?: boolean }) {
  const img = pic(p);
  const hover = pic(p, 1);
  const wished = view.visitor.wishlist.includes(p.id);
  const soldOut = p.stock === 0;
  const cat = view.shop.categories?.find((c) => c.id === p.categoryId)?.name;
  return (
    <article className={`as-card${row ? " as-row" : ""}`} style={{ "--i": i } as CSSProperties} data-product={p.id}>
      <div className="as-card-pic">
        <PageLink to={productPath(p)} link={view.link}>
          <span className="as-img">
            {img ? <img src={img} alt={p.name} loading="lazy" /> : <b>{p.name.charAt(0)}</b>}
            {hover && <img src={hover} alt="" loading="lazy" className="as-img-2" />}
          </span>
        </PageLink>
        <Badge p={p} />
        <div className="as-card-acts">
          <Act view={view} op="wish" id={p.id} className={`as-round${wished ? " on" : ""}`} label={wished ? L("حذف از علاقه‌مندی‌ها") : L("افزودن به علاقه‌مندی‌ها")}>
            <Svg name="heart" />
          </Act>
          <PageLink to={productPath(p)} link={view.link} className="as-round" label={L("دیدن محصول")}>
            <Svg name="eye" />
          </PageLink>
          {!soldOut && !hasChoices(p) && (
            <Act view={view} op="add" id={p.id} className="as-round" label={L("افزودن به سبد خرید")}>
              <Svg name="bag" />
            </Act>
          )}
        </div>
      </div>
      <div className="as-card-text">
        {cat && <small className="as-card-cat">{cat}</small>}
        <PageLink to={productPath(p)} link={view.link} className="as-card-name">
          <span>{p.name}</span>
        </PageLink>
                <Price view={view} p={p} />
        {row && (
          <>
            {p.description && <p className="as-card-desc">{p.description.slice(0, 160)}</p>}
            {!soldOut &&
              (hasChoices(p) ? (
                <PageLink to={productPath(p)} link={view.link} className="as-btn small ghost">
                  {L("انتخاب گزینه‌ها")}
                </PageLink>
              ) : (
                <Act view={view} op="add" id={p.id} className="as-btn small ghost" label={L("افزودن به سبد خرید")}>
                  {L("افزودن به سبد")}
                </Act>
              ))}
          </>
        )}
      </div>
    </article>
  );
}

/** A picture the owner can change by clicking it in the editor. */
function Pic({ src, path, label, className }: { src?: string; path: string; label: string; className?: string }) {
  const url = safeUrl(src);
  return (
    <span className={`as-pic ${className ?? ""}`} {...ed(path, "image", label)}>
      {url && <img src={url} alt="" loading="lazy" />}
    </span>
  );
}

/** A centred heading with an optional line of text under it. */
function Head({ view, title, titlePath, text, textPath, fallback }: { view: View; title?: string; titlePath?: string; text?: string; textPath?: string; fallback?: string }) {
  // A heading without a path is fixed text (nothing to edit on the page).
  const edit = titlePath ? ed(titlePath, "text", L("تیتر")) : undefined;
  return (
    <div className="as-head-c">
      <Opt value={title || fallback} editing={view.editing} edit={edit}>
        <h2 {...edit}>{title || fallback}</h2>
      </Opt>
      {textPath && (
        <Opt value={text} editing={view.editing} edit={ed(textPath, "text", L("متن زیر تیتر"))}>
          <p {...ed(textPath, "text", L("متن زیر تیتر"))}>{text}</p>
        </Opt>
      )}
      {!textPath && text && <p>{text}</p>}
    </div>
  );
}

function Empty({ view, text }: { view: View; text: string }) {
  return (
    <div className="as-wrap as-empty">
      <p className="as-notice">{text}</p>
      <PageLink to="/shop" link={view.link} className="as-btn">
        {L("بازگشت به فروشگاه")}
      </PageLink>
    </div>
  );
}

/* ───────────── Studio data: projects, services, team ───────────── */

const allLive = (shop: Shop | undefined) => (shop?.products ?? []).filter((p) => !p.hidden && !p.trashed && p.name.trim());
// a spec by its RTL label, or the same label in the site's language (the English sample says "Year")
const specOf = (p: Product, label: string) => p.specs?.find((s) => s.label.trim() === label || s.label.trim() === L(label))?.value;
/** The projects: every visible product (a studio sells nothing; a product is a project). */
const projectsOf = (shop: Shop | undefined) => allLive(shop);
const teamOf = (data: ResumeData) => (data.site?.gallery ?? []).filter((g) => g.title.trim());
const cats = (shop: Shop) => (shop.categories ?? []).filter((c) => projectsOf(shop).some((p) => p.categoryId === c.id));
const yearOf = (p: Product) => specOf(p, "سال") ?? "";
/** A project's text: the first paragraph, then its steps (each paragraph: a title line and its text). */
function stepsOf(p: Product) {
  const parts = (p.description ?? "").split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);
  const [intro = "", ...rest] = parts;
  return { intro, steps: rest.map((x) => ({ title: x.split("\n")[0]!, text: x.split("\n").slice(1).join("\n") })) };
}
/** Pages whose top is a big photo (the header lies over it, in white). */
const onPhoto = (page: string) => page === "/";

/* ───────────── Frame: header, contact strip, footer ───────────── */

type MenuItem = { to: string; label: string; sub?: { to: string; label: string }[] };
function menu(view: View): MenuItem[] {
  const data = view.ctx.data;
  const shop = view.shop;
  return [
    { to: "/", label: L("خانه") },
    { to: "/listings", label: L("آگهی‌ها"), sub: cats(shop).length > 1 ? cats(shop).map((c) => ({ to: `/listings?cat=${c.id}`, label: c.name })) : undefined },
    ...(pageOn(data, "/about") ? [{ to: "/about", label: L("درباره‌ی ما") }] : []),
    ...(pageOn(data, "/blog") && livePosts(shop).length > 0 ? [{ to: "/blog", label: L("بلاگ") }] : []),
    { to: "/contact", label: L("تماس با ما") },
  ];
}

const isHere = (view: View, m: MenuItem) => {
  const p = view.page;
  if (m.to === "/") return p === "/";
  if (m.to === "/listings") return p === "/listings" || p.startsWith("/property/");
  return p === m.to || p.startsWith(`${m.to}/`);
};

function Logo({ view, className = "as-logo" }: { view: View; className?: string }) {
  const b = view.ctx.data.basics;
  const logo = safeUrl(b.avatarUrl);
  return (
    <PageLink to="/" link={view.link} className={className}>
      {logo ? (
        <img src={logo} alt={b.fullName} {...ed("basics.avatarUrl", "image", L("لوگو"))} />
      ) : templateLocale() === "en" ? (
        // English: a thin vertical line (a nod to the name) before the name, the trade under it
        <span className="as-linea">
          <i aria-hidden="true" />
          <b {...ed("basics.fullName", "text", L("نام"))}>{b.fullName}</b>
          {b.jobTitle && <small>{b.jobTitle}</small>}
        </span>
      ) : (
        <b {...ed("basics.fullName", "text", L("نام"))}>{b.fullName}</b>
      )}
    </PageLink>
  );
}

function Nav({ view, className }: { view: View; className: string }) {
  return (
    <nav className={className}>
      {menu(view).map((m) => (
        <span key={m.label} className={`as-nav-item${m.sub ? " has-sub" : ""}`}>
          <PageLink to={m.to} link={view.link} current={isHere(view, m)}>
            {m.label}
            {m.sub && <Svg name="down" className="as-ico as-caret" />}
          </PageLink>
          {m.sub && (
            <span className="as-sub">
              {m.sub.map((x) => (
                <PageLink key={x.to} to={x.to} link={view.link}>
                  {x.label}
                </PageLink>
              ))}
            </span>
          )}
        </span>
      ))}
    </nav>
  );
}

/** Client sign in and the consultation button: on phones too. */
function Actions({ view }: { view: View }) {
  const { link, visitor } = view;
  return (
    <div className="as-actions">
      {visitor.customer ? (
        <PageLink to="/account" link={link} className="as-client">
          <Svg name="user" />
          <span>{visitor.customer.name.split(" ")[0]}</span>
        </PageLink>
      ) : (
        <label htmlFor="as-login" className="as-client">
          <Svg name="lock" />
          <span>{L("ورود مشتری")}</span>
        </label>
      )}
      <PageLink to="/consult" link={link} className="as-btn as-consult">
        {L("رزرو مشاوره")}
      </PageLink>
    </div>
  );
}

/** The phone menu: logo and a round close, items that fold open, sign in, consultation, contact. */
function Drawer({ view }: { view: View }) {
  const { link, ctx } = view;
  const b = ctx.data.basics;
  return (
    <details className="as-menu">
      <summary className="as-burger" aria-label={L("منو")}>
        <Svg name="menu" className="as-ico" />
      </summary>
      <div className="as-drawer">
        <div className="as-drawer-head">
          <Logo view={view} />
          <span className="as-x" aria-hidden="true">
            <Svg name="close" />
          </span>
        </div>
        <nav className="as-drawer-nav">
          {menu(view).map((m) =>
            m.sub ? (
              <details key={m.label} className="as-fold" open={isHere(view, m)}>
                <summary>
                  {m.label}
                  <Svg name="down" className="as-ico as-caret" />
                </summary>
                <div>
                  <PageLink to={m.to} link={link}>
                    {L("همه‌ی")} {m.label}
                  </PageLink>
                  {m.sub.map((x) => (
                    <PageLink key={x.to} to={x.to} link={link}>
                      {x.label}
                    </PageLink>
                  ))}
                </div>
              </details>
            ) : (
              <PageLink key={m.label} to={m.to} link={link} current={isHere(view, m)} className="as-fold-link">
                {m.label}
              </PageLink>
            ),
          )}
        </nav>
        <PageLink to="/consult" link={link} className="as-btn wide">
          {L("رزرو جلسه‌ی مشاوره")}
        </PageLink>
        <PageLink to="/account" link={link} className="as-btn wide ghost">
          {view.visitor.customer ? L("حساب من") : L("ورود مشتری / ثبت‌نام")}
        </PageLink>
        <div className="as-drawer-info">
          {b.phone && (
            <a href={telHref(b.phone)} dir="ltr">
              {b.phone}
            </a>
          )}
          {b.email && (
            <a href={`mailto:${b.email}`} dir="ltr">
              {b.email}
            </a>
          )}
        </div>
        <Socials ctx={ctx} editing={false} className="as-socials" />
      </div>
    </details>
  );
}

function Header(view: View) {
  return (
    <header className={`as-head${onPhoto(view.page) ? " on-photo" : ""}`}>
      <div className="as-head-row">
        <Logo view={view} />
        <Nav view={view} className="as-nav" />
        <Actions view={view} />
        <Drawer view={view} />
      </div>
    </header>
  );
}

/** "Feel free to contact us": address, phone and email in three columns with line icons. */
function ContactStrip({ view }: { view: View }) {
  const { ctx, editing } = view;
  const b = ctx.data.basics;
  const site = ctx.data.site;
  return (
    <section className="as-wrap as-sec as-strip">
      {templateLocale() === "en" && (
        <div className="as-cta">
          <div>
            <h3>Have a project in mind?</h3>
            <p>Tell us about your site and your plans — the first consultation is on us.</p>
          </div>
          <PageLink to="/consult" link={view.link} className="as-btn">
            Book a consultation →
          </PageLink>
        </div>
      )}
      <Kicker text={L("تماس")} />
      <h2 className="as-h2">{L("با ما در تماس باشید")}</h2>
      <div className="as-strip-cols">
        <div>
          <Svg name="pin" className="as-ico as-big-ico" />
          <Opt value={site?.address || b.location} editing={editing} edit={ed("site.address", "text", L("نشانی"))}>
            <p {...ed("site.address", "text", L("نشانی"))}>{site?.address || b.location}</p>
          </Opt>
        </div>
        <div>
          <Svg name="phone" className="as-ico as-big-ico" />
          {b.phone && (
            <a href={telHref(b.phone)} dir="ltr" {...ed("basics.phone", "text", L("تلفن"))}>
              {b.phone}
            </a>
          )}
        </div>
        <div>
          <Svg name="mail" className="as-ico as-big-ico" />
          {b.email && (
            <a href={`mailto:${b.email}`} dir="ltr" {...ed("basics.email", "text", L("ایمیل"))}>
              {b.email}
            </a>
          )}
        </div>
      </div>
    </section>
  );
}

function Footer(view: View) {
  const { ctx, link, editing, shop } = view;
  const b = ctx.data.basics;
  const site = ctx.data.site;
  const pages = (shop.pages ?? []).filter((p) => !p.hidden);
  return (
    <footer className="as-foot">
      <div className="as-wrap as-foot-cols">
        <div className="as-foot-links">
          {menu(view)
            .filter((m) => m.to !== "/")
            .map((m) => (
              <PageLink key={m.to} to={m.to} link={link}>
                {m.label}
              </PageLink>
            ))}
          {pages.map((p) => (
            <PageLink key={p.id} to={`/page/${p.slug}`} link={link}>
              {p.title}
            </PageLink>
          ))}
        </div>
        <div>
          <h3>{L("نشانی دفتر")}</h3>
          <Opt value={site?.address || b.location} editing={editing} edit={ed("site.address", "text", L("نشانی"))}>
            <p {...ed("site.address", "text", L("نشانی"))}>{site?.address || b.location}</p>
          </Opt>
          {b.email && (
            <a href={`mailto:${b.email}`} dir="ltr">
              {b.email}
            </a>
          )}
          {b.phone && (
            <a href={telHref(b.phone)} dir="ltr">
              {b.phone}
            </a>
          )}
        </div>
        <div>
          <h3>{L("ساعت کاری")}</h3>
          <Opt value={site?.contactNote} editing={editing} edit={ed("site.contactNote", "multiline", L("ساعت کاری (هر خط یک روز)"))}>
            <div className="as-hours" {...ed("site.contactNote", "multiline", L("ساعت کاری (هر خط یک روز)"))}>
              {(site?.contactNote ?? "").split("\n").map((l) => (
                <span key={l}>{l}</span>
              ))}
            </div>
          </Opt>
        </div>
        <div>
          <h3>{L("شبکه‌های اجتماعی")}</h3>
          <Socials ctx={ctx} editing={editing} className="as-socials as-foot-socials" />
        </div>
        <div>
          <h3>{L("فلسفه‌ی ما")}</h3>
          <Opt value={b.summary} editing={editing} edit={ed("basics.summary", "multiline", L("جمله‌ی کوتاه"))}>
            <p className="as-quote" {...ed("basics.summary", "multiline", L("جمله‌ی کوتاه"))}>
              {templateLocale() === "fa" ? `«${b.summary}»` : `“${b.summary}”`}
            </p>
          </Opt>
        </div>
      </div>
      <div className="as-wrap as-foot-bottom">
        <small>{L("© همه‌ی حقوق برای")} {b.fullName} {L("محفوظ است.")}</small>
        <a href="#" className="as-top" aria-label={L("بالای صفحه")}>
          <Svg name="up" />
        </a>
      </div>
    </footer>
  );
}

/**
 * Sign in or sign up over the page (no script): the person icon is a label of a hidden checkbox, and
 * two radio buttons switch between the forms. Signing in goes on to the account page.
 */
function LoginPopup({ view }: { view: View }) {
  const { link } = view;
  return (
    <>
      <input type="checkbox" id="as-login" className="as-pop-in" aria-hidden="true" tabIndex={-1} />
      <div className="as-pop" role="dialog" aria-label={L("ورود یا ثبت‌نام")}>
        <label htmlFor="as-login" className="as-pop-shade" aria-label={L("بستن")} />
        <div className="as-pop-box">
          <label htmlFor="as-login" className="as-pop-x" aria-label={L("بستن")}>
            <Svg name="close" />
          </label>
          <input type="radio" name="as-lt" id="as-lt-1" className="as-lt" defaultChecked />
          <input type="radio" name="as-lt" id="as-lt-2" className="as-lt" />
          <div className="as-lt-tabs">
            <label htmlFor="as-lt-1">{L("ورود")}</label>
            <label htmlFor="as-lt-2">{L("ثبت‌نام")}</label>
          </div>
          <form method="post" action={link("/_account")} className="as-pop-form">
            <input type="hidden" name="op" value="login" />
            <label>
              <span>
                {L("شماره‌ی موبایل")} <i>*</i>
              </span>
              <input name="phone" required inputMode="tel" dir="ltr" autoComplete="tel" placeholder={L("09xx xxx xxxx")} />
            </label>
            <label>
              <span>
                {L("رمز عبور")} <i>*</i>
              </span>
              <input name="password" type="password" required autoComplete="current-password" />
            </label>
            <button type="submit" className="as-btn wide">
              {L("ورود")}
            </button>
            <small>
              {L("رمز را فراموش کرده‌اید؟")}{" "}
              <PageLink to="/contact" link={link}>
                {L("با ما تماس بگیرید")}
              </PageLink>
            </small>
          </form>
          <form method="post" action={link("/_account")} className="as-pop-form">
            <input type="hidden" name="op" value="register" />
            <label>
              <span>
                {L("نام و نام خانوادگی")} <i>*</i>
              </span>
              <input name="name" required maxLength={80} autoComplete="name" />
            </label>
            <label>
              <span>
                {L("شماره‌ی موبایل")} <i>*</i>
              </span>
              <input name="phone" required inputMode="tel" dir="ltr" autoComplete="tel" placeholder={L("09xx xxx xxxx")} />
            </label>
            <label>
              <span>
                {L("رمز عبور (دست‌کم ۶ نویسه)")} <i>*</i>
              </span>
              <input name="password" type="password" required minLength={6} autoComplete="new-password" />
            </label>
            <button type="submit" className="as-btn wide">
              {L("ساخت حساب")}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}

/** Time left of a sale, as "2 days and 5 hours left in the sale". */
function SaleClock({ p }: { p: Product }) {
  if (!p.saleEndsAt || !onSale(p)) return null;
  const { d, h, m } = timeLeft(p.saleEndsAt);
  const text = d ? (h ? Lf("{0} روز و {1} ساعت", fa(d), fa(h)) : Lf("{0} روز", fa(d))) : h ? (m ? Lf("{0} ساعت و {1} دقیقه", fa(h), fa(m)) : Lf("{0} ساعت", fa(h))) : Lf("{0} دقیقه", fa(Math.max(1, m)));
  return (
    <span className="as-clock">
      <Svg name="clock" /> {text} {L("تا پایان حراج")}
    </span>
  );
}

/* ───────────── All products / a category ───────────── */

const PER_PAGE = 12;
const VIEWS = (): [string, string, string][] => [
  ["list", "list", L("نمایش فهرستی")],
  ["2", "grid2", L("دو ستونه")],
  ["3", "grid3", L("سه ستونه")],
  ["4", "grid4", L("چهار ستونه")],
];
const sizesOf = (p: Product) => (p.options ?? []).find((o) => /وزن|سایز|اندازه|طول|weight|size|length/i.test(o.name))?.values.map((v) => v.label) ?? p.sizes ?? [];

/** Hidden fields that keep the other filters when one of them changes. */
function Keep({ query, skip }: { query: Record<string, string>; skip: string[] }) {
  return (
    <>
      {Object.entries(query)
        .filter(([k, v]) => v && !skip.includes(k))
        .map(([k, v]) => (
          <input key={k} type="hidden" name={k} value={v} />
        ))}
    </>
  );
}

const qsOf = (q: Record<string, string>, change: Record<string, string | undefined>) => {
  const all = { ...q, ...change };
  const s = Object.entries(all)
    .filter(([, v]) => v)
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v!)}`)
    .join("&");
  return s ? `?${s}` : "";
};

function SideBox({ title, children, open = true }: { title: string; children: ReactNode; open?: boolean }) {
  return (
    <details className="as-side-box" open={open}>
      <summary>
        {title}
        <Svg name="up" className="as-ico as-caret" />
      </summary>
      <div>{children}</div>
    </details>
  );
}

/** "Sort: newest ▾": a short list; each choice is a tiny form, so no script is needed. */
function SortMenu({ view, here }: { view: View; here: string }) {
  const q = view.visitor.query;
  const now = SORTS().find(([k]) => k === (q.sort ?? "new")) ?? SORTS()[0]!;
  return (
    <details className="as-sort">
      <summary>
        {L("مرتب‌سازی:")} <b>{now[1]}</b>
        <Svg name="down" className="as-ico as-caret" />
      </summary>
      <div className="as-sort-list">
        {SORTS().map(([k, label]) => (
          <form key={k} method="get" action={view.link(here)}>
            <Keep query={q} skip={["sort", "p"]} />
            <input type="hidden" name="sort" value={k} />
            <button type="submit" aria-current={k === now[0] || undefined}>
              {label}
            </button>
          </form>
        ))}
      </div>
    </details>
  );
}

/** Price filter: two handles on one line (plain range inputs) and a filter button. */
function PriceFilter({ view, here }: { view: View; here: string }) {
  const prices = visible(view.shop).map(unitPrice);
  if (!prices.length) return null;
  return (
    <SideBox title={L("قیمت")}>
      <PriceFilterBox link={view.link} here={here} query={view.visitor.query} prices={prices} buttonClass="as-btn tiny" />
    </SideBox>
  );
}

/* ───────────── Product ───────────── */

/** "Arrives between the 19th and the 23rd": three to seven days from today, in the solar calendar. */
function deliveryWindow() {
  const day = (n: number) => new Date(Date.now() + n * 86400000).toISOString();
  return Lf("از فردا، {0}", faDate(day(1), { weekday: "long", day: "numeric", month: "long" }));
}

/** Share links (Telegram and WhatsApp), with the page address the site is published at. */
function ShareRow({ view, p }: { view: View; p: Product }) {
  const own = view.ctx.data.basics.links;
  const has = (t: string) => own.some((l) => l.type === t);
  if (!has("telegram") && !has("whatsapp")) return null;
  return (
    <p className="as-meta as-share">
      {L("اشتراک‌گذاری:")}
      <a href={`https://t.me/share/url?url=&text=${encodeURIComponent(p.name)}`} target="_blank" rel="noopener noreferrer" aria-label={L("تلگرام")}>
        <Icon name="telegram" className="as-ico" />
      </a>
      <a href={`https://wa.me/?text=${encodeURIComponent(p.name)}`} target="_blank" rel="noopener noreferrer" aria-label={L("واتس‌اپ")}>
        <Icon name="whatsapp" className="as-ico" />
      </a>
    </p>
  );
}

/* ───────────── About, blog, contact ───────────── */

/* ───────────── Cart, wishlist, search, checkout ───────────── */

function Account(view: View) {
  return (
    <>
      <Trail view={view} items={[{ label: view.visitor.customer ? L("حساب کاربری") : L("ورود یا ثبت‌نام") }]} />
      <section className="as-wrap as-sec as-sec-tight">
        <AccountPage link={view.link} page={view.page} visitor={view.visitor} />
      </section>
    </>
  );
}

/* ───────────── Delivery days, custom cakes, gallery, tracking ───────────── */

/* ───────────── Pieces ───────────── */

/** The small grey word over a heading ("About us"). */
const Kicker = ({ text }: { text: string }) => <small className="as-kicker">{text}</small>;

/** A photo that grows a little, slowly, on hover. */
function Photo({ src, path, label, className = "" }: { src?: string; path?: string; label?: string; className?: string }) {
  const url = safeUrl(src);
  return (
    <span className={`as-photo ${className}`} {...(path ? ed(path, "image", label ?? L("عکس")) : {})}>
      {url && <img src={url} alt="" loading="lazy" />}
    </span>
  );
}

/** The home slides: a project each (radio buttons, no script), its year in the list at the side. */
function Slides({ view }: { view: View }) {
  const { shop, link } = view;
  const list = (projectsOf(shop).filter((p) => p.featured).length ? projectsOf(shop).filter((p) => p.featured) : projectsOf(shop)).slice(0, 7);
  if (!list.length) return null;
  return (
    <section className="as-slides">
      {list.map((p, k) => (
        <input key={p.id} type="radio" name="as-slide" id={`as-s${k}`} className={`as-slide-in s${k}`} defaultChecked={k === 0} />
      ))}
      {list.map((p, k) => (
        <article key={p.id} className={`as-slide s${k}`}>
          {pic(p) && <img src={pic(p)} alt="" className="as-slide-pic" />}
          <div className="as-slide-text">
            {cats(shop).find((c) => c.id === p.categoryId) && <small>{cats(shop).find((c) => c.id === p.categoryId)!.name}</small>}
            <h2>{p.name}</h2>
            {templateLocale() === "en" && (
              <ul className="as-facts">
                <li className="as-count">{String(k + 1).padStart(2, "0")} / {String(list.length).padStart(2, "0")}</li>
                {["محل", "سال", "متراژ"].map((l) => specOf(p, l)).filter(Boolean).map((v) => <li key={v}>{v}</li>)}
              </ul>
            )}
            <p>{stepsOf(p).intro.slice(0, 150)}</p>
            <PageLink to={`/property/${p.id}`} link={link} className="as-line-link light">
              {L("دیدن پروژه")}
            </PageLink>
          </div>
        </article>
      ))}
      <nav className="as-years" aria-label={L("پروژه‌ها")}>
        {list.map((p, k) => (
          <label key={p.id} htmlFor={`as-s${k}`} className={`s${k}`}>
            {yearOf(p) || fa(k + 1)}
          </label>
        ))}
      </nav>
      <a href="#as-intro" className="as-down" aria-label={L("پایین")}>
        <Svg name="down" />
      </a>
    </section>
  );
}

/** "Good design is obvious": two lines, a short rule, the text and two photos at different heights. */
function Intro({ view }: { view: View }) {
  const { ctx, editing, link } = view;
  const site = ctx.data.site;
  return (
    <section className="as-wrap as-sec as-intro" id="as-intro">
      <div className="as-intro-text">
        <h2 className="as-h2 as-ruled" {...ed("site.aboutTitle", "multiline", L("تیتر"))}>
          {site?.aboutTitle}
        </h2>
        <Opt value={site?.aboutText} editing={editing} edit={ed("site.aboutText", "multiline", L("متن"))}>
          <div className="as-text" {...ed("site.aboutText", "multiline", L("متن"))}>
            <Para text={site?.aboutText} />
          </div>
        </Opt>
        <PageLink to="/about" link={link} className="as-line-link">
          {L("بیشتر بخوانید")}
        </PageLink>
      </div>
      <Photo src={site?.aboutImage} path="site.aboutImage" className="as-intro-a" />
      <Photo src={site?.heroImage} path="site.heroImage" className="as-intro-b" />
    </section>
  );
}

/**
 * The services band: four columns over one photo. Hovering a column fades in that service's photo
 * (slowly) and lifts its text and button; on phones each service is its own row with its photo.
 */
function Panorama({ view }: { view: View }) {
  const { shop, link, editing } = view;
  const list = (shop.banners ?? []).filter((b) => !b.hidden).slice(0, 4);
  if (!list.length && !editing) return null;
  return (
    <section className="as-pano" style={{ "--n": Math.max(1, list.length) } as CSSProperties}>
      {list.map((b, k) => {
        const at = item("site.shop.banners", b.id);
        const url = safeUrl(b.link);
        return (
          <div key={b.id} className={`as-pano-col${k === 0 ? " first" : ""}`}>
            {safeUrl(b.image) && <img src={safeUrl(b.image)} alt="" loading="lazy" className="as-pano-pic" {...ed(`${at}.image`, "image", L("عکس"))} />}
            <div className="as-pano-text">
              {templateLocale() === "en" && <b className="as-pano-num">{String(k + 1).padStart(2, "0")}</b>}
              <h3 {...ed(`${at}.title`, "text", L("عنوان"))}>{b.title}</h3>
              <div className="as-pano-more">
                <div>
                  {b.text && <p {...ed(`${at}.text`, "text", L("متن"))}>{b.text}</p>}
                  {url ? (
                    <a href={url} {...outside(url)} className="as-btn ghost light small">
                      {L("بیشتر بدانید")}
                    </a>
                  ) : (
                    <PageLink to="/services" link={link} className="as-btn ghost light small">
                      {L("بیشتر بدانید")}
                    </PageLink>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}
      {editing && list.length < 4 && (
        <span className="as-add" {...ed("site.shop.banners", "newimage", L("افزودن خدمت"))}>
          {L("+ خدمت")}
        </span>
      )}
    </section>
  );
}

/** Post cards: the photo grows slowly on hover. */
function PostCards({ view, list, className = "as-posts" }: { view: View; list: NonNullable<Shop["posts"]>; className?: string }) {
  return (
    <div className={className}>
      {list.map((p) => (
        <article key={p.id} className="as-post">
          <PageLink to={`/blog/${p.id}`} link={view.link} className="as-photo as-post-pic">
            {safeUrl(p.image) && <img src={safeUrl(p.image)} alt="" loading="lazy" />}
            {templateLocale() === "en" && p.category && <span className="as-post-cat">{p.category}</span>}
          </PageLink>
          <h3>
            <PageLink to={`/blog/${p.id}`} link={view.link}>
              {p.title}
            </PageLink>
          </h3>
          {p.date && <small>{faDate(p.date)}</small>}
        </article>
      ))}
    </div>
  );
}

/* ───────────── Listings: the products are the homes ───────────── */

/** A listing's facts, read from its specs by their (default-language) label. */
const DEAL = "نوع معامله";
const CITY = "شهر";
const AREA = "متراژ";
const ROOMS = "اتاق خواب";
const BATHS = "سرویس";
const BUILT = "سال ساخت";
const WHERE = "نشانی";
const dealOf = (p: Product) => specOf(p, DEAL) ?? "";
const isRent = (p: Product) => /اجاره|rent/i.test(dealOf(p));
const citiesOf = (shop: Shop) => [...new Set(projectsOf(shop).map((p) => specOf(p, CITY)).filter((c): c is string => Boolean(c)))];

/** "4,500,000 / month" for rents, the full price for sales. */
function PriceTag({ view, p }: { view: View; p: Product }) {
  return (
    <b className="as-price">
      {money(view, unitPrice(p))}
      {isRent(p) && <small>{L(" / ماهانه")}</small>}
    </b>
  );
}

function Facts({ p }: { p: Product }) {
  const row: [string, string | undefined, string][] = [
    ["bed", specOf(p, ROOMS), L("خواب")],
    ["bath", specOf(p, BATHS), L("سرویس")],
    ["area", specOf(p, AREA), L("متر")],
  ];
  return (
    <ul className="as-facts">
      {row.filter(([, v]) => v).map(([icon, v, unit]) => (
        <li key={icon}>
          <Svg name={icon} />
          <b>{v}</b> {unit}
        </li>
      ))}
    </ul>
  );
}

/** A listing card: photo with its deal and price, then title, address and the three facts. */
function ListingCard({ view, p, i = 0 }: { view: View; p: Product; i?: number }) {
  const { link, shop } = view;
  const type = cats(shop).find((c) => c.id === p.categoryId)?.name;
  return (
    <article className="as-card" style={{ "--i": i } as CSSProperties} data-product={p.id}>
      <PageLink to={`/property/${p.id}`} link={link} className="as-card-pic">
        {pic(p) && <img src={pic(p)} alt={p.name} loading="lazy" />}
        <span className="as-tags">
          {p.featured && <em className="hot">{L("ویژه")}</em>}
          {dealOf(p) && <em>{dealOf(p)}</em>}
        </span>
        <PriceTag view={view} p={p} />
      </PageLink>
      <div className="as-card-body">
        {type && <small className="as-type">{type}</small>}
        <h3>
          <PageLink to={`/property/${p.id}`} link={link}>
            {p.name}
          </PageLink>
        </h3>
        {(specOf(p, WHERE) || specOf(p, CITY)) && (
          <p className="as-where">
            <Svg name="pin" /> {[specOf(p, WHERE), specOf(p, CITY)].filter(Boolean).join(L("، "))}
          </p>
        )}
        <Facts p={p} />
      </div>
    </article>
  );
}

/** The search box of the home hero and the listings page: deal, type, city and a top price. */
function Search({ view, wide }: { view: View; wide?: boolean }) {
  const { shop, link, visitor } = view;
  const q = visitor.query;
  return (
    <form method="get" action={link("/listings")} className={`as-search${wide ? " wide" : ""}`} role="search">
      <label>
        <span>{L("نوع معامله")}</span>
        <select name="deal" defaultValue={q.deal ?? ""}>
          <option value="">{L("خرید و اجاره")}</option>
          <option value="sale">{L("خرید")}</option>
          <option value="rent">{L("اجاره")}</option>
        </select>
      </label>
      <label>
        <span>{L("نوع ملک")}</span>
        <select name="cat" defaultValue={q.cat ?? ""}>
          <option value="">{L("همه")}</option>
          {cats(shop).map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span>{L("شهر")}</span>
        <select name="city" defaultValue={q.city ?? ""}>
          <option value="">{L("همه‌ی شهرها")}</option>
          {citiesOf(shop).map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span>{L("حداقل خواب")}</span>
        <select name="beds" defaultValue={q.beds ?? ""}>
          <option value="">{L("فرقی ندارد")}</option>
          {[1, 2, 3, 4].map((n) => (
            <option key={n} value={n}>
              {Lf("{0}+ خواب", fa(n))}
            </option>
          ))}
        </select>
      </label>
      <button type="submit" className="as-btn">
        <Svg name="search" /> {L("جست‌وجو")}
      </button>
    </form>
  );
}

const num = (v: string | undefined) => Number(String(v ?? "").replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).replace(/[^\d.]/g, "")) || 0;

/** The listings that match the query (deal, type, city, rooms). */
function matches(shop: Shop, q: Record<string, string>) {
  return projectsOf(shop).filter(
    (p) =>
      (!q.deal || (q.deal === "rent" ? isRent(p) : !isRent(p))) &&
      (!q.cat || p.categoryId === q.cat) &&
      (!q.city || specOf(p, CITY) === q.city) &&
      (!q.beds || num(specOf(p, ROOMS)) >= Number(q.beds)),
  );
}

function Home(view: View) {
  const { shop, ctx, link, editing } = view;
  const on = (k: string) => blockOn(ctx.data, k);
  const site = ctx.data.site;
  const all = projectsOf(shop);
  const featured = (all.filter((p) => p.featured).length ? all.filter((p) => p.featured) : all).slice(0, 6);
  const sales = all.filter((p) => !isRent(p)).slice(0, 3);
  const posts = pageOn(ctx.data, "/blog") ? livePosts(shop).slice(0, 3) : [];
  const perks = (shop.perks ?? []).filter((x) => x.title.trim()).slice(0, 3);
  const stats = (shop.stats ?? []).filter((x) => x.label.trim()).slice(0, 4);
  const kinds = cats(shop);
  const cities = (shop.banners ?? []).filter((b) => (b.title ?? "").trim());
  return (
    <>
      <section className="as-hero">
        <span className="as-hero-pic" {...ed("site.shop.heroImage", "image", L("عکس بالای صفحه"))}>
          {safeUrl(shop.heroImage) && <img src={safeUrl(shop.heroImage)} alt="" />}
        </span>
        <div className="as-wrap as-hero-in">
          <small className="as-kicker light" {...ed("site.shop.heroKicker", "text", L("خط بالای تیتر"))}>
            {shop.heroKicker}
          </small>
          <h1 {...ed("site.shop.heroTitle", "text", L("تیتر اصلی"))}>{shop.heroTitle}</h1>
          <Opt value={shop.heroText} editing={editing} edit={ed("site.shop.heroText", "text", L("متن زیر تیتر"))}>
            <p {...ed("site.shop.heroText", "text", L("متن زیر تیتر"))}>{shop.heroText}</p>
          </Opt>
          <Search view={view} />
        </div>
      </section>

      {on("services") && perks.length > 0 && (
        <section className="as-wrap as-sec">
          <Head view={view} fallback={L("چه کاری برایتان انجام می‌دهیم؟")} text={L("از پیدا کردن خانه‌ی مناسب تا امضای قرارداد، کنار شما هستیم.")} />
          <div className="as-perks">
            {perks.map((x, k) => (
              <article key={x.id} className="as-perk" style={{ "--i": k } as CSSProperties}>
                <Photo src={x.image} path={`${item("site.shop.perks", x.id)}.image`} />
                <h3 {...ed(`${item("site.shop.perks", x.id)}.title`, "text", L("عنوان"))}>{x.title}</h3>
                <p {...ed(`${item("site.shop.perks", x.id)}.text`, "multiline", L("متن"))}>{x.text}</p>
              </article>
            ))}
          </div>
        </section>
      )}

      {on("featured") && featured.length > 0 && (
        <section className="as-wrap as-sec">
          <Head view={view} fallback={L("آگهی‌های ویژه")} text={L("گزیده‌ای از بهترین ملک‌های این هفته")} />
          <div className="as-cards">
            {featured.map((p, k) => (
              <ListingCard key={p.id} view={view} p={p} i={k} />
            ))}
          </div>
          <p className="as-more">
            <PageLink to="/listings" link={link} className="as-btn ghost">
              {L("همه‌ی آگهی‌ها")}
            </PageLink>
          </p>
        </section>
      )}

      {on("inquiry") && (
        <section className="as-band">
          <div className="as-wrap as-band-in">
            <div>
              <small className="as-kicker light">{L("چرا ما")}</small>
              <h2 className="as-h2">{L("خانه‌ی بعدی‌تان را با خیال راحت پیدا کنید")}</h2>
              <ol className="as-whys">
                {stats.map((x, k) => (
                  <li key={x.id}>
                    <b>{fa(k + 1).padStart(2, templateLocale() === "fa" ? "۰" : "0")}</b>
                    <div>
                      <h3 {...ed(`${item("site.shop.stats", x.id)}.label`, "text", L("عنوان"))}>{x.label}</h3>
                      <p {...ed(`${item("site.shop.stats", x.id)}.text`, "multiline", L("متن"))}>{x.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <form method="post" action={link("/_form")} className="as-form as-inquiry">
              <FormMeta kind="contact" back="/" />
              <h3>{L("فرم درخواست ملک")}</h3>
              <p className="as-muted">{L("بگویید دنبال چه ملکی هستید؛ مشاورهای ما گزینه‌های مناسب را برایتان پیدا می‌کنند.")}</p>
              <label className="half">
                {L("نام شما *")}
                <input name="name" required maxLength={80} autoComplete="name" />
              </label>
              <label className="half">
                {L("شماره‌ی تماس *")}
                <input name="phone" required maxLength={20} dir="ltr" inputMode="tel" placeholder={L("09xx xxx xxxx")} />
              </label>
              <label>
                {L("چه ملکی می‌خواهید؟ *")}
                <textarea name="body" required rows={4} maxLength={1500} placeholder={L("مثلاً آپارتمان دوخوابه برای اجاره، حوالی مرکز شهر، تا ۲۵ میلیون")} />
              </label>
              <button type="submit" className="as-btn light">
                {L("ارسال درخواست")}
              </button>
            </form>
          </div>
        </section>
      )}

      {on("types") && kinds.length > 0 && (
        <section className="as-wrap as-sec">
          <Head view={view} fallback={L("بر اساس نوع ملک")} />
          <div className="as-kinds-grid">
            {kinds.map((c, k) => (
              <PageLink key={c.id} to={`/listings?cat=${c.id}`} link={link} className={`as-kind k${k}`}>
                {safeUrl(c.image) && <img src={safeUrl(c.image)} alt="" loading="lazy" />}
                <span>
                  <b>{c.name}</b>
                  <small>{Lf("{0} آگهی", fa(projectsOf(shop).filter((p) => p.categoryId === c.id).length))}</small>
                </span>
              </PageLink>
            ))}
          </div>
        </section>
      )}

      {on("sale") && sales.length > 0 && (
        <section className="as-soft">
          <div className="as-wrap as-sec">
            <Head view={view} fallback={L("تازه‌ترین‌های فروش")} />
            <div className="as-cards">
              {sales.map((p, k) => (
                <ListingCard key={p.id} view={view} p={p} i={k} />
              ))}
            </div>
          </div>
        </section>
      )}

      {on("cities") && cities.length > 0 && (
        <section className="as-wrap as-sec">
          <Head view={view} fallback={L("محله‌ها و شهرها")} />
          <div className="as-cities">
            {cities.map((b) => (
              <PageLink key={b.id} to={`/listings?city=${encodeURIComponent(b.title ?? "")}`} link={link} className="as-city">
                {safeUrl(b.image) && <img src={safeUrl(b.image)} alt="" loading="lazy" />}
                <span>
                  <b>{b.title}</b>
                  <small>{Lf("{0} آگهی", fa(projectsOf(shop).filter((p) => specOf(p, CITY) === b.title).length))}</small>
                </span>
              </PageLink>
            ))}
          </div>
        </section>
      )}

      {on("blog") && posts.length > 0 && (
        <section className="as-wrap as-sec">
          <Head view={view} title={L("از بلاگ")} fallback={L("از بلاگ")} />
          <PostCards view={view} list={posts} />
        </section>
      )}
      {on("contact") && <ContactStrip view={view} />}
      {site && null}
    </>
  );
}

/** All listings: the search bar on top, the count and a grid of cards. */
function ListingsPage(view: View) {
  const { shop, visitor } = view;
  const list = matches(shop, visitor.query);
  return (
    <>
      <PageTop view={view} title={L("آگهی‌ها")} />
      <section className="as-wrap as-sec">
        <Search view={view} wide />
        <p className="as-count">{Lf("{0} ملک پیدا شد", fa(list.length))}</p>
        <div className="as-cards">
          {list.map((p, k) => (
            <ListingCard key={p.id} view={view} p={p} i={k} />
          ))}
        </div>
        {!list.length && <p className="as-notice">{L("فعلاً ملکی با این مشخصات نداریم؛ فیلترها را کمتر کنید یا فرم درخواست ملک را پر کنید.")}</p>}
      </section>
    </>
  );
}

/** A listing: the gallery, price and facts, the description and table of details, the map, a visit request box and similar homes. */
function PropertyPage(view: View & { id: string }) {
  const { shop, link, ctx } = view;
  const all = projectsOf(shop);
  const p = all.find((x) => x.id === view.id);
  if (!p) return <Empty view={view} text={L("این آگهی پیدا نشد.")} />;
  const imgs = p.images.map((u) => safeUrl(u)).filter((u): u is string => Boolean(u));
  const specs = (p.specs ?? []).filter((s) => s.value.trim());
  const type = cats(shop).find((c) => c.id === p.categoryId)?.name;
  const similar = all.filter((x) => x.id !== p.id && (x.categoryId === p.categoryId || specOf(x, CITY) === specOf(p, CITY))).slice(0, 3);
  const map = mapEmbed(p.mapUrl);
  const b = ctx.data.basics;
  return (
    <>
      <section className="as-wrap as-prop-top">
        <nav className="as-crumbs" aria-label={L("مسیر")}>
          <PageLink to="/" link={link}>
            {L("خانه")}
          </PageLink>
          <span>/</span>
          <PageLink to="/listings" link={link}>
            {L("آگهی‌ها")}
          </PageLink>
          <span>/</span>
          <span>{p.name}</span>
        </nav>
        <div className="as-prop-head">
          <div>
            <span className="as-tags inline">
              {dealOf(p) && <em>{dealOf(p)}</em>}
              {type && <em className="soft">{type}</em>}
            </span>
            <h1 className="as-h1">{p.name}</h1>
            {(specOf(p, WHERE) || specOf(p, CITY)) && (
              <p className="as-where">
                <Svg name="pin" /> {[specOf(p, WHERE), specOf(p, CITY)].filter(Boolean).join(L("، "))}
              </p>
            )}
          </div>
          <PriceTag view={view} p={p} />
        </div>
        <div className={`as-gallery n${Math.min(imgs.length, 4)}`}>
          {imgs.slice(0, 4).map((u, i) => (
            <ZoomOpen key={u + i} id={`${p.id}-${i}`} className="as-photo">
              <img src={u} alt={i ? "" : p.name} loading={i ? "lazy" : undefined} />
            </ZoomOpen>
          ))}
        </div>
      </section>
      <section className="as-wrap as-sec as-prop">
        <div>
          <div className="as-prop-facts">
            <Facts p={p} />
            {specOf(p, BUILT) && (
              <span>
                <Svg name="calendar" /> {Lf("ساخت {0}", specOf(p, BUILT) ?? "")}
              </span>
            )}
          </div>
          <h2 className="as-h3">{L("درباره‌ی این ملک")}</h2>
          <div className="as-text">
            <Para text={p.description} />
          </div>
          {specs.length > 0 && (
            <>
              <h2 className="as-h3">{L("مشخصات")}</h2>
              <dl className="as-specs">
                {specs.map((s) => (
                  <div key={s.label}>
                    <dt>{s.label}</dt>
                    <dd>{s.value}</dd>
                  </div>
                ))}
              </dl>
            </>
          )}
          {(p.amenities ?? []).length > 0 && (
            <>
              <h2 className="as-h3">{L("امکانات")}</h2>
              <ul className="as-amen">
                {(p.amenities ?? []).map((a) => (
                  <li key={a}>
                    <Svg name="check" /> {a}
                  </li>
                ))}
              </ul>
            </>
          )}
          {map && (
            <>
              <h2 className="as-h3">{L("موقعیت")}</h2>
              <iframe className="as-map" src={map} title={L("نقشه")} loading="lazy" />
            </>
          )}
        </div>
        <aside className="as-visit">
          <h2 className="as-h3">{L("بازدید از این ملک")}</h2>
          <p className="as-muted">{L("روز و ساعتی را برای بازدید انتخاب کنید؛ مشاور ما برای هماهنگی با شما تماس می‌گیرد.")}</p>
          <PageLink to={`/consult?for=${encodeURIComponent(p.name)}`} link={link} className="as-btn">
            <Svg name="calendar" /> {L("درخواست بازدید")}
          </PageLink>
          {b.phone && (
            <a href={telHref(b.phone)} className="as-btn ghost" dir="ltr">
              <Svg name="phone" /> {b.phone}
            </a>
          )}
        </aside>
      </section>
      {similar.length > 0 && (
        <section className="as-soft">
          <div className="as-wrap as-sec">
            <h2 className="as-h2">{L("ملک‌های مشابه")}</h2>
            <div className="as-cards">
              {similar.map((x, k) => (
                <ListingCard key={x.id} view={view} p={x} i={k} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

/** English: four figures taken from the site itself — years since the first milestone, projects, milestones, team. */
function Figures({ view }: { view: View }) {
  const { shop, ctx } = view;
  const first = Number((shop.stats ?? [])[0]?.value);
  const team = (ctx.data.site?.gallery ?? []).length;
  const rows = [
    first > 1900 && first <= new Date().getFullYear() ? [`${new Date().getFullYear() - first}+`, "Years designing"] : null,
    [`${(shop.products ?? []).filter((p) => !p.hidden && !p.trashed).length}`, "Projects shown"],
    (shop.stats ?? []).length ? [`${(shop.stats ?? []).length}`, "Milestones & awards"] : null,
    team ? [`${team}`, "People in the studio"] : null,
  ].filter((r): r is string[] => Boolean(r));
  if (rows.length < 2) return null;
  return (
    <section className="as-figures">
      <div className="as-wrap">
        {rows.map(([n, l]) => (
          <div key={l}>
            <b>{n}</b>
            <small>{l}</small>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ───────────── Inner pages ───────────── */

/** A page that opens on a big photo with its title over it. */
function PageHero({ img, path, title, titlePath, text, textPath, view }: { img?: string; path: string; title?: string; titlePath?: string; text?: string; textPath?: string; view: View }) {
  return (
    <section className="as-hero">
      <span className="as-hero-pic" {...ed(path, "image", L("عکس بالای صفحه"))}>
        {safeUrl(img) && <img src={safeUrl(img)} alt="" />}
      </span>
      <div className="as-wrap as-hero-in">
        <h1 {...(titlePath ? ed(titlePath, "text", L("تیتر")) : {})}>{title}</h1>
        {textPath && (
          <Opt value={text} editing={view.editing} edit={ed(textPath, "text", L("متن"))}>
            <p {...ed(textPath, "text", L("متن"))}>{text}</p>
          </Opt>
        )}
      </div>
    </section>
  );
}

/** A plain page top (pages without a big photo). */
function PageTop({ view, title, items }: { view: View; title: string; items?: { label: string; to?: string }[] }) {
  return (
    <section className="as-wrap as-pagetop">
      <nav className="as-trail" aria-label={L("مسیر صفحه")}>
        <PageLink to="/" link={view.link}>
          {L("خانه")}
        </PageLink>
        {(items ?? [{ label: title }]).map((t, k) => (
          <span key={k}>
            <span aria-hidden="true">/</span>
            {t.to ? (
              <PageLink to={t.to} link={view.link}>
                {t.label}
              </PageLink>
            ) : (
              <b aria-current="page">{t.label}</b>
            )}
          </span>
        ))}
      </nav>
      <h1 className="as-h1">{title}</h1>
    </section>
  );
}

function Trail({ view, items, children }: { view: View; items: { label: string; to?: string }[]; children?: ReactNode }) {
  return (
    <>
      <PageTop view={view} title={items[items.length - 1]?.label ?? ""} items={items} />
      {children && <div className="as-wrap as-trail-row">{children}</div>}
    </>
  );
}

function Banner({ view, title, items }: { view: View; title: string; items: { label: string; to?: string }[] }) {
  return <PageTop view={view} title={title} items={items} />;
}

/** A section with a small word, a heading at one side and the text at the other. */
function Split({ view, kicker, title, titlePath, text, textPath }: { view: View; kicker: string; title?: string; titlePath: string; text?: string; textPath: string }) {
  return (
    <section className="as-wrap as-sec as-split">
      <div>
        <Kicker text={kicker} />
        <h2 className="as-h2" {...ed(titlePath, "text", L("تیتر"))}>
          {title}
        </h2>
      </div>
      <Opt value={text} editing={view.editing} edit={ed(textPath, "multiline", L("متن"))}>
        <div className="as-text" {...ed(textPath, "multiline", L("متن"))}>
          <Para text={text} />
        </div>
      </Opt>
    </section>
  );
}

/** Awards and milestones: a line of years; picking one shows it (radio buttons). */
function Timeline({ view }: { view: View }) {
  const list = (view.shop.stats ?? []).filter((s) => s.value.trim() && s.label.trim());
  if (!list.length) return null;
  return (
    <section className="as-wrap as-sec as-time">
      <Kicker text={L("افتخارات")} />
      <h2 className="as-h2">
        {list[list.length - 1]!.value} {L("تا امروز")}
      </h2>
      <div className="as-time-box">
        {list.map((s, k) => (
          <input key={s.id} type="radio" name="as-year" id={`as-y${k}`} className={`as-year-in y${k}`} defaultChecked={k === list.length - 1} />
        ))}
        <div className="as-time-line">
          {list.map((s, k) => (
            <label key={s.id} htmlFor={`as-y${k}`} className={`y${k}`}>
              <i />
              {s.value}
            </label>
          ))}
        </div>
        {list.map((s, k) => {
          const at = item("site.shop.stats", s.id);
          return (
            <div key={s.id} className={`as-time-item y${k}`}>
              <h3 {...ed(`${at}.label`, "text", L("عنوان"))}>{s.label}</h3>
              {s.text && <p {...ed(`${at}.text`, "text", L("متن"))}>{s.text}</p>}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function Team({ view }: { view: View }) {
  const list = teamOf(view.ctx.data);
  if (!list.length && !view.editing) return null;
  return (
    <section className="as-wrap as-sec">
      <Kicker text={L("تیم")} />
      <h2 className="as-h2">{L("معماران و طراحان ما")}</h2>
      <div className="as-team">
        {list.map((g) => {
          const at = item("site.gallery", g.id);
          return (
            <figure key={g.id} className="as-member">
              <span className="as-photo">
                <img src={safeUrl(g.image)} alt={g.title} loading="lazy" {...ed(`${at}.image`, "image", L("عکس"))} />
              </span>
              <figcaption>
                <b {...ed(`${at}.title`, "text", L("نام"))}>{g.title}</b>
                <small {...ed(`${at}.description`, "text", L("سمت"))}>{g.description}</small>
              </figcaption>
            </figure>
          );
        })}
        {view.editing && (
          <span className="as-add" {...ed("site.gallery", "newimage", L("افزودن عضو تیم"))}>
            {L("+ عضو تیم")}
          </span>
        )}
      </div>
    </section>
  );
}

function About(view: View) {
  const { shop } = view;
  return (
    <>
      <PageHero view={view} img={shop.lookImage} path="site.shop.lookImage" title={shop.lookTitle} titlePath="site.shop.lookTitle" />
      <Split view={view} kicker={L("درباره‌ی ما")} title={shop.promoTitle} titlePath="site.shop.promoTitle" text={shop.promoText} textPath="site.shop.promoText" />
      <figure className="as-wrap as-wide">
        <Photo src={shop.newImage} path="site.shop.newImage" />
        <Opt value={shop.newTitle} editing={view.editing} edit={ed("site.shop.newTitle", "text", L("زیرنویس عکس"))}>
          <figcaption {...ed("site.shop.newTitle", "text", L("زیرنویس عکس"))}>{shop.newTitle}</figcaption>
        </Opt>
      </figure>
      <Split view={view} kicker={L("رویکرد ما")} title={shop.showcaseTitle} titlePath="site.shop.showcaseTitle" text={shop.showcaseText} textPath="site.shop.showcaseText" />
      <div className="as-wrap as-pair">
        <Photo src={shop.discoverImage} path="site.shop.discoverImage" />
        <Photo src={shop.trendImage} path="site.shop.trendImage" />
      </div>
      <Split view={view} kicker={L("فلسفه‌ی ما")} title={shop.bestTitle} titlePath="site.shop.bestTitle" text={shop.bestText} textPath="site.shop.bestText" />
    </>
  );
}

/** How we work: numbered steps with a line after each number. */
function Steps({ view }: { view: View }) {
  const list = (view.shop.perks ?? []).slice(0, 4);
  if (!list.length) return null;
  return (
    <section className="as-wrap as-sec">
      <Kicker text={L("روند کار")} />
      <h2 className="as-h2">{L("از ایده تا اجرا")}</h2>
      <ol className="as-steps">
        {list.map((x, k) => {
          const at = item("site.shop.perks", x.id);
          return (
            <li key={x.id}>
              <b className="as-num">{fa(k + 1).padStart(2, templateLocale() === "fa" ? "۰" : "0")}</b>
              <h3 {...ed(`${at}.title`, "text", L("عنوان"))}>{x.title}</h3>
              {x.text && <p {...ed(`${at}.text`, "text", L("متن"))}>{x.text}</p>}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function ServicesPage(view: View) {
  const { shop } = view;
  return (
    <>
      <PageHero view={view} img={shop.heroImage} path="site.shop.heroImage" title={shop.heroTitle} titlePath="site.shop.heroTitle" text={shop.heroText} textPath="site.shop.heroText" />
      <Split view={view} kicker={L("خدمات ما")} title={shop.discountTitle} titlePath="site.shop.discountTitle" text={shop.newsletterText} textPath="site.shop.newsletterText" />
      <Panorama view={view} />
      <Steps view={view} />
      <ContactStrip view={view} />
    </>
  );
}

/** Our projects: a short text with a photo beside it, the kinds as links, then two staggered columns. */
/** The blog: posts in three columns of different heights, straight under the header. */
function Blog(view: View) {
  const posts = livePosts(view.shop);
  return (
    <section className="as-wrap as-sec as-blog-page">
      <h1 className="sr-only">{L("بلاگ")}</h1>
      {posts.length ? <PostCards view={view} list={posts} className="as-masonry" /> : <p className="as-notice">{L("هنوز مطلبی نوشته نشده است.")}</p>}
    </section>
  );
}

function Post(view: View & { id: string }) {
  const { shop, link } = view;
  const posts = livePosts(shop);
  const p = posts.find((x) => x.id === view.id);
  if (!p) return <Blog {...view} />;
  const at = item("site.shop.posts", p.id);
  const related = posts.filter((x) => x.id !== p.id).slice(0, 2);
  const tags = [...new Set(posts.map((x) => x.category).filter(Boolean))] as string[];
  return (
    <>
      <section className="as-hero as-post-hero">
        <span className="as-hero-pic" {...ed(`${at}.image`, "image", L("عکس"))}>
          {safeUrl(p.image) && <img src={safeUrl(p.image)} alt="" />}
        </span>
        <div className="as-wrap as-hero-in">
          {p.category && <small>{p.category}</small>}
          <h1 {...ed(`${at}.title`, "text", L("عنوان"))}>{p.title}</h1>
          {p.date && <small>{faDate(p.date)}</small>}
        </div>
      </section>
      <section className="as-wrap as-sec as-article">
        <article>
          <div className="as-text" {...ed(`${at}.text`, "multiline", L("متن"))}>
            <Para text={p.text} />
          </div>
          {p.author && <p className="as-sign">{p.author}</p>}
          {related.length > 0 && (
            <div className="as-related">
              <h2 className="as-h3">{L("مطالب مرتبط")}</h2>
              <PostCards view={view} list={related} className="as-posts two" />
            </div>
          )}
        </article>
        <aside className="as-aside">
          <h3>{L("تازه‌ترین مطالب")}</h3>
          {posts
            .filter((x) => x.id !== p.id)
            .slice(0, 4)
            .map((x) => (
              <PageLink key={x.id} to={`/blog/${x.id}`} link={link}>
                {x.title}
              </PageLink>
            ))}
          {tags.length > 0 && (
            <>
              <h3>{L("برچسب‌ها")}</h3>
              <div className="as-tags">
                {tags.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
            </>
          )}
        </aside>
      </section>
    </>
  );
}

function Contact(view: View) {
  const { ctx, shop, link, editing } = view;
  const b = ctx.data.basics;
  const site = ctx.data.site;
  const some = projectsOf(shop).slice(0, 2);
  return (
    <section className="as-wrap as-sec as-contact">
      <aside>
        <Kicker text={L("آگهی‌ها")} />
        <h2 className="as-h3">{L("تازه‌ترین آگهی‌ها")}</h2>
        {some.map((p) => (
          <PageLink key={p.id} to={`/property/${p.id}`} link={link} className="as-mini">
            <span className="as-photo">{pic(p) && <img src={pic(p)} alt="" loading="lazy" />}</span>
            <b>{p.name}</b>
          </PageLink>
        ))}
      </aside>
      <div>
        <h1 className="as-h1" {...ed("site.contactTitle", "text", L("تیتر"))}>
          {site?.contactTitle || L("تماس با ما")}
        </h1>
        <Opt value={site?.contactText} editing={editing} edit={ed("site.contactText", "multiline", L("متن"))}>
          <p className="as-muted" {...ed("site.contactText", "multiline", L("متن"))}>
            {site?.contactText}
          </p>
        </Opt>
        <div className="as-contact-info">
          <p>{site?.address || b.location}</p>
          {b.phone && (
            <a href={telHref(b.phone)} dir="ltr">
              {b.phone}
            </a>
          )}
          {b.email && (
            <a href={`mailto:${b.email}`} dir="ltr">
              {b.email}
            </a>
          )}
        </div>
        <form method="post" action={link("/_form")} className="as-form">
          <FormMeta kind="contact" back="/contact" />
          <label>
            {L("نام شما *")}
            <input name="name" required maxLength={80} autoComplete="name" />
          </label>
          <label>
            {L("ایمیل یا شماره‌ی تماس *")}
            <input name="phone" required maxLength={80} dir="ltr" />
          </label>
          <label>
            {L("پیام شما *")}
            <textarea name="body" required rows={5} maxLength={2000} placeholder={L("خرید، فروش یا اجاره؛ نوع ملک، محله و بودجه")} />
          </label>
          <button type="submit" className="as-btn">
            {L("ارسال")}
          </button>
        </form>
      </div>
    </section>
  );
}

export const consultSchedule = (): Schedule => ({ ...defaultSchedule(), days: [6, 0, 1, 2, 3], start: "10:00", end: "18:00", slot: 60, capacity: 1, ahead: 21 });

/** A consultation: a day and an hour from the studio's free times, then the person and the project. */
function Consult(view: View) {
  const { shop, link, visitor } = view;
  const s = shop.schedule ?? consultSchedule();
  const q = visitor.query;
  return (
    <>
      <PageTop view={view} title={L("درخواست بازدید و مشاوره")} />
      <section className="as-wrap as-sec as-consult-page">
        <p className="as-muted">{L("یک روز و ساعت را انتخاب کنید؛ برای بازدید از ملک یا جلسه‌ی مشاوره در دفتر، مشاور ما برای هماهنگی با شما تماس می‌گیرد.")}</p>
        <BookingPicker link={link} path="/consult" schedule={s} taken={visitor.taken ?? {}} query={q} button={L("ثبت درخواست")}>
          <label className="half">
            {L("نام و نام خانوادگی *")}
            <input name="name" required autoComplete="name" maxLength={80} defaultValue={q.name ?? visitor.customer?.name} />
          </label>
          <label className="half">
            {L("شماره‌ی موبایل *")}
            <input name="phone" required inputMode="tel" dir="ltr" autoComplete="tel" maxLength={20} defaultValue={q.phone ?? visitor.customer?.phone} />
          </label>
          <label>
            {L("ملک یا درخواست شما")}
            <textarea name="body" rows={3} maxLength={1000} defaultValue={q.for ? Lf("بازدید از «{0}»", q.for) : undefined} placeholder={L("نام ملک یا اینکه دنبال چه ملکی هستید")} />
          </label>
        </BookingPicker>
        <p className="as-mine">
          <PageLink to="/track" link={link}>
            {L("پیگیری درخواست با کد")}
          </PageLink>
        </p>
      </section>
    </>
  );
}

function Track(view: View) {
  return (
    <>
      <PageTop view={view} title={L("پیگیری درخواست")} />
      <section className="as-wrap as-sec">
        <TrackBooking link={view.link} visitor={view.visitor} />
      </section>
    </>
  );
}

export function ashiyanehSample(locale: ResumeData["locale"]): ResumeData {
  if (locale === "en") return toDollars(ashiyanehSampleEn());
  const base = sampleResume(locale);
  const img = (n: string) => sampleImage(`as-${n}`);
  const ago = (days: number) => new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);
  const cats = [
    { id: "t1", name: "آپارتمان", image: img("h4") },
    { id: "t2", name: "سوئیت و استودیو", image: img("h1") },
    { id: "t3", name: "لافت و پنت‌هاوس", image: img("h8") },
    { id: "t4", name: "دفتر کار", image: img("h5") },
  ];
  type L = { id: string; name: string; cat: string; pics: string[]; deal: "فروش" | "اجاره"; price: number; city: string; where: string; area: string; beds: string; baths: string; built: string; floor: string; text: string; amen: string[]; featured?: boolean };
  const spots: Record<string, string> = { p1: "35.7790,51.3720", p2: "35.7300,51.4160", p3: "35.8030,51.4300", p4: "35.7570,51.4100", p5: "29.6430,52.5100", p6: "32.6380,51.6520", p7: "35.7920,51.4290", p8: "35.8270,50.9690", p9: "32.6600,51.6700" };
  const mapOf = (id: string) => (spots[id] ? `https://www.openstreetmap.org/?mlat=${spots[id]!.split(",")[0]}&mlon=${spots[id]!.split(",")[1]}#map=16/${spots[id]!.replace(",", "/")}` : undefined);
  const listing = (x: L): Product => ({
    id: x.id,
    name: x.name,
    categoryId: x.cat,
    price: x.price,
    images: x.pics.map(img),
    featured: x.featured,
    mapUrl: mapOf(x.id),
    description: x.text,
    amenities: x.amen,
    specs: [
      { label: "نوع معامله", value: x.deal },
      { label: "شهر", value: x.city },
      { label: "نشانی", value: x.where },
      { label: "متراژ", value: x.area },
      { label: "اتاق خواب", value: x.beds },
      { label: "سرویس", value: x.baths },
      { label: "سال ساخت", value: x.built },
      { label: "طبقه", value: x.floor },
    ],
  });
  const products: Product[] = [
    listing({ id: "p1", name: "آپارتمان روشن با پذیرایی دنج", cat: "t1", pics: ["h4", "h3", "h9"], deal: "فروش", price: 18_500_000_000, city: "تهران", where: "سعادت‌آباد، خیابان سرو", area: "۱۲۵", beds: "۲", baths: "۲", built: "۱۴۰۱", floor: "۴ از ۶", featured: true, text: "آپارتمانی نوساز و پرنور با پذیرایی بزرگ و پنجره‌های قدی رو به جنوب.\nآشپزخانه‌ی باز، دو اتاق خواب با کمد دیواری و بالکنی که صبح‌ها آفتاب می‌گیرد.", amen: ["آسانسور", "پارکینگ", "انباری", "بالکن", "گرمایش از کف"] }),
    listing({ id: "p2", name: "استودیوی مبله نزدیک مترو", cat: "t2", pics: ["h1", "h2"], deal: "اجاره", price: 32_000_000, city: "تهران", where: "یوسف‌آباد، نزدیک ایستگاه مترو", area: "۵۵", beds: "۱", baths: "۱", built: "۱۳۹۹", floor: "۲ از ۵", featured: true, text: "استودیوی کامل مبله، مناسب یک یا دو نفر؛ فقط چمدانتان را بیاورید.\nپنج دقیقه پیاده تا مترو و نزدیک کافه‌ها و فروشگاه‌های محله.", amen: ["مبله", "آسانسور", "اینترنت", "کولر گازی"] }),
    listing({ id: "p3", name: "لافت سفید با سقف بلند", cat: "t3", pics: ["h8", "h10", "h6"], deal: "فروش", price: 26_000_000_000, city: "تهران", where: "زعفرانیه، کوچه‌ی آفتاب", area: "۱۸۰", beds: "۳", baths: "۲", built: "۱۴۰۲", floor: "۵ از ۵", featured: true, text: "لافتی دوبلکس با سقف چهارمتری و دیوارهای سفید که نور را در تمام خانه پخش می‌کنند.\nتراس اختصاصی بام با دید شهر و آشپزخانه‌ی جزیره‌ای.", amen: ["تراس اختصاصی", "پارکینگ دو ماشین", "لابی", "استخر", "سیستم هوشمند"] }),
    listing({ id: "p4", name: "دفتر کار دنج برای تیم‌های کوچک", cat: "t4", pics: ["h5", "h7"], deal: "اجاره", price: 45_000_000, city: "تهران", where: "ونک، خیابان ملاصدرا", area: "۹۰", beds: "۲", baths: "۱", built: "۱۳۹۸", floor: "۷ از ۱۰", text: "دفتر اداری آماده با دو اتاق کار و یک فضای باز برای شش تا هشت نفر.\nسند اداری، نزدیک بزرگراه و دسترسی آسان به مترو.", amen: ["سند اداری", "آسانسور", "نگهبانی", "پارکینگ"] }),
    listing({ id: "p5", name: "آپارتمان خانوادگی با آشپزخانه‌ی باز", cat: "t1", pics: ["h9", "h4"], deal: "فروش", price: 9_800_000_000, city: "شیراز", where: "معالی‌آباد، بلوار چمران", area: "۱۴۰", beds: "۳", baths: "۲", built: "۱۴۰۰", floor: "۳ از ۴", featured: true, text: "سه خوابه‌ای جادار برای خانواده‌ها، با آشپزخانه‌ی باز و میز ناهارخوری چوبی.\nنزدیک مدرسه، پارک و مرکز خرید.", amen: ["پارکینگ", "انباری", "آسانسور", "حیاط مشاع"] }),
    listing({ id: "p6", name: "سوئیت دانشجویی نقلی", cat: "t2", pics: ["h2", "h1"], deal: "اجاره", price: 14_000_000, city: "اصفهان", where: "خیابان هزارجریب، نزدیک دانشگاه", area: "۴۲", beds: "۱", baths: "۱", built: "۱۳۹۷", floor: "۱ از ۳", text: "سوئیت کوچک و تمیز، مناسب دانشجو؛ نزدیک دانشگاه و ایستگاه اتوبوس.", amen: ["مبله", "اینترنت", "شوفاژ"] }),
    listing({ id: "p7", name: "پنت‌هاوس با تراس و نور فراوان", cat: "t3", pics: ["h7", "h10", "h3"], deal: "فروش", price: 41_000_000_000, city: "تهران", where: "الهیه، خیابان فرشته", area: "۲۴۰", beds: "۴", baths: "۳", built: "۱۴۰۳", floor: "۸ از ۸", featured: true, text: "پنت‌هاوس دوطبقه با تراس بزرگ، پذیرایی دوبل و چهار اتاق خواب.\nنمای شیشه‌ای و دید باز به شمال شهر، همراه با لابی و نگهبانی ۲۴ ساعته.", amen: ["تراس", "استخر", "سونا", "لابی", "نگهبانی", "پارکینگ سه ماشین"] }),
    listing({ id: "p8", name: "آپارتمان دوخوابه‌ی نوساز", cat: "t1", pics: ["h3", "h9"], deal: "اجاره", price: 38_000_000, city: "کرج", where: "عظیمیه، بلوار ماهان", area: "۱۰۵", beds: "۲", baths: "۱", built: "۱۴۰۲", floor: "۲ از ۵", featured: true, text: "دوخوابه‌ی نوساز با کف‌پوش چوبی و آشپزخانه‌ی سفید؛ آماده‌ی سکونت.", amen: ["آسانسور", "پارکینگ", "انباری"] }),
    listing({ id: "p9", name: "دفتر نورگیر با چیدمان آماده", cat: "t4", pics: ["h6", "h5"], deal: "فروش", price: 12_000_000_000, city: "اصفهان", where: "خیابان چهارباغ بالا", area: "۷۵", beds: "۲", baths: "۱", built: "۱۴۰۰", floor: "۴ از ۹", text: "دفتر کار روشن با میزهای آماده و اتاق جلسه؛ مناسب شرکت‌های نوپا و دفاتر مشاوره.", amen: ["سند اداری", "آسانسور", "پارکینگ"] }),
  ];
  const post = (t: string) =>
    `${t}\n\nپیش از هر چیز بودجه‌ی واقعی‌تان را مشخص کنید و هزینه‌های جانبی مثل کمیسیون، جابه‌جایی و تعمیرات احتمالی را هم در نظر بگیرید.\n\nملک را در ساعت‌های مختلف روز ببینید؛ نور، سروصدا و رفت‌وآمد محله در صبح و شب فرق می‌کند.`;
  return {
    ...base,
    basics: {
      ...base.basics,
      fullName: "آشیانه",
      jobTitle: "مشاور املاک",
      avatarUrl: "",
      email: "info@example.com",
      phone: "021 1234 5678",
      location: "تهران، خیابان شریعتی، پلاک ۲۴۰",
      summary: "آشیانه؛ خرید، فروش و اجاره‌ی ملک با مشاوری که کنار شماست، از اولین بازدید تا تحویل کلید.",
      links: [
        { id: "as1", type: "instagram", url: "https://instagram.com/example" },
        { id: "as2", type: "telegram", url: "https://t.me/example" },
        { id: "as3", type: "whatsapp", url: "https://wa.me/example" },
      ],
    },
    site: {
      ...base.site,
      address: "تهران، خیابان شریعتی، بالاتر از پل صدر، پلاک ۲۴۰",
      contactNote: "شنبه تا چهارشنبه: ۹ تا ۱۹\nپنجشنبه: ۹ تا ۱۴\nجمعه: تعطیل",
      contactTitle: "تماس با ما",
      contactText: "برای خرید، فروش یا اجاره‌ی ملک پیام بگذارید یا تماس بگیرید؛ مشاور ما در کمتر از یک روز کاری پاسخ می‌دهد.",
      mapUrl: "https://www.openstreetmap.org/?mlat=35.7700&mlon=51.4430#map=16/35.7700/51.4430",
      aboutTitle: "خانه‌ی خوب، پیدا کردنی است.",
      aboutText: "در آشیانه باور داریم انتخاب خانه یکی از مهم‌ترین تصمیم‌های زندگی است؛ برای همین با حوصله گوش می‌دهیم، گزینه‌ها را شفاف کنار هم می‌گذاریم و تا امضای قرارداد کنار شما می‌مانیم.",
      aboutImage: img("h3"),
      heroImage: img("h7"),
      gallery: [],
      shop: {
        categories: cats,
        products,
        heroImage: img("h10"),
        heroKicker: "خرید، فروش و اجاره‌ی ملک",
        heroTitle: "خانه‌ای که دنبالش هستید، این‌جاست",
        heroText: "صدها آگهی بررسی‌شده در بهترین محله‌ها، با مشاورانی که بازار را می‌شناسند.",
        perks: [
          { id: "sv1", title: "خرید ملک", text: "بر اساس بودجه و سبک زندگی‌تان گزینه‌های مناسب را پیدا می‌کنیم و در بازدیدها همراهتان هستیم.", image: img("h4") },
          { id: "sv2", title: "فروش ملک", text: "قیمت‌گذاری واقعی، عکاسی حرفه‌ای و معرفی ملک شما به خریداران جدی.", image: img("h8") },
          { id: "sv3", title: "اجاره", text: "از سوئیت مبله تا دفتر کار؛ قرارداد شفاف و پیگیری تا تحویل کلید.", image: img("h1") },
        ],
        stats: [
          { id: "w1", value: "", label: "آگهی‌های بررسی‌شده", text: "هر ملک را پیش از انتشار از نزدیک می‌بینیم تا عکس و توضیحش با واقعیت یکی باشد." },
          { id: "w2", value: "", label: "قیمت‌گذاری شفاف", text: "قیمت پیشنهادی هر ملک را با معامله‌های اخیر همان محله مقایسه می‌کنیم." },
          { id: "w3", value: "", label: "همراهی تا قرارداد", text: "از هماهنگی بازدید تا بررسی سند و تنظیم قرارداد، یک مشاور مشخص کنار شماست." },
        ],
        banners: [
          { id: "c1", title: "تهران", image: img("h7") },
          { id: "c2", title: "شیراز", image: img("h9") },
          { id: "c3", title: "اصفهان", image: img("h6") },
          { id: "c4", title: "کرج", image: img("h3") },
        ],
        lookImage: img("h8"),
        lookTitle: "بیش از پانزده سال، کنار خانواده‌ها برای پیدا کردن خانه.",
        promoTitle: "ما خانه نمی‌فروشیم؛ کمک می‌کنیم خانه‌تان را پیدا کنید.",
        promoText: "آشیانه از سال ۱۳۸۸ با یک دفتر کوچک در شریعتی شروع کرد. امروز تیمی از مشاوران باتجربه در چند شهر داریم، اما هنوز همان اصل اول را حفظ کرده‌ایم: صداقت درباره‌ی ملک، حتی وقتی به ضرر معامله باشد.",
        newImage: img("h10"),
        newTitle: "پنت‌هاوس الهیه، یکی از معامله‌های امسال",
        showcaseTitle: "اول گوش می‌دهیم، بعد پیشنهاد می‌دهیم.",
        showcaseText: "پیش از نشان دادن هر ملک، درباره‌ی بودجه، محله، رفت‌وآمد و سبک زندگی‌تان می‌پرسیم.\n\nنتیجه بازدیدهای کمتر و انتخابی مطمئن‌تر است.",
        discoverImage: img("h2"),
        trendImage: img("h5"),
        bestTitle: "اعتماد، مهم‌ترین سرمایه‌ی ماست.",
        bestText: "اطلاعات ملک را کامل و بی‌پرده می‌گوییم، کمیسیون را از اول روشن می‌کنیم و هیچ قراردادی را بدون بررسی سند امضا نمی‌کنیم.",
        schedule: { ...consultSchedule(), closed: [] },
        faqTitle: "سؤالات متداول",
        pages: [{ id: "ap1", slug: "commission", title: "کمیسیون و قرارداد", text: "کمیسیون طبق تعرفه‌ی رسمی و پیش از بازدید اعلام می‌شود.\n\nقرارداد پس از بررسی سند و استعلام‌ها تنظیم می‌شود." }],
        posts: [
          { id: "b1", title: "پیش از خرید آپارتمان به چه چیزهایی دقت کنیم؟", image: img("h4"), date: ago(4), author: "تیم آشیانه", category: "خرید", text: post("خرید خانه فقط انتخاب متراژ و قیمت نیست؛ سند، استحکام بنا و محله هم به همان اندازه مهم‌اند.") },
          { id: "b2", title: "اجاره‌ی سوئیت مبله؛ چه چیزهایی باید در قرارداد بیاید؟", image: img("h1"), date: ago(11), author: "تیم آشیانه", category: "اجاره", text: post("فهرست وسایل، وضعیت هر کدام و مسئولیت تعمیرات را حتماً در قرارداد بنویسید.") },
          { id: "b3", title: "چطور قیمت واقعی ملکتان را پیدا کنید؟", image: img("h8"), date: ago(19), author: "تیم آشیانه", category: "فروش", text: post("قیمت درست از مقایسه با معامله‌های واقعی همان محله به دست می‌آید، نه آگهی‌های اینترنتی.") },
          { id: "b4", title: "دفتر کار اجاره کنیم یا بخریم؟", image: img("h5"), date: ago(30), author: "تیم آشیانه", category: "تجاری", text: post("برای تیم‌های در حال رشد، اجاره انعطاف بیشتری دارد؛ اما خرید در بلندمدت سرمایه می‌سازد.") },
        ],
        paymentNote: "",
        orderNote: "",
      },
    },
  };
}

/* ───────────── Styles ───────────── */

const css = /* css */ `
.as { --as-ink: #18302a; --as-muted: #6a7570; --as-line: #e6dfd3; --as-soft: #f6f1e8; --as-green: #1f4d40; --as-green-d: #15372e; --as-clay: #c0714a; --as-clay-d: #a55d39; --as-pink: #F8EBEF; --as-lilac: #F6E8F4; --as-blue: #D8EDF5; --as-sand: #F5ECE9;
  --as-hot: #E5484D; --as-off: #F0883E; --as-acc: var(--color-primary);
  --as-wrap: min(1370px, 100% - 2 * clamp(14px, 3cqi, 40px));
  --sk-accent: var(--as-green); --sk-card: var(--color-bg); --sk-line: var(--as-line); --sk-soft: var(--as-soft); --sk-muted: var(--as-muted); --sk-card-radius: 0; --sk-radius: 0;
  background: var(--color-bg); color: var(--as-ink); min-height: 100%; font-size: 14px; font-weight: 300; line-height: 1.8; }
.as a { color: inherit; text-decoration: none; }
.as button { font: inherit; color: inherit; }
.as .sk-btn { border-radius: 10px; background: var(--as-green); color: #fff; }
.as .sk-btn:hover { background: var(--as-acc); }
.as .sk-form input, .as .sk-form textarea, .as .sk-coupon input, .as .sk-card { border-radius: 0; }
.as b, .as strong, .as h3 { font-weight: 600; }
.as h1, .as h2 { font-weight: 400; letter-spacing: 0; line-height: 1.5; }
.as .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
.as-wrap { width: var(--as-wrap); margin-inline: auto; }
.as-ico { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 1.4; stroke-linecap: round; stroke-linejoin: round; flex: none; }
.as-act { display: contents; }
.as-sec { padding-block: clamp(40px, 5.5cqi, 80px); }
.as-sec-tight { padding-top: 10px; }
.as-sec-line { border-top: 1px solid var(--as-line); }
.as-muted { color: var(--as-muted); }
.as-notice { padding: 18px 24px; border-inline-start: 3px solid var(--as-ink); background: var(--as-soft); }
.as-error { padding: 12px 16px; background: #FDECEC; color: #C62A2F; }
.as-text { display: grid; gap: 14px; color: var(--as-muted); line-height: 2.1; }
.as-pic { position: relative; display: block; overflow: hidden; background: var(--as-soft); }
.as-pic img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.as-add { display: grid; place-items: center; min-height: 80px; border: 1px dashed var(--as-line); color: var(--as-muted); cursor: pointer; }
.as-main > * { animation: as-in .6s cubic-bezier(.2, 1, .3, 1) backwards; }
@keyframes as-in { from { opacity: 0; transform: translateY(14px); } }

/* Buttons: black, a framed light one, a grey wide one; small sizes */
.as-btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 44px; padding: 0 28px; border: 1px solid #111; background: #111; color: #fff !important; font-size: .86em; font-weight: 500; cursor: pointer; transition: background .25s, color .25s, border-color .25s; }
.as-btn:hover { background: var(--as-acc); border-color: var(--as-acc); }
.as-btn.ghost { background: transparent; color: #111 !important; }
.as-btn.ghost:hover { background: #111; color: #fff !important; border-color: #111; }
.as-btn.grey { background: var(--as-soft); border-color: var(--as-soft); color: #111 !important; }
.as-btn.grey:hover { background: #111; border-color: #111; color: #fff !important; }
.as-btn.small { min-height: 36px; padding: 0 18px; font-size: .8em; }
.as-btn.tiny { min-height: 30px; padding: 0 14px; font-size: .76em; }
.as-btn.wide, .as-btn.full { width: 100%; }
.as-under { display: inline-block; padding-bottom: 2px; border: 0; border-bottom: 1px solid currentColor; background: none; font-size: .8em; font-weight: 500; cursor: pointer; }
.as-under:hover { color: var(--as-acc); }
.as-more { display: inline-flex; align-items: center; gap: 4px; font-size: .86em; }
.as-more .as-ico { width: 16px; height: 16px; }

/* Headings of sections */
.as-head-c { display: grid; justify-items: center; gap: 4px; margin-bottom: clamp(22px, 3cqi, 36px); text-align: center; }
.as-head-c h2 { font-size: clamp(1.5em, 2.2cqi, 2.05em); }
.as-head-c p, .as-head-c a { color: var(--as-muted); font-size: .92em; }

/* Header */
.as-head { position: sticky; top: 0; z-index: 30; background: var(--color-bg); }
.as-head-home { border-bottom: 1px solid transparent; }
.as-head-in { display: flex; align-items: center; gap: 28px; min-height: 76px; }
.as-logo { display: inline-flex; align-items: center; flex: none; }
.as-logo img { display: block; width: auto; height: 22px; }
.as-logo b { font-size: 1.7em; font-weight: 400; letter-spacing: .02em; }
/* ───── English only (Linea) ───── */
.as-linea { display: grid; grid-template-columns: auto 1fr; column-gap: 10px; align-items: center; line-height: 1.1; }
.as-linea i { grid-row: 1 / 3; width: 3px; height: 34px; border-radius: 2px; background: currentColor; }
.as-linea b { font-size: 1.55em; font-weight: 600; letter-spacing: .14em; text-transform: uppercase; }
.as-linea small { font-size: .62em; letter-spacing: .18em; text-transform: uppercase; opacity: .75; }
.as-facts { display: flex; flex-wrap: wrap; gap: 8px; margin: 4px 0 10px; padding: 0; list-style: none; }
.as-facts li { padding: 5px 12px; border: 1px solid rgb(255 255 255 / .35); border-radius: 999px; background: rgb(0 0 0 / .25); backdrop-filter: blur(6px); font-size: .82em; letter-spacing: .02em; }
.as-facts .as-count { border-color: transparent; background: #fff; color: #111; font-weight: 700; }
.as-figures { background: #111; color: #fff; }
.as-figures .as-wrap { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 24px; padding-block: 38px; }
.as-figures div { display: grid; gap: 4px; padding-inline-start: 18px; border-inline-start: 1px solid rgb(255 255 255 / .2); }
.as-figures b { font-size: clamp(2em, 3.4cqi, 2.8em); font-weight: 300; letter-spacing: -.02em; }
.as-figures small { color: rgb(255 255 255 / .65); font-size: .82em; letter-spacing: .12em; text-transform: uppercase; }
.as-pano-num { display: block; margin-bottom: 6px; font-size: 2.2em; font-weight: 200; opacity: .85; }
.w-page[dir="ltr"] .as-pano-more { grid-template-rows: 1fr !important; opacity: 1 !important; }
.w-page[dir="ltr"] .as-pano-text { background: linear-gradient(0deg, rgb(0 0 0 / .7), transparent 70%); }
.w-page[dir="ltr"] .as-post { padding: 10px 10px 16px; border-radius: 18px; background: #fff; box-shadow: 0 14px 34px -22px rgb(0 0 0 / .35); transition: transform .3s, box-shadow .3s; }
.w-page[dir="ltr"] .as-post:hover { transform: translateY(-4px); box-shadow: 0 22px 40px -22px rgb(0 0 0 / .45); }
.w-page[dir="ltr"] .as-post-pic { position: relative; border-radius: 12px; overflow: hidden; }
.as-post-cat { position: absolute; top: 10px; left: 10px; padding: 4px 10px; border-radius: 999px; background: #fff; color: #111; font-size: .72em; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; }
.as-cta { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 18px; margin-bottom: 46px; padding: clamp(24px, 4cqi, 44px); border-radius: 22px; background: radial-gradient(80% 140% at 100% 0%, #3a3a3a, #111 60%); color: #fff; }
.as-cta h3 { margin: 0 0 6px; font-size: clamp(1.4em, 2.6cqi, 2.1em); font-weight: 400; }
.as-cta p { margin: 0; color: rgb(255 255 255 / .7); }
.as-strip .as-cta .as-btn { background: #fff !important; color: #111 !important; border-color: #fff !important; }

.as-nav { display: flex; align-items: center; gap: clamp(14px, 2cqi, 30px); margin-inline: auto; font-size: .86em; font-weight: 500; }
.as-nav-item { position: relative; }
.as-nav-item > a { display: inline-flex; align-items: center; gap: 3px; padding: 26px 0; transition: color .2s; }
.as-nav-item > a::after { content: ""; position: absolute; inset-inline: 0; bottom: 20px; height: 1px; background: currentColor; transform: scaleX(0); transition: transform .3s; }
.as-nav-item > a:hover::after, .as-nav-item > a[aria-current="page"]::after { transform: scaleX(1); }
.as-caret { width: 12px; height: 12px; stroke-width: 1.6; }
.as-sub { position: absolute; top: 100%; inset-inline-start: -18px; z-index: 5; display: grid; min-width: 200px; padding: 12px 0; background: var(--color-bg); box-shadow: 0 14px 30px -18px rgb(0 0 0 / .35); opacity: 0; visibility: hidden; transform: translateY(8px); transition: opacity .25s, transform .25s, visibility .25s; }
.as-nav-item:hover .as-sub, .as-nav-item:focus-within .as-sub { opacity: 1; visibility: visible; transform: none; }
.as-sub a { padding: 7px 20px; font-weight: 400; }
.as-sub a:hover { color: var(--as-acc); }
.as-icons { display: flex; align-items: center; gap: 18px; }
.as-icon { position: relative; display: inline-flex; align-items: center; transition: color .2s; }
.as-icon:hover { color: var(--as-acc); }
.as-icon > i { position: absolute; top: -7px; inset-inline-end: -9px; min-width: 16px; height: 16px; padding: 0 3px; border-radius: 99px; background: #111; color: #fff; font-size: 10px; font-style: normal; font-weight: 500; line-height: 16px; text-align: center; }
.as-head-inner .as-head-in { display: grid; grid-template-columns: 1fr auto 1fr; min-height: 80px; }
.as-head-inner .as-icons { justify-self: end; }
.as-head-search { display: flex; width: min(340px, 100%); border: 1px solid var(--as-line); }
.as-head-search input, .as-side-search input, .as-drawer-search input { flex: 1; min-width: 0; padding: 9px 14px; border: 0; background: none; color: inherit; font: inherit; font-size: .9em; }
.as-head-search input:focus, .as-side-search input:focus, .as-drawer-search input:focus { outline: none; }
.as-head-search button, .as-side-search button, .as-drawer-search button { display: grid; place-items: center; padding-inline: 12px; border: 0; background: none; cursor: pointer; }
.as-head-search .as-ico { width: 17px; height: 17px; }
.as-head-row2 { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; border-top: 1px solid var(--as-line); }
.as-head-row2 .as-nav { margin: 0; }
.as-head-row2 .as-nav-item > a { padding: 14px 0; }
.as-head-row2 .as-nav-item > a::after { bottom: 9px; }
.as-browse { position: relative; font-size: .84em; font-weight: 600; }
.as-browse > summary { display: inline-flex; align-items: center; gap: 8px; padding: 13px 0; cursor: pointer; list-style: none; }
.as-browse > summary::-webkit-details-marker { display: none; }
.as-browse > div { position: absolute; top: 100%; inset-inline-start: 0; z-index: 6; display: grid; min-width: 230px; padding: 8px 0; border: 1px solid var(--as-line); background: var(--color-bg); box-shadow: 0 14px 30px -18px rgb(0 0 0 / .35); }
.as-browse > div a { padding: 8px 18px; font-weight: 400; }
.as-browse > div a:hover { background: var(--as-soft); }
.as-head-contact { display: flex; justify-content: flex-end; gap: 22px; font-size: .84em; }
.as-head-contact a { display: inline-flex; align-items: center; gap: 6px; }
.as-head-contact .as-ico { width: 17px; height: 17px; }
.as-menu { display: none; }
.as-menu > summary { list-style: none; cursor: pointer; }
.as-menu > summary::-webkit-details-marker { display: none; }
.as-burger .as-x { display: none; }
.as-menu[open] > summary { position: fixed; inset: 0; z-index: 100; display: block; width: auto; height: auto; background: rgb(0 0 0 / .4); }
.as-menu[open] .as-burger-ico { display: none; }
.as-menu[open] .as-x { position: absolute; top: 16px; inset-inline-end: 16px; display: block; width: 40px; height: 40px; padding: 9px; border-radius: 50%; background: #fff; color: #111; }
.as-drawer { position: fixed; top: 0; inset-inline-start: 0; z-index: 101; display: grid; align-content: start; gap: 4px; width: min(340px, 86%); height: 100vh; padding: 18px 22px 90px; overflow-y: auto; background: var(--color-bg); box-shadow: 0 0 40px rgb(0 0 0 / .2); animation: as-drawer .35s cubic-bezier(.2, 1, .3, 1); }
@keyframes as-drawer { from { transform: translateX(100%); } }
/* The open phone menu sits above everything of the page (the header is its own layer, under the bar of shortcuts otherwise). */
.as-head:has(.as-menu[open]) { z-index: 200; }
.as:has(.as-menu[open]) .as-phonebar { visibility: hidden; }
.as .as-drawer .as-nav-item > a { color: var(--as-brown); padding: 12px 0; }
.as .as-drawer .as-nav-item > a[aria-current="page"] { color: var(--as-red); }
.as .as-drawer { color: var(--as-brown); }
.as .as-menu[open] .as-x { width: 42px; height: 42px; padding: 10px; color: #111; stroke-width: 2; }
.as-drawer-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
.as .as-drawer-head { margin: -18px -22px 10px; padding: 14px 22px; background: var(--as-choc); }
.as-drawer-search { display: flex; margin-bottom: 8px; border: 1px solid var(--as-line); }
.as-drawer-nav { display: grid; }
.as-drawer-nav .as-nav-item > a { width: 100%; padding: 11px 0; border-bottom: 1px solid var(--as-line); }
.as-drawer-nav .as-nav-item > a::after, .as-drawer-nav .as-caret { display: none; }
.as-drawer-nav .as-sub { position: static; display: grid; min-width: 0; padding: 0 14px 6px; box-shadow: none; opacity: 1; visibility: visible; transform: none; }
.as-drawer-nav .as-sub a { padding: 6px 0; font-size: .92em; color: var(--as-muted); }
.as-drawer > a { padding: 10px 0; }
.as-drawer hr { width: 100%; margin: 8px 0; border: 0; border-top: 1px solid var(--as-line); }
.as-drawer .as-rate { margin-top: 12px; font-size: .82em; }

/* Home: categories, product row, sale head, store strip */
.as-cats { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 20px; }
.as-cat { display: grid; justify-items: center; gap: 14px; text-align: center; }
.as-cat-pic { position: relative; width: 100%; aspect-ratio: 1; overflow: hidden; background: var(--as-soft); }
.as-cat-pic img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; mix-blend-mode: multiply; transition: transform .7s cubic-bezier(.2, 1, .3, 1); }
.as-cat:hover .as-cat-pic img { transform: scale(1.08); }
.as-cat b { font-size: .82em; font-weight: 500; }
.as-slide-row { display: grid; grid-auto-flow: column; grid-auto-columns: calc((100% - 3 * 20px) / 4); gap: 20px; overflow-x: auto; scroll-snap-type: x mandatory; padding-bottom: 12px; scrollbar-width: thin; }
.as-slide-row > * { scroll-snap-align: start; }
.as-sale-head { display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px 18px; margin-bottom: 22px; }
.as-sale-head h2 { font-size: clamp(1.4em, 2cqi, 1.9em); }
.as-sale-head .as-more { margin-inline-start: auto; }
.as-clock { display: inline-flex; align-items: center; gap: 6px; color: var(--as-hot); font-size: .82em; font-weight: 500; }
.as-clock .as-ico { width: 15px; height: 15px; }
.as-store { display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 12px 18px; min-height: 64px; padding: 10px 16px; background: var(--as-lilac); font-size: 1.05em; }
.as-store > .as-ico { width: 22px; height: 22px; }

/* Product cards: a square picture on pale grey (the second picture on hover), badges, side buttons */
.as-card { animation: as-in .6s calc(var(--i) * 50ms) cubic-bezier(.2, 1, .3, 1) backwards; }
.as-img, .as-img img { position: absolute; inset: 0; width: 100%; height: 100%; }
.as-img img { object-fit: cover; mix-blend-mode: multiply; transition: opacity .5s, transform .9s cubic-bezier(.2, 1, .3, 1); }
.as-img .as-img-2 { opacity: 0; }
.as-card:hover .as-img .as-img-2 { opacity: 1; }
.as-card:hover .as-img img { transform: scale(1.04); }
.as-img b { position: absolute; inset: 0; display: grid; place-items: center; font-size: 2.6em; color: var(--as-muted); }
.as-badges { position: absolute; top: 12px; inset-inline-start: 12px; display: grid; justify-items: start; gap: 5px; pointer-events: none; }
.as-badge { display: inline-block; padding: 1px 8px; background: var(--as-hot); color: #fff; font-size: .7em; font-weight: 500; line-height: 1.9; }
.as-badge.off { background: var(--as-off); }
.as-badge.out { position: absolute; top: 12px; inset-inline-start: 12px; background: #8A8A8A; }
.as-badge.dark { background: #111; }
.as-card-acts { position: absolute; top: 12px; inset-inline-end: 12px; z-index: 2; display: grid; gap: 6px; opacity: 0; transform: translateX(-10px); transition: opacity .3s, transform .3s; }
.as-card:hover .as-card-acts, .as-card-acts:focus-within { opacity: 1; transform: none; }
.as-round { display: grid; place-items: center; width: 36px; height: 36px; border: 0; border-radius: 50%; background: #fff; color: #111 !important; box-shadow: 0 4px 14px -6px rgb(0 0 0 / .3); cursor: pointer; transition: background .2s, color .2s; }
.as-round:hover, .as-round.on { background: #111; color: #fff !important; }
.as-round .as-ico { width: 17px; height: 17px; }
.as-card-text { display: grid; justify-items: center; gap: 2px; padding-top: 10px; }
.as-card-cat { color: #999; font-size: .72em; }
.as-card-name { font-size: .92em; font-weight: 400; }
.as-card-name:hover { color: var(--as-acc); }
.as-goldline { color: var(--as-muted); font-size: .76em; }
.as-price { display: inline-flex; flex-wrap: wrap; justify-content: center; align-items: baseline; gap: 2px 8px; font-size: .9em; }
.as-price b { font-weight: 500; }
.as-price s { color: #A0A0A0; font-size: .86em; }
.as-card-desc { color: var(--as-muted); font-size: .86em; line-height: 1.9; }

/* Shop: picture band, bar, grid modes, side column, pages */
.as-banner { position: relative; display: grid; place-items: center; min-height: clamp(150px, 15cqi, 230px); overflow: hidden; background: #D6D6D6; text-align: center; }
.as-banner > img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.as-banner > div { position: relative; display: grid; justify-items: center; gap: 2px; padding: 20px; }
.as-banner h1 { font-size: clamp(1.8em, 3cqi, 2.6em); }
.as-trail { display: flex; flex-wrap: wrap; align-items: center; gap: 2px; color: var(--as-muted); font-size: .8em; }
.as-trail a:hover { color: var(--as-ink); }
.as-trail i { margin-inline: 6px; font-style: normal; opacity: .6; }
.as-trail b { color: var(--as-ink); font-weight: 400; }
.as-sep { width: 12px; height: 12px; margin-inline: 4px; opacity: .6; }
.as-trail-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding-block: 16px; }
.as-prevnext { display: flex; gap: 6px; }
.as-prevnext .as-ico { width: 18px; height: 18px; }
.as-plp { display: grid; grid-template-columns: 270px minmax(0, 1fr); gap: clamp(24px, 3cqi, 40px); align-items: start; padding-block: 26px clamp(40px, 5cqi, 70px); }
.as-plp-bar { display: flex; align-items: center; gap: 16px; margin-bottom: 22px; font-size: .86em; }
.as-plp-bar > small { margin-inline-end: auto; color: var(--as-muted); font-size: 1em; }
.as-views { display: flex; gap: 6px; }
.as-views a { display: grid; place-items: center; width: 30px; height: 30px; color: #B5B5B5; }
.as-views a[aria-current], .as-views a:hover { color: #111; }
.as-views .as-ico { width: 18px; height: 18px; }
.as-sort { position: relative; }
.as-sort > summary { display: inline-flex; align-items: center; gap: 6px; padding: 6px 0; color: var(--as-muted); cursor: pointer; list-style: none; }
.as-sort > summary::-webkit-details-marker { display: none; }
.as-sort > summary b { color: var(--as-ink); font-weight: 400; }
.as-sort-list { position: absolute; top: 100%; inset-inline-start: 0; z-index: 5; display: grid; min-width: 170px; border: 1px solid var(--as-line); background: var(--color-bg); box-shadow: 0 12px 24px -16px rgb(0 0 0 / .3); }
.as-sort-list button { width: 100%; padding: 8px 14px; border: 0; background: none; text-align: start; cursor: pointer; }
.as-sort-list button:hover, .as-sort-list button[aria-current] { background: var(--as-soft); }
.as-grid { display: grid; gap: 34px 20px; }
.as-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.as-cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.as-cols-4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }
.as-cols-list { grid-template-columns: 1fr; gap: 24px; }
.as-row { grid-template-columns: 180px minmax(0, 1fr); gap: 24px; text-align: start; }
.as-row .as-card-text { justify-items: start; align-content: center; padding: 0; gap: 4px; }
.as-row .as-price { justify-content: flex-start; }
.as-row .as-btn { margin-top: 10px; }
.as-pager { display: flex; justify-content: center; gap: 8px; margin-top: 40px; }
.as-pager a { display: grid; place-items: center; min-width: 34px; height: 34px; border: 1px solid transparent; font-size: .9em; }
.as-pager a[aria-current] { border-color: #111; }
.as-pager .as-ico { width: 16px; height: 16px; }
.as-side { display: grid; gap: 0; align-content: start; }
.as-plp > .as-side { order: -1; }
.as-side-box { padding-block: 16px; border-bottom: 1px solid var(--as-line); }
.as-side-box > summary { display: flex; align-items: center; justify-content: space-between; font-size: 1.05em; font-weight: 400; cursor: pointer; list-style: none; }
.as-side-box > summary::-webkit-details-marker { display: none; }
.as-side-box:not([open]) .as-caret { transform: rotate(180deg); }
.as-side-box > div { display: grid; gap: 8px; padding-top: 14px; }
.as-side-cats { display: grid; gap: 6px; font-size: .9em; }
.as-side-cats a { display: flex; justify-content: space-between; color: #555; }
.as-side-cats a:hover, .as-side-cats a[aria-current] { color: var(--as-ink); font-weight: 500; }
.as-side-cats small, .as-check small { color: #AAA; }
.as-check { display: flex; align-items: center; gap: 10px; font-size: .9em; color: #555; cursor: pointer; }
.as-check span { flex: 1; }
.as-check input { width: 15px; height: 15px; margin: 0; accent-color: #111; }
.as-sizes { display: flex; flex-wrap: wrap; gap: 6px; }
.as-sizes label { cursor: pointer; }
.as-sizes input { position: absolute; opacity: 0; }
.as-sizes span { display: grid; place-items: center; min-width: 38px; height: 34px; padding: 0 8px; border: 1px solid var(--as-line); font-size: .86em; }
.as-sizes input:checked + span { border-color: #111; background: #111; color: #fff; }
.as-facets-foot { display: flex; align-items: center; gap: 16px; padding-top: 18px; }
.as-range { position: relative; height: 18px; }
.as-range::before { content: ""; position: absolute; inset-inline: 0; top: 50%; height: 2px; margin-top: -1px; background: #111; }
.as-range input { position: absolute; inset: 0; width: 100%; height: 18px; margin: 0; background: none; pointer-events: none; -webkit-appearance: none; appearance: none; }
.as-range input::-webkit-slider-thumb { width: 14px; height: 14px; border: 2px solid #111; border-radius: 50%; background: #fff; cursor: pointer; pointer-events: auto; -webkit-appearance: none; appearance: none; }
.as-range input::-moz-range-thumb { width: 12px; height: 12px; border: 2px solid #111; border-radius: 50%; background: #fff; cursor: pointer; pointer-events: auto; }
.as-range input::-webkit-slider-runnable-track { background: none; }
.as-range input::-moz-range-track { background: none; }
.as-range-foot { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: 12px; }
.as-range-foot small { font-size: .8em; color: #555; }
.as-side-search { display: flex; border: 1px solid var(--as-line); margin-bottom: 4px; }

/* Product page */
.as-product { display: grid; grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr); gap: clamp(26px, 4cqi, 60px); padding-bottom: clamp(30px, 4cqi, 56px); }
.as-gallery { position: relative; display: grid; grid-template-columns: 84px minmax(0, 1fr); gap: 14px; align-items: start; }
.as-gallery.as-n0, .as-gallery.as-n1 { grid-template-columns: 1fr; }
.as-g { position: absolute; opacity: 0; pointer-events: none; }
.as-thumbs { display: grid; gap: 10px; }
.as-thumbs label { position: relative; display: block; aspect-ratio: 1; overflow: hidden; border: 1px solid transparent; background: var(--as-soft); cursor: pointer; transition: border-color .2s; }
.as-thumbs img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; mix-blend-mode: multiply; }
.as-mainpic { position: relative; display: grid; background: var(--as-soft); }
.as-big { grid-area: 1 / 1; position: relative; display: block; aspect-ratio: 1; overflow: hidden; cursor: zoom-in; }
.as-big img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; mix-blend-mode: multiply; }
.as-gallery:not(.as-n0):not(.as-n1) .as-big { visibility: hidden; opacity: 0; transition: opacity .4s; }
${[1, 2, 3, 4, 5, 6].map((n) => `.as-g:nth-of-type(${n}):checked ~ .as-mainpic > .as-big:nth-child(${n})`).join(", ")} { visibility: visible !important; opacity: 1 !important; }
${[1, 2, 3, 4, 5, 6].map((n) => `.as-g:nth-of-type(${n}):checked ~ .as-thumbs > label:nth-child(${n})`).join(", ")} { border-color: #111; }
.as-zoom-ico { position: absolute; top: 14px; inset-inline-end: 14px; display: grid; place-items: center; width: 34px; height: 34px; border-radius: 50%; background: #fff; }
.as-zoom-ico .as-ico { width: 16px; height: 16px; }
.as-mainpic .as-badges, .as-mainpic .as-badge.out { z-index: 1; }
.as-info { display: grid; gap: 12px; align-content: start; }
.as-info h1 { font-size: clamp(1.5em, 2.1cqi, 2em); line-height: 1.5; }
.as-rating { display: inline-flex; align-items: center; gap: 6px; font-size: .86em; color: var(--as-muted); }
.as-info-price { display: flex; align-items: center; gap: 12px; }
.as-info-price .as-price { font-size: 1.35em; }
.as-save { padding: 1px 8px; background: var(--as-off); color: #fff; font-size: .78em; }
.as-desc { color: var(--as-muted); line-height: 2; }
.as-avail { font-size: .9em; }
.as-avail .in { color: #16A34A; font-weight: 500; }
.as-avail .out { color: var(--as-hot); font-weight: 500; }
.as-goldbox { display: grid; gap: 8px; padding: 16px 18px; border: 1px solid var(--as-line); background: #FCFAF6; }
.as-goldbox h3 { font-size: .95em; }
.as-goldbox dl { display: grid; grid-template-columns: repeat(3, auto); justify-content: start; column-gap: 10px; row-gap: 0; margin: 0; font-size: .88em; }
.as-goldbox dt { grid-row: 1; color: var(--as-muted); }
.as-goldbox dd { grid-row: 2; margin: 0 0 0 24px; font-weight: 500; }
.as-goldbox .as-under { justify-self: start; }
.as-buy { display: grid; gap: 10px; }
.as-buy-row { display: flex; gap: 10px; }
.as-buy-row .as-btn { flex: 1; }
.as-qty input { width: 90px; height: 44px; padding: 0 10px; border: 1px solid var(--as-line); background: var(--color-bg); color: inherit; font: inherit; text-align: center; }
.as-links { display: flex; flex-wrap: wrap; gap: 8px 22px; padding-top: 6px; }
.as-linkbtn { display: inline-flex; align-items: center; gap: 6px; padding: 0; border: 0; background: none; font-size: .86em; cursor: pointer; }
.as-linkbtn:hover { color: var(--as-acc); }
.as-linkbtn .as-ico, .as-eta .as-ico { width: 17px; height: 17px; }
.as-eta { display: flex; align-items: center; gap: 8px; font-size: .86em; color: #555; }
.as-eta b { font-weight: 500; color: var(--as-ink); }
.as-meta { display: flex; align-items: center; gap: 6px; color: var(--as-muted); font-size: .86em; }
.as-meta a:hover { color: var(--as-ink); }
.as-share .as-ico { width: 17px; height: 17px; }
.as-tabs { display: grid; padding-block: 10px clamp(30px, 4cqi, 60px); border-top: 1px solid var(--as-line); }
.as-tab-in { position: absolute; opacity: 0; pointer-events: none; }
.as-tab-labels { display: flex; justify-content: center; flex-wrap: wrap; gap: 6px clamp(18px, 3cqi, 44px); margin-bottom: 26px; }
.as-tab-labels label { position: relative; padding: 14px 0 8px; color: var(--as-muted); font-size: 1.02em; cursor: pointer; }
.as-tab-labels label::after { content: ""; position: absolute; inset-inline: 0; bottom: 0; height: 1px; background: #111; transform: scaleX(0); transition: transform .3s; }
.as-tab-panel { display: none; }
${[1, 2, 3, 4].map((n) => `.as-tab-in:nth-of-type(${n}):checked ~ .as-tab-panels > .as-tab-panel:nth-child(${n})`).join(", ")} { display: block; animation: as-in .4s ease both; }
${[1, 2, 3, 4].map((n) => `.as-tab-in:nth-of-type(${n}):checked ~ .as-tab-labels > label:nth-child(${n})`).join(", ")} { color: var(--as-ink); }
${[1, 2, 3, 4].map((n) => `.as-tab-in:nth-of-type(${n}):checked ~ .as-tab-labels > label:nth-child(${n})::after`).join(", ")} { transform: scaleX(1); }
.as-tab-desc { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: clamp(20px, 4cqi, 60px); align-items: start; }
.as-tab-desc img { width: 100%; max-height: 460px; aspect-ratio: 4 / 3; object-fit: cover; background: var(--as-soft); }
.as-specs { width: min(720px, 100%); margin-inline: auto; }
.as-breakup { display: grid; gap: 12px; width: min(620px, 100%); margin-inline: auto; }
.as-breakup table { width: 100%; border-collapse: collapse; font-size: .92em; }
.as-breakup th, .as-breakup td { padding: 11px 14px; border-bottom: 1px solid var(--as-line); text-align: start; font-weight: 400; }
.as-breakup td { text-align: end; white-space: nowrap; }
.as-breakup tr:nth-child(odd) { background: #FAFAFA; }
.as-breakup .total th, .as-breakup .total td { border-bottom: 0; background: #111; color: #fff; font-weight: 500; }
.as-breakup p { font-size: .84em; }
.as-tab-panels .sk-reviews { width: min(860px, 100%); margin-inline: auto; }

/* About */
.as-about-top { display: grid; justify-items: center; gap: 4px; padding-block: 0 clamp(18px, 2.4cqi, 32px); text-align: center; }
.as-about-top h1, .as-page-title { font-size: clamp(1.8em, 2.8cqi, 2.5em); }
.as-page-title { padding-block: 6px 18px; }
.as-about-top p { max-width: 40em; color: var(--as-muted); }
.as-about-pics { display: grid; grid-template-columns: 1fr 1fr; }
.as-about-pics > .as-pic { aspect-ratio: 960 / 687; }
.as-story { display: grid; grid-template-columns: minmax(0, .8fr) minmax(0, 2fr); gap: clamp(20px, 4cqi, 60px); align-items: start; }
.as-story h2 { display: flex; align-items: center; gap: 16px; font-size: clamp(1.5em, 2.3cqi, 2.1em); }
.as-story h2 i { width: 70px; height: 1px; background: currentColor; }
.as-story > div { display: grid; gap: 16px; }
.as-story-lead { font-size: 1.15em; font-weight: 500; line-height: 1.9; white-space: pre-line; }
.as-mission { display: grid; grid-template-columns: 1fr 1fr; align-items: stretch; width: var(--as-wrap); margin-inline: auto; }
.as-mission-pic { aspect-ratio: 960 / 540; }
.as-mission-text { display: grid; align-content: center; gap: 30px; padding: clamp(24px, 4cqi, 60px); background: var(--as-soft); }
.as-mission-text h3 { margin-bottom: 8px; font-size: 1.25em; font-weight: 400; }
.as-mission-text p { color: var(--as-muted); font-size: .9em; line-height: 2; }
.as-values { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 26px; text-align: center; }
.as-values > div { display: grid; justify-items: center; gap: 8px; }
.as-values .as-ico, .as-values img { width: 34px; height: 34px; stroke-width: 1.2; object-fit: contain; }
.as-values h3 { font-size: 1.05em; font-weight: 500; }
.as-values p { max-width: 24em; color: var(--as-muted); font-size: .86em; line-height: 1.9; }
.as-team { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 20px; }
.as-team figure { display: grid; gap: 10px; margin: 0; }
.as-team-pic { position: relative; display: block; aspect-ratio: 435 / 488; overflow: hidden; background: var(--as-soft); }
.as-team-pic img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; transition: transform .8s cubic-bezier(.2, 1, .3, 1); }
.as-team figure:hover img { transform: scale(1.05); }
.as-team figcaption { display: grid; }
.as-team b { font-weight: 500; }
.as-team small { color: var(--as-muted); }
.as-quotes { position: relative; background: var(--as-pink); }
.as-q-in { position: absolute; opacity: 0; pointer-events: none; }
.as-q-list { display: grid; padding-block: clamp(30px, 4cqi, 60px); }
.as-q-item { grid-area: 1 / 1; display: grid; grid-template-columns: minmax(0, 1fr) 240px; align-items: center; gap: clamp(20px, 4cqi, 60px); margin: 0; }
.as-q2 .as-q-item, .as-q3 .as-q-item, .as-q4 .as-q-item, .as-q5 .as-q-item { visibility: hidden; opacity: 0; transition: opacity .5s; }
${[1, 2, 3, 4, 5].map((n) => `.as-q-in:nth-of-type(${n}):checked ~ .as-q-list > .as-q-item:nth-child(${n})`).join(", ")} { visibility: visible; opacity: 1; }
.as-q-item > div { display: grid; justify-items: start; gap: 10px; }
.as-q-item small { font-size: .8em; color: #555; }
.as-stars { color: #F2994A; letter-spacing: 2px; }
.as-q-item blockquote { margin: 0; font-size: clamp(1.1em, 1.6cqi, 1.45em); line-height: 1.8; }
.as-q-item figcaption { font-size: .86em; font-weight: 500; }
.as-q-arrows { display: flex; gap: 14px; margin-top: 10px; }
.as-q-arrows label { cursor: pointer; }
.as-q-pic { position: relative; display: block; aspect-ratio: 1; overflow: hidden; }
.as-q-pic img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }

/* Blog */
.as-blog { display: grid; grid-template-columns: minmax(0, 1fr) 280px; gap: clamp(24px, 4cqi, 56px); align-items: start; padding-bottom: clamp(40px, 5cqi, 70px); }
.as-posts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 40px 24px; }
.as-post-card { display: grid; gap: 8px; align-content: start; justify-items: start; }
.as-post-pic { position: relative; display: block; width: 100%; aspect-ratio: 16 / 9; overflow: hidden; background: var(--as-soft); }
.as-post-pic img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; transition: transform .9s cubic-bezier(.2, 1, .3, 1); }
.as-post-card:hover .as-post-pic img { transform: scale(1.05); }
.as-post-pic .as-badge { position: absolute; top: 12px; inset-inline-start: 12px; }
.as-post-meta { color: #999; font-size: .76em; }
.as-post-card h2 { font-size: 1.2em; line-height: 1.6; }
.as-post-card h2 a:hover { color: var(--as-acc); }
.as-post-card p { color: var(--as-muted); font-size: .9em; line-height: 1.9; }
.as-mini { display: grid; grid-template-columns: 64px 1fr; gap: 12px; align-items: center; }
.as-mini > span:first-child { position: relative; aspect-ratio: 1; overflow: hidden; background: var(--as-soft); }
.as-mini img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.as-mini > span:last-child { display: grid; gap: 2px; font-size: .86em; }
.as-mini b { font-weight: 500; }
.as-mini small { color: #999; }
.as-tags { display: flex; flex-wrap: wrap; gap: 6px; }
.as-tags span { padding: 3px 10px; border: 1px solid var(--as-line); font-size: .8em; }
.as-article { display: grid; gap: 14px; align-content: start; justify-items: start; }
.as-article h1 { font-size: clamp(1.6em, 2.6cqi, 2.3em); }
.as-article-pic { width: 100%; aspect-ratio: 16 / 9; object-fit: cover; }
.as-article .as-text { color: #555; }
.as-post-nav { display: flex; justify-content: space-between; gap: 20px; width: 100%; padding-block: 18px; border-block: 1px solid var(--as-line); }
.as-post-nav a { display: grid; gap: 2px; max-width: 46%; }
.as-post-nav a:last-child { text-align: end; }
.as-post-nav small { color: #999; font-size: .78em; }
.as-post-nav b { font-weight: 400; }
.as-related { display: grid; gap: 14px; width: 100%; }
.as-related h2 { font-size: 1.2em; }
.as-related > div { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
.as-rel { display: grid; gap: 8px; }
.as-rel > span { position: relative; display: block; aspect-ratio: 16 / 10; overflow: hidden; background: var(--as-soft); }
.as-rel img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.as-rel .as-badge { position: absolute; top: 10px; inset-inline-start: 10px; font-style: normal; }
.as-rel b { font-weight: 400; }

/* Contact */
.as-contact { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); gap: clamp(24px, 4cqi, 60px); align-items: start; }
.as-contact-info { display: grid; gap: 20px; }
.as-contact-item { display: flex; align-items: flex-start; gap: 14px; }
.as-contact-item > .as-ico { width: 24px; height: 24px; margin-top: 4px; }
.as-contact-item span { display: grid; }
.as-contact-item small { color: var(--as-muted); }
.as-contact-item b, .as-contact-item a { font-weight: 500; }
.as-message { display: grid; gap: 12px; padding: clamp(20px, 3cqi, 36px); background: var(--as-soft); }
.as-message h2 { font-size: 1.4em; }
.as-message input, .as-message textarea, .as-checkout input, .as-checkout textarea { width: 100%; padding: 11px 14px; border: 1px solid var(--as-line); background: var(--color-bg); color: inherit; font: inherit; }
.as-message input:focus, .as-message textarea:focus, .as-checkout input:focus, .as-checkout textarea:focus { outline: none; border-color: #111; }
.as-message .as-btn { justify-self: start; }
.as-map { position: relative; aspect-ratio: 3 / 1; border: 1px solid var(--as-line); background: var(--as-soft); }
.as-map iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; }
.as-map .as-btn { position: absolute; bottom: 14px; inset-inline-start: 14px; }
.as-map-link { display: flex; align-items: center; justify-content: center; gap: 10px; padding: 50px 20px; border: 1px dashed var(--as-line); }

/* Cart, checkout, search, thanks */
.as-cart { display: grid; grid-template-columns: minmax(0, 1.6fr) minmax(280px, 1fr); gap: clamp(20px, 4cqi, 50px); align-items: start; padding-bottom: clamp(40px, 5cqi, 70px); }
.as-lines { display: grid; border-top: 1px solid var(--as-line); }
.as-line { display: grid; grid-template-columns: 90px minmax(0, 1fr) auto auto auto; align-items: center; gap: 18px; padding: 16px 0; border-bottom: 1px solid var(--as-line); }
.as-line-pic { position: relative; display: block; aspect-ratio: 1; overflow: hidden; background: var(--as-soft); }
.as-line-pic img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; mix-blend-mode: multiply; }
.as-line-info { display: grid; gap: 2px; }
.as-line-info b { font-weight: 500; }
.as-line-info small { color: var(--as-muted); }
.as-stepper { display: flex; align-items: center; border: 1px solid var(--as-line); }
.as-stepper button { width: 34px; height: 34px; border: 0; background: none; font-size: 1.1em; cursor: pointer; }
.as-stepper span { min-width: 24px; text-align: center; }
.as-line-total { min-width: 8em; text-align: end; font-weight: 500; }
.as-remove { display: grid; place-items: center; width: 34px; height: 34px; border: 0; background: none; color: var(--as-muted) !important; cursor: pointer; }
.as-remove:hover { color: var(--as-hot) !important; }
.as-sum { position: sticky; top: 140px; display: grid; gap: 14px; padding: 24px; background: var(--as-soft); }
.as-sum h2 { font-size: 1.25em; }
.as-sum dl { display: grid; grid-template-columns: 1fr auto; gap: 10px; margin: 0; }
.as-sum dd { margin: 0; text-align: end; }
.as-sum .total { padding-top: 12px; border-top: 1px solid #DDD; font-weight: 600; }
.as-sum small { color: var(--as-muted); }
.as-off { color: #15803D; }
.as-sum-lines { display: grid; gap: 8px; margin: 0; padding: 0; list-style: none; font-size: .9em; }
.as-sum-lines li { display: flex; justify-content: space-between; gap: 10px; }
.as-pay { padding: 12px 14px; border: 1px dashed #CCC; background: var(--color-bg); font-size: .86em; line-height: 1.9; }
.as-checkout { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; align-content: start; }
.as-checkout h2, .as-checkout .full, .as-checkout .as-error { grid-column: 1 / -1; }
.as-checkout h2 { font-size: 1.25em; }
.as-checkout label { display: grid; gap: 6px; font-size: .9em; font-weight: 500; }
.as-trap { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
.as-empty { display: grid; justify-items: start; gap: 24px; padding-bottom: clamp(40px, 5cqi, 70px); }
.as-empty .as-notice { justify-self: stretch; }
.as-search { display: grid; gap: 26px; padding-bottom: clamp(40px, 5cqi, 70px); }
.as-search-box { display: flex; width: min(560px, 100%); margin-inline: auto; border: 1px solid #111; }
.as-search-box input { flex: 1; min-width: 0; padding: 16px 20px; border: 0; background: none; color: inherit; font: inherit; }
.as-search-box input:focus { outline: none; }
.as-search-box button { width: 60px; border: 0; background: none; cursor: pointer; }
.as-search .as-muted { text-align: center; }
.as-thanks { display: grid; justify-items: center; gap: 14px; padding-block: clamp(40px, 6cqi, 90px); text-align: center; }
.as-thanks p { max-width: 36em; line-height: 2; }
.as-done { display: grid; place-items: center; width: 72px; height: 72px; border-radius: 50%; background: #E8F6EC; color: #16A34A; font-size: 2em; }

/* Newsletter and footer */
.as-news { padding-block: clamp(36px, 5cqi, 64px); background: var(--as-soft); text-align: center; }
.as-news.is-home { background: var(--color-bg); }
.as-news .as-wrap { display: grid; justify-items: center; gap: 6px; }
.as-news h2 { font-size: clamp(1.4em, 2.1cqi, 1.9em); }
.as-news p { color: var(--as-muted); font-size: .88em; }
.as-news-form { display: flex; gap: 8px; width: min(480px, 100%); margin-top: 14px; }
.as-news-form input { flex: 1; min-width: 0; padding: 10px 14px; border: 1px solid #111; background: var(--color-bg); color: inherit; font: inherit; font-size: .9em; }
.as-news-form button { padding: 0 24px; border: 1px solid #111; background: #111; color: #fff; font-size: .82em; cursor: pointer; transition: background .2s; }
.as-news-form button:hover { background: var(--as-acc); border-color: var(--as-acc); }
.as-foot { padding-top: clamp(40px, 5cqi, 64px); border-top: 1px solid var(--as-line); background: #FAFAFA; font-size: .88em; }
.as-foot-cols { display: grid; grid-template-columns: 1.3fr repeat(4, minmax(0, 1fr)); gap: 30px; padding-bottom: 36px; }
.as-foot-cols > div { display: grid; align-content: start; gap: 8px; }
.as-foot-cols h3 { margin-bottom: 6px; font-size: 1.05em; font-weight: 500; }
.as-foot-cols a { color: #666; }
.as-foot-cols a:hover { color: #111; }
.as-foot-brand small { color: var(--as-muted); }
.as-foot-brand .as-logo img { height: 24px; }
.as-foot-phone { display: flex; align-items: center; gap: 10px; color: #111 !important; }
.as-foot-phone .as-ico { width: 34px; height: 34px; padding: 7px; border-radius: 50%; background: #E9E9E9; }
.as-foot-phone span { display: grid; line-height: 1.5; }
.as-foot-phone small { color: var(--as-muted); }
.as-foot-phone b { font-size: 1.15em; font-weight: 500; }
.as-foot-store p { color: #666; }
.as-foot-store p b { color: #111; }
.as-socials { gap: 4px; }
.as-socials a { width: 32px; height: 32px; border: 0; color: #111; }
.as-socials a:hover { background: #111; color: #fff; }
.as-foot-bottom { display: grid; justify-items: center; gap: 10px; padding-block: 18px 24px; border-top: 1px solid var(--as-line); color: var(--as-muted); text-align: center; }
.as-trust { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; }
.as-trust img { height: 44px; width: auto; }
.as-phonebar { display: none; }
.as-ftog, .as-ftog-btn { display: none; }


/* Big menu under "shop" */
.as-nav-item.has-mega { position: static; }
.as-mega { position: absolute; inset-inline: 0; top: 100%; z-index: 6; border-top: 1px solid var(--as-line); background: var(--color-bg); box-shadow: 0 20px 30px -24px rgb(0 0 0 / .35); opacity: 0; visibility: hidden; transform: translateY(8px); transition: opacity .25s, transform .25s, visibility .25s; }
.as-nav-item.has-mega:hover .as-mega, .as-nav-item.has-mega:focus-within .as-mega { opacity: 1; visibility: visible; transform: none; }
.as-mega-in { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)) 280px; gap: 30px; padding-block: 30px; }
.as-mega-in > div { display: grid; align-content: start; gap: 10px; }
.as-mega h4 { margin: 0 0 4px; font-size: 1em; font-weight: 600; }
.as-mega h4.as-mega-h2 { margin-top: 18px; }
.as-mega-in > div a { color: #666; font-weight: 300; }
.as-mega-in > div a:hover { color: #111; }
.as-mega-card { position: relative; display: block; aspect-ratio: 305 / 400; overflow: hidden; background: var(--as-soft); }
.as-mega-pic, .as-mega-pic img { position: absolute; inset: 0; width: 100%; height: 100%; }
.as-mega-pic img { object-fit: cover; }
.as-mega-note { position: absolute; inset-inline: 12px; bottom: 12px; display: grid; justify-items: center; gap: 2px; padding: 14px 10px; background: #fff; text-align: center; }
.as-mega-note b { font-size: 1.2em; font-weight: 400; }
.as-mega-note small { color: #555; }
.as-browse > summary { min-width: 270px; padding: 13px 18px; background: #111; color: #fff; justify-content: space-between; }
.as-browse > div { min-width: 270px; padding: 0; border-top: 0; }
.as-browse > div a { display: flex; align-items: center; justify-content: space-between; padding: 11px 18px; border-bottom: 1px solid var(--as-line); color: #555; }
.as-browse > div a.strong { color: #111; font-weight: 500; }
.as-browse > div a .as-caret { opacity: .5; }
.as-head-row2 { min-height: 46px; }

/* Phone menu: two tabs, menu and categories */
.as-dtab { position: absolute; opacity: 0; pointer-events: none; }
.as-dtabs { display: flex; gap: 22px; margin: 6px 0 8px; border-bottom: 1px solid var(--as-line); }
.as-dtabs label { padding: 8px 0; color: var(--as-muted); cursor: pointer; border-bottom: 1px solid transparent; margin-bottom: -1px; }
#as-dtab-1:checked ~ .as-dtabs label:first-child, #as-dtab-2:checked ~ .as-dtabs label:last-child { color: #111; border-color: #111; }
.as-dpanel { display: none; }
#as-dtab-1:checked ~ .as-dpanel-1, #as-dtab-2:checked ~ .as-dpanel-2 { display: grid; }
.as-dpanel > a { padding: 10px 0; border-bottom: 1px solid var(--as-line); }
.as-drawer-socials { margin-top: 14px; }

/* Sign-in window and side cart (hidden checkboxes open them) */
.as-pop-in { position: fixed; opacity: 0; pointer-events: none; }
.as-pop, .as-mc { position: fixed; inset: 0; z-index: 120; display: none; }
#as-login:checked + .as-pop, .as-mc-in:checked + .as-mc { display: grid; }
.as-pop { place-items: center; padding: 16px; }
.as-pop-shade { position: absolute; inset: 0; background: rgb(0 0 0 / .45); cursor: pointer; }
.as-pop-box { position: relative; display: grid; gap: 14px; width: min(440px, 100%); max-height: calc(100vh - 32px); overflow-y: auto; padding: 30px 28px; background: var(--color-bg); animation: as-in .35s ease both; }
.as-pop-x { position: absolute; top: 14px; inset-inline-end: 14px; cursor: pointer; }
.as-lt { position: absolute; opacity: 0; pointer-events: none; }
.as-lt-tabs { display: flex; justify-content: center; gap: 30px; }
.as-lt-tabs label { font-size: 1.6em; font-weight: 300; color: #BBB; cursor: pointer; }
#as-lt-1:checked ~ .as-lt-tabs label:first-child, #as-lt-2:checked ~ .as-lt-tabs label:last-child { color: #111; }
.as-pop-form { display: none; gap: 14px; }
#as-lt-1:checked ~ .as-pop-form:nth-of-type(1), #as-lt-2:checked ~ .as-pop-form:nth-of-type(2) { display: grid; }
.as-pop-form label { display: grid; gap: 6px; font-size: .92em; font-weight: 500; }
.as-pop-form label i { color: var(--as-hot); font-style: normal; }
.as-pop-form input { width: 100%; padding: 12px 14px; border: 1px solid var(--as-line); background: var(--color-bg); color: inherit; font: inherit; }
.as-pop-form input:focus { outline: none; border-color: #111; }
.as-pop-form small { color: var(--as-muted); text-align: center; }
.as-pop-form small a { color: #111; text-decoration: underline; }
.as-icon-user { cursor: pointer; }
.as-mc-box { position: absolute; inset-block: 0; inset-inline-end: 0; display: grid; grid-template-rows: auto 1fr auto; width: min(400px, 92%); background: var(--color-bg); animation: as-mc .35s cubic-bezier(.2, 1, .3, 1); }
@keyframes as-mc { from { transform: translateX(-100%); } }
.as-mc-box header { display: flex; align-items: center; justify-content: space-between; padding: 18px 22px; border-bottom: 1px solid var(--as-line); }
.as-mc-box header h2 { font-size: 1.3em; }
.as-mc-box header label { cursor: pointer; }
.as-mc-lines { display: grid; align-content: start; gap: 4px; padding: 6px 22px; overflow-y: auto; }
.as-mc-line { display: grid; grid-template-columns: 76px minmax(0, 1fr) auto; gap: 14px; align-items: start; padding: 14px 0; border-bottom: 1px solid var(--as-line); }
.as-mc-line > div { display: grid; justify-items: start; gap: 6px; }
.as-mc-line small { color: var(--as-muted); }
.as-mc-box footer { display: grid; gap: 10px; padding: 18px 22px 22px; border-top: 1px solid var(--as-line); }
.as-mc-box footer p { display: flex; justify-content: space-between; font-size: 1.05em; }

/* Tablets */
@container (max-width: 1100px) {
  .as-nav { gap: 16px; font-size: .82em; }
  .as-head-contact a:last-child { display: none; }
  .as-cats { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .as-slide-row { grid-auto-columns: calc((100% - 2 * 20px) / 3); }
  .as-plp { grid-template-columns: 230px minmax(0, 1fr); }
  .as-cols-4 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .as-foot-cols { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .as-foot-brand { grid-column: 1 / -1; }
}
@container (max-width: 900px) {
  .as-menu { display: block; }
  .as-nav, .as-head-row2, .as-head-search, .as-icon-user, .as-icon-search, .as-icon-wish { display: none !important; }
  .as-head-in, .as-head-inner .as-head-in { display: grid; grid-template-columns: 1fr auto 1fr; min-height: 60px; gap: 10px; }
  .as-logo { justify-self: center; }
  .as-icons { justify-self: end; }
  .as-head-home { border-bottom-color: var(--as-line); }
  .as-plp { grid-template-columns: 1fr; }
  .as-side { order: -1; display: none; grid-template-columns: 1fr 1fr; column-gap: 20px; margin-bottom: 10px; padding: 4px 16px 16px; border: 1px solid var(--as-line); }
  .as-ftog:checked + .as-side { display: grid; }
  .as-ftog-btn { display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; border: 1px solid #111; cursor: pointer; }
  .as-ftog-btn .as-ico { width: 16px; height: 16px; }
  .as-plp-main { order: 1; }
  .as-side .as-side-box { padding-block: 10px; }
  .as-side-box:not([open]) > div { display: none; }
  .as-facets { display: contents; }
  .as-facets-foot { grid-column: 1 / -1; }
  .as-product { grid-template-columns: 1fr; }
  .as-tab-desc { display: grid; grid-template-columns: 1fr; }
  .as-blog, .as-contact, .as-cart { grid-template-columns: 1fr; }
  .as-sum { position: static; }
  .as-team { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .as-story { grid-template-columns: 1fr; }
  .as-mission { grid-template-columns: 1fr; }
  /* Phones: the bar of shortcuts at the bottom */
  .as-phonebar { position: sticky; bottom: 0; z-index: 40; display: grid; grid-template-columns: repeat(4, 1fr); border-top: 1px solid var(--as-line); background: var(--color-bg); }
  .as-phonebar a { position: relative; display: grid; justify-items: center; gap: 0; padding: 8px 0 6px; font-size: .7em; }
  .as-phonebar a[aria-current] { color: var(--as-acc); }
  .as-phonebar .as-ico { width: 20px; height: 20px; }
  .as-phonebar i { position: absolute; top: 3px; left: calc(50% + 6px); min-width: 15px; height: 15px; border-radius: 99px; background: #111; color: #fff; font-size: 9px; font-style: normal; line-height: 15px; text-align: center; }
}
@container (max-width: 600px) {
  .as { font-size: 13.5px; }
  .as-cats { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
  .as-slide-row { grid-auto-columns: calc((100% - 12px) / 2); gap: 12px; }
  .as-cols-2, .as-cols-3, .as-cols-4 { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 26px 12px; }
  .as-row { grid-template-columns: 110px minmax(0, 1fr); gap: 14px; }
  .as-card-acts { opacity: 1; transform: none; }
  .as-round { width: 30px; height: 30px; }
  .as-plp-bar { flex-wrap: wrap; gap: 8px; }
  .as-plp-bar > small { flex-basis: 100%; order: 3; }
  .as-views { margin-inline-start: auto; }
  .as-side { grid-template-columns: 1fr; }
  .as-gallery { grid-template-columns: 1fr; }
  .as-thumbs { order: 2; grid-template-columns: repeat(6, minmax(0, 1fr)); }
  .as-perks { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .as-buy-row .as-btn { padding-inline: 12px; }
  .as-posts, .as-related > div { grid-template-columns: 1fr; }
  .as-q-item { grid-template-columns: 1fr; }
  .as-q-pic { width: 160px; order: -1; }
  .as-line { grid-template-columns: 72px minmax(0, 1fr) auto; gap: 10px; }
  .as-line .as-stepper { grid-column: 2; justify-self: start; }
  .as-line-total { grid-column: 2 / -1; grid-row: 3; min-width: 0; }
  .as-checkout { grid-template-columns: 1fr; }
  .as-foot-cols { grid-template-columns: 1fr 1fr; gap: 24px; }
  .as-news-form { flex-direction: column; }
  .as-news-form button { min-height: 42px; }
  .as-map { aspect-ratio: 1.3; }
  .as-trail-row { padding-block: 10px; }
}
@media (prefers-reduced-motion: reduce) {
  .as-main > *, .as-card, .as-drawer { animation: none !important; }
}

/* ───── Base look: quiet, soft motion ───── */
.as { --as-ink: #18302a; --as-muted: #6a7570; --as-line: #e6dfd3; --as-soft: #f6f1e8; --as-ease: cubic-bezier(.25, .1, .25, 1); --as-slow: .9s;
  --as-wrap: min(1180px, 100% - 2 * clamp(18px, 4cqi, 48px)); --sk-accent: var(--as-ink); color: var(--as-ink); font-weight: 300; overflow-x: clip; }
.as-wrap { width: var(--as-wrap); margin-inline: auto; }
.as-sec { padding-block: clamp(40px, 5.5cqi, 84px); }
.as h1, .as h2, .as h3 { font-weight: 400; letter-spacing: 0; }
.as-h1 { font-size: clamp(1.8em, 3cqi, 2.6em); line-height: 1.4; }
.as-h2 { font-size: clamp(1.4em, 2.2cqi, 2em); line-height: 1.55; white-space: pre-line; }
.as-h3 { font-size: 1.25em; margin-bottom: 18px; }
.as-kicker { display: block; margin-bottom: 10px; color: var(--as-muted); font-size: .82em; }
.as-ruled::after { content: ""; display: block; width: 70px; height: 1px; margin: 22px 10px 0; background: #999; }
.as-text { color: #444; line-height: 2.1; }
.as-text p + p { margin-top: 1em; }
.as-muted { color: var(--as-muted); line-height: 2; }
.as-notice { color: var(--as-muted); }
.as-btn { display: inline-flex; align-items: center; justify-content: center; min-height: 44px; padding: 0 26px; border: 1px solid var(--as-ink); background: var(--as-ink); color: #fff !important; font-weight: 400; font-size: .9em; transition: background var(--as-slow) var(--as-ease), color var(--as-slow) var(--as-ease); }
.as-btn:hover { background: #fff; color: var(--as-ink) !important; }
.as-btn.ghost { background: transparent; color: var(--as-ink) !important; }
.as-btn.ghost:hover { background: var(--as-ink); color: #fff !important; }
.as-btn.ghost.light { border-color: rgb(255 255 255 / .8); color: #fff !important; }
.as-btn.ghost.light:hover { background: #fff; color: var(--as-ink) !important; }
.as-btn.small { min-height: 38px; padding: 0 20px; font-size: .85em; }
.as-btn.wide { width: 100%; }
.as .sk-btn { border-radius: 0; background: var(--as-ink); }
.as-line-link { display: inline-flex; align-items: center; gap: 14px; margin-top: 18px; font-size: .88em; font-weight: 500; }
.as-line-link::after { content: ""; width: 60px; height: 1px; background: currentColor; transition: width var(--as-slow) var(--as-ease); }
.as-line-link:hover::after { width: 100px; }
.as-line-link.light { color: #fff; }
.as-photo { position: relative; display: block; overflow: hidden; background: var(--as-soft); }
.as-photo img { display: block; width: 100%; height: 100%; object-fit: cover; transition: transform 1.6s var(--as-ease); }
.as-photo:hover img, a:hover > .as-photo img { transform: scale(1.04); }
.as-add { display: grid; place-items: center; min-height: 120px; border: 1px dashed #bbb; color: var(--as-muted); cursor: pointer; }
.as-socials a { color: inherit; }

/* Header: white on plain pages, see-through over a big photo */
.as-head { position: relative; z-index: 30; background: #fff; border-bottom: 1px solid var(--as-line); }
.as-head.on-photo { position: absolute; inset-inline: 0; top: 0; background: transparent; border: 0; color: #fff; }
.as-head-row { display: flex; align-items: center; gap: clamp(16px, 3cqi, 46px); min-height: 84px; padding-inline: clamp(18px, 3.4cqi, 60px); }
.as-logo img { display: block; height: 34px; width: auto; }
.as-head.on-photo .as-logo img { filter: brightness(0) invert(1); }
.as-logo b { padding: 6px 14px; border: 1px solid currentColor; font-weight: 500; }
.as-logo .as-linea b { padding: 0; border: 0; }
.as-nav { display: flex; align-items: center; gap: clamp(16px, 2.4cqi, 36px); margin-inline-start: auto; font-size: .92em; font-weight: 400; }
.as-nav-item > a { padding: 30px 0; color: inherit; }
.as-nav-item > a::after { height: 1px; background: currentColor; }
.as-caret { width: 12px; height: 12px; }
.as-sub { min-width: 200px; padding: 12px 0; background: #fff; color: var(--as-ink); box-shadow: 0 16px 40px -20px rgb(0 0 0 / .3); }
.as-sub a { padding: 8px 22px; font-weight: 300; transition: padding var(--as-slow) var(--as-ease); }
.as-sub a:hover { padding-inline-start: 28px; }
.as-actions { display: flex; align-items: center; gap: 18px; }
.as-client { display: inline-flex; align-items: center; gap: 6px; font-size: .9em; cursor: pointer; }
.as-client .as-ico, .as-client svg { width: 17px; height: 17px; }
.as-head.on-photo .as-consult { background: transparent; border-color: rgb(255 255 255 / .8); }
.as-head.on-photo .as-consult:hover { background: #fff; color: var(--as-ink) !important; }

/* Phone menu */
.as-menu { display: none; }
.as-burger { display: grid; place-items: center; width: 40px; height: 40px; cursor: pointer; list-style: none; }
.as-burger::-webkit-details-marker { display: none; }
.as-burger .as-ico { width: 24px; height: 24px; }
.as-menu[open] > summary { position: fixed; inset: 0; z-index: 100; display: block; width: auto; height: auto; background: rgb(0 0 0 / .4); }
.as-menu[open] > summary .as-ico { display: none; }
.as-drawer { position: fixed; top: 0; inset-inline-start: 0; z-index: 101; display: grid; align-content: start; gap: 14px; width: min(340px, 86%); height: 100dvh; padding: 0 22px 40px; overflow-y: auto; background: #fff; color: var(--as-ink); animation: as-slide .5s var(--as-ease); }
@keyframes as-slide { from { transform: translateX(100%); } }
.as-menu:not([open]) .as-drawer { display: none; }
.as-drawer-head { position: sticky; top: 0; display: flex; align-items: center; justify-content: space-between; margin: 0 -22px; padding: 16px 22px; background: #fff; border-bottom: 1px solid var(--as-line); }
.as-drawer-head .as-logo img { filter: none !important; height: 28px; }
.as-x { display: grid; place-items: center; width: 40px; height: 40px; border-radius: 50%; background: #EEE; }
.as-x .as-ico, .as-x svg { width: 16px; height: 16px; }
.as-menu[open] .as-drawer { pointer-events: none; }
.as-menu[open] .as-drawer > :not(.as-drawer-head) { pointer-events: auto; }
.as-drawer-nav { display: grid; }
.as-fold { border-bottom: 1px solid var(--as-line); }
.as-fold > summary { display: flex; align-items: center; justify-content: space-between; padding: 14px 0; cursor: pointer; list-style: none; }
.as-fold > summary::-webkit-details-marker { display: none; }
.as-fold[open] > summary .as-caret { transform: rotate(180deg); }
.as-caret { transition: transform .4s var(--as-ease); }
.as-fold > div { display: grid; padding: 0 12px 10px; }
.as-fold > div a { padding: 7px 0; color: #666; }
.as .as-fold-link { padding: 14px 0; border-bottom: 1px solid var(--as-line); }
.as-fold-link[aria-current] { font-weight: 500; }
.as-drawer-info { display: grid; gap: 6px; color: #666; font-size: .9em; }
.as-drawer .as-socials { justify-content: center; }

/* Home slides: radio buttons, the photos cross-fade slowly; the years pick them */
.as-slides { position: relative; height: min(100vh, 62cqi + 240px); min-height: 520px; overflow: hidden; background: #111; color: #fff; }
.as-slide-in { position: absolute; opacity: 0; pointer-events: none; }
.as-slide { position: absolute; inset: 0; opacity: 0; visibility: hidden; transition: opacity 1.4s var(--as-ease), visibility 1.4s; }
.as-slide-pic { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; transform: scale(1.06); transition: transform 6s var(--as-ease); }
.as-slide::after { content: ""; position: absolute; inset: 0; background: linear-gradient(to left, rgb(0 0 0 / .45), rgb(0 0 0 / .08) 55%, rgb(0 0 0 / .4)), linear-gradient(to bottom, rgb(0 0 0 / .35), transparent 30%); }
.as-slide-text { position: absolute; z-index: 1; inset-inline-start: clamp(22px, 8cqi, 160px); top: 38%; display: grid; justify-items: start; gap: 8px; max-width: 30em; opacity: 0; transform: translateY(20px); transition: opacity 1s .5s var(--as-ease), transform 1s .5s var(--as-ease); }
.as-slide-text small { opacity: .9; }
.as-slide-text h2 { font-size: clamp(1.8em, 3.4cqi, 3em); line-height: 1.35; }
.as-slide-text p { line-height: 2; opacity: .92; }
.as-slide-in.s0:checked ~ .as-slide.s0, .as-slide-in.s1:checked ~ .as-slide.s1, .as-slide-in.s2:checked ~ .as-slide.s2, .as-slide-in.s3:checked ~ .as-slide.s3, .as-slide-in.s4:checked ~ .as-slide.s4, .as-slide-in.s5:checked ~ .as-slide.s5, .as-slide-in.s6:checked ~ .as-slide.s6 { opacity: 1; visibility: visible; }
.as-slide-in:checked ~ .as-slide .as-slide-pic { transform: none; }
.as-slide-in.s0:checked ~ .as-slide.s0 .as-slide-text, .as-slide-in.s1:checked ~ .as-slide.s1 .as-slide-text, .as-slide-in.s2:checked ~ .as-slide.s2 .as-slide-text, .as-slide-in.s3:checked ~ .as-slide.s3 .as-slide-text, .as-slide-in.s4:checked ~ .as-slide.s4 .as-slide-text, .as-slide-in.s5:checked ~ .as-slide.s5 .as-slide-text, .as-slide-in.s6:checked ~ .as-slide.s6 .as-slide-text { opacity: 1; transform: none; }
.as-years { position: absolute; z-index: 2; inset-inline-end: clamp(18px, 6cqi, 120px); top: 26%; display: grid; gap: 22px; padding-inline-start: 24px; border-inline-start: 1px solid rgb(255 255 255 / .3); }
.as-years label { position: relative; color: rgb(255 255 255 / .6); text-shadow: 0 1px 6px rgb(0 0 0 / .5); cursor: pointer; transition: color .6s var(--as-ease); }
.as-years label:hover { color: #fff; }
.as-years label::before { content: ""; position: absolute; inset-inline-start: -28px; top: 50%; width: 7px; height: 7px; margin-top: -3.5px; border-radius: 50%; background: #fff; opacity: 0; transition: opacity .6s; }
.as-slide-in.s0:checked ~ .as-years .s0, .as-slide-in.s1:checked ~ .as-years .s1, .as-slide-in.s2:checked ~ .as-years .s2, .as-slide-in.s3:checked ~ .as-years .s3, .as-slide-in.s4:checked ~ .as-years .s4, .as-slide-in.s5:checked ~ .as-years .s5, .as-slide-in.s6:checked ~ .as-years .s6 { color: #fff; }
.as-slide-in.s0:checked ~ .as-years .s0::before, .as-slide-in.s1:checked ~ .as-years .s1::before, .as-slide-in.s2:checked ~ .as-years .s2::before, .as-slide-in.s3:checked ~ .as-years .s3::before, .as-slide-in.s4:checked ~ .as-years .s4::before, .as-slide-in.s5:checked ~ .as-years .s5::before, .as-slide-in.s6:checked ~ .as-years .s6::before { opacity: 1; }
.as-slide-in:focus-visible ~ .as-years { outline: 1px solid #fff; outline-offset: 8px; }
.as-down { position: absolute; z-index: 2; inset-inline-end: clamp(18px, 6cqi, 120px); bottom: 34px; color: #fff; animation: as-bob 2.6s var(--as-ease) infinite; }
.as-down svg { width: 26px; height: 26px; }
@keyframes as-bob { 50% { transform: translateY(8px); } }

/* Intro: text with a rule, a tall photo and a lower one at the edge */
.as-intro { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, .6fr) minmax(0, .5fr); gap: clamp(24px, 4cqi, 60px); align-items: start; }
.as-intro-text { align-self: center; }
.as-intro-text .as-text { margin-top: 26px; }
.as-intro-a { aspect-ratio: 3 / 4.15; }
.as-intro-b { aspect-ratio: 1 / 1; margin-top: 45%; margin-inline-end: calc(-1 * clamp(18px, 4cqi, 48px)); }

/* Services band: hovering a column fades in its photo and lifts its text (slowly) */
.as-pano { position: relative; display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); min-height: clamp(420px, 42cqi, 660px); overflow: hidden; background: #222; color: #fff; }
.as-pano-col { position: static; display: flex; align-items: flex-end; border-inline-start: 1px solid rgb(255 255 255 / .2); }
.as-pano-col:first-child { border: 0; }
.as-pano-pic { position: absolute; inset: 0; z-index: 0; width: 100%; height: 100%; object-fit: cover; pointer-events: none; opacity: 0; transform: scale(1.05); transition: opacity 1.2s var(--as-ease), transform 2.4s var(--as-ease); }
.as-pano::after { content: ""; position: absolute; inset: 0; z-index: 0; background: linear-gradient(to top, rgb(0 0 0 / .55), rgb(0 0 0 / .05) 60%); pointer-events: none; }
.as-pano-col.first .as-pano-pic { opacity: 1; transform: none; }
.as-pano:hover .as-pano-col.first:not(:hover) .as-pano-pic { opacity: 0; }
.as-pano-col:hover .as-pano-pic { opacity: 1; transform: none; }
.as-pano-text { position: relative; z-index: 1; display: grid; gap: 10px; width: 100%; padding: clamp(20px, 2.4cqi, 36px); }
.as-pano-text h3 { font-size: 1.3em; }
.as-pano-more { display: grid; grid-template-rows: 0fr; opacity: 0; transition: grid-template-rows .9s var(--as-ease), opacity .9s var(--as-ease); }
.as-pano-more > div { display: grid; justify-items: start; gap: 14px; overflow: hidden; }
.as-pano-more p { font-size: .9em; line-height: 2; opacity: .9; }
.as-pano-col:hover .as-pano-more, .as-pano-col:focus-within .as-pano-more { grid-template-rows: 1fr; opacity: 1; }

/* Posts */
.as-posts { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: clamp(20px, 3cqi, 40px); margin-top: 30px; }
.as-posts.two { grid-template-columns: 1fr 1fr; }
.as-post { display: grid; gap: 8px; align-content: start; text-align: center; }
.as-post-pic { aspect-ratio: 3 / 2; }
.as-post h3 { font-size: 1em; line-height: 1.8; }
.as-post h3 a { transition: opacity .6s; }
.as-post h3 a:hover { opacity: .6; }
.as-post small { color: var(--as-muted); }
.as-masonry { columns: 3; column-gap: clamp(20px, 3cqi, 36px); }
.as-masonry .as-post { breas-inside: avoid; margin-bottom: clamp(28px, 3.4cqi, 44px); text-align: start; }
.as-masonry .as-post:nth-child(3n + 1) .as-post-pic { aspect-ratio: 4 / 5; }
.as-masonry .as-post:nth-child(3n + 2) .as-post-pic { aspect-ratio: 1; }
.as-blog-page { padding-top: clamp(30px, 4cqi, 60px); }

/* Contact strip */
.as-strip { text-align: start; }
.as-strip-cols { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 30px; margin-top: 40px; text-align: center; }
.as-strip-cols > div { display: grid; justify-items: center; gap: 12px; color: #444; }
.as-big-ico { width: 34px; height: 34px; stroke-width: 1.1; }

/* Footer: light grey, five columns */
.as-foot { border: 0; background: var(--as-soft); color: #555; font-size: .9em; }
.as-foot-cols { display: grid; grid-template-columns: .7fr 1fr 1fr .8fr 1.1fr; gap: 30px; padding-block: clamp(50px, 6cqi, 80px) 40px; }
.as-foot h3 { margin-bottom: 14px; color: var(--as-ink); font-size: 1em; font-weight: 500; }
.as-foot-cols > div { display: grid; align-content: start; gap: 6px; }
.as-foot a { transition: color .5s; }
.as-foot a:hover { color: var(--as-ink); }
.as-hours { display: grid; gap: 4px; }
.as-foot-socials { flex-direction: column; align-items: flex-start; gap: 8px; }
.as-quote { line-height: 2; font-style: normal; color: #333; }
.as-foot-bottom { position: relative; display: flex; justify-content: center; padding-block: 18px; border-top: 1px solid #E2E2E2; }
.as-top { position: absolute; inset-inline-end: 0; top: 50%; translate: 0 -50%; display: grid; place-items: center; width: 38px; height: 38px; background: #E6E6E6; }
.as-top svg { width: 16px; height: 16px; }

/* Inner pages */
.as-hero { position: relative; display: grid; align-items: center; min-height: clamp(460px, 50cqi, 760px); overflow: hidden; background: #222; color: #fff; }
.as-hero-pic, .as-hero-pic img { position: absolute; inset: 0; width: 100%; height: 100%; }
.as-hero-pic img { object-fit: cover; animation: as-zoom 2.4s var(--as-ease) both; }
@keyframes as-zoom { from { transform: scale(1.08); } }
.as-hero::after { content: ""; position: absolute; inset: 0; background: rgb(0 0 0 / .28); }
.as-hero-in { position: relative; z-index: 1; display: grid; gap: 12px; padding-top: 90px; }
.as-hero h1 { max-width: 18em; font-size: clamp(1.8em, 3.4cqi, 3em); line-height: 1.5; animation: as-in 1.2s .2s var(--as-ease) both; }
.as-hero-in > p { max-width: 34em; line-height: 2; opacity: .92; animation: as-in 1.2s .4s var(--as-ease) both; }
@keyframes as-in { from { opacity: 0; transform: translateY(18px); } }
.as-pagetop { padding-block: clamp(36px, 5cqi, 70px) 0; }
.as-trail { display: flex; flex-wrap: wrap; gap: 8px; color: var(--as-muted); font-size: .85em; }
.as-trail span { display: inline-flex; gap: 8px; }
.as-pagetop .as-h1 { margin-top: 10px; }
.as-split { display: grid; grid-template-columns: minmax(0, .9fr) minmax(0, 1.1fr); gap: clamp(26px, 6cqi, 100px); }
.as-wide { margin: 0 auto; }
.as-wide .as-photo { aspect-ratio: 16 / 9.5; }
.as-wide figcaption { margin-top: 10px; color: var(--as-muted); font-size: .82em; text-align: center; }
.as-pair { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(20px, 4cqi, 60px); }
.as-pair .as-photo { aspect-ratio: 3 / 4.4; }
.as-pair .as-photo:last-child { margin-top: 12%; }
.as-team { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: clamp(20px, 3cqi, 40px); margin-top: 30px; }
.as-member { display: grid; gap: 10px; margin: 0; }
.as-member .as-photo { aspect-ratio: 4 / 5; }
.as-member .as-photo img { filter: grayscale(1); transition: filter 1.2s var(--as-ease), transform 1.6s var(--as-ease); }
.as-member:hover .as-photo img { filter: none; }
.as-member figcaption { display: grid; }
.as-member small { color: var(--as-muted); }
.as-time-in, .as-year-in { position: absolute; opacity: 0; pointer-events: none; }
.as-time-line { position: relative; display: flex; justify-content: space-between; gap: 10px; margin: 36px 0 30px; padding-top: 22px; border-top: 1px solid var(--as-line); }
.as-time-line label { position: relative; color: var(--as-muted); font-size: .9em; cursor: pointer; transition: color .6s; }
.as-time-line label i { position: absolute; top: -27px; inset-inline-start: 50%; width: 9px; height: 9px; margin-inline-start: -4.5px; border-radius: 50%; background: #CCC; transition: background .6s, transform .6s var(--as-ease); }
.as-time-item { display: none; max-width: 40em; }
.as-time-item h3 { margin-bottom: 8px; font-size: 1.15em; }
.as-time-item p { color: #555; line-height: 2; }
.as-year-in.y0:checked ~ .as-time-item.y0, .as-year-in.y1:checked ~ .as-time-item.y1, .as-year-in.y2:checked ~ .as-time-item.y2, .as-year-in.y3:checked ~ .as-time-item.y3, .as-year-in.y4:checked ~ .as-time-item.y4, .as-year-in.y5:checked ~ .as-time-item.y5 { display: block; animation: as-in .8s var(--as-ease); }
.as-year-in.y0:checked ~ .as-time-line .y0, .as-year-in.y1:checked ~ .as-time-line .y1, .as-year-in.y2:checked ~ .as-time-line .y2, .as-year-in.y3:checked ~ .as-time-line .y3, .as-year-in.y4:checked ~ .as-time-line .y4, .as-year-in.y5:checked ~ .as-time-line .y5 { color: var(--as-ink); }
.as-year-in.y0:checked ~ .as-time-line .y0 i, .as-year-in.y1:checked ~ .as-time-line .y1 i, .as-year-in.y2:checked ~ .as-time-line .y2 i, .as-year-in.y3:checked ~ .as-time-line .y3 i, .as-year-in.y4:checked ~ .as-time-line .y4 i, .as-year-in.y5:checked ~ .as-time-line .y5 i { background: var(--as-ink); transform: scale(1.4); }
.as-steps { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: clamp(20px, 4cqi, 50px); margin: 36px 0 0; padding: 0; list-style: none; }
.as-steps li { display: grid; gap: 8px; align-content: start; }
.as-num { display: flex; align-items: center; gap: 14px; font-size: 2em; font-weight: 300; }
.as-num::after { content: ""; width: 50px; height: 1px; background: #999; }
.as-steps h3 { font-size: 1.1em; }
.as-steps p { color: #555; line-height: 2; font-size: .92em; }

/* Projects */
.as-projects-top { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, .8fr); gap: clamp(24px, 5cqi, 80px); align-items: center; padding-block: clamp(40px, 5cqi, 80px) 10px; }
.as-projects-top .as-text { margin-top: 16px; }
.as-projects-pic { aspect-ratio: 4 / 3; }
.as-kinds { display: flex; flex-wrap: wrap; gap: 6px 22px; margin-top: 30px; font-size: .92em; }
.as-kinds a { padding-bottom: 4px; border-bottom: 1px solid transparent; color: var(--as-muted); transition: color .6s, border-color .6s; }
.as-kinds a:hover, .as-kinds a[aria-current] { color: var(--as-ink); border-color: var(--as-ink); }
.as-grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(30px, 5cqi, 80px) clamp(22px, 4cqi, 60px); }
.as-card-cap { display: grid; gap: 2px; transition: transform .9s var(--as-ease); }
.as-card:hover .as-card-cap { transform: translateX(-8px); }
.as-card-cap b { font-weight: 400; font-size: 1.1em; }
.as-card-cap small { color: var(--as-muted); }
.as-project-hero { align-items: end; }
.as-fact-box { justify-self: end; display: grid; gap: 10px; width: min(460px, 100%); margin-bottom: clamp(30px, 6cqi, 90px); padding: clamp(22px, 3cqi, 36px); background: rgb(0 0 0 / .78); animation: as-in 1.2s .3s var(--as-ease) both; }
.as-fact-box h1 { font-size: 1.6em; }
.as-fact-box p { font-size: .9em; line-height: 2; opacity: .85; }
.as-fact-box dl { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 20px; margin: 10px 0 0; }
.as-fact-box dt { opacity: .6; font-size: .78em; }
.as-fact-box dd { margin: 0; font-size: .9em; }
.as-lead { max-width: 46em; color: #444; font-size: 1.15em; line-height: 2.1; }
.as-zig { display: grid; gap: clamp(40px, 7cqi, 110px); }
.as-zig-row { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, .9fr); gap: clamp(26px, 6cqi, 100px); align-items: center; }
.as-zig-row.flip > :first-child { order: 2; }
.as-zig-pic { display: block; aspect-ratio: 4 / 5; }
.as-zig-text { display: grid; gap: 10px; }
.as-zig-text h3 { font-size: 1.2em; }
.as-zig-text p { color: #555; line-height: 2; }
.as-next { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 20px; }

/* Post */
.as-post-hero .as-hero-in { justify-items: center; text-align: center; }
.as-article { display: grid; grid-template-columns: minmax(0, 1fr) 260px; gap: clamp(30px, 6cqi, 90px); align-items: start; }
.as-sign { margin-top: 20px; font-style: italic; color: var(--as-muted); }
.as-related { margin-top: 50px; padding-top: 40px; border-top: 1px solid var(--as-line); }
.as-aside { display: grid; gap: 8px; position: sticky; top: 24px; }
.as-aside h3 { margin: 14px 0 6px; font-size: .95em; font-weight: 500; }
.as-aside a { color: #555; font-size: .9em; line-height: 1.9; transition: color .5s; }
.as-aside a:hover { color: var(--as-ink); }
.as-tags { display: flex; flex-wrap: wrap; gap: 6px; }
.as-tags span { padding: 4px 10px; border: 1px solid var(--as-line); font-size: .8em; }

/* Contact */
.as-contact { display: grid; grid-template-columns: 280px minmax(0, 1fr); gap: clamp(30px, 6cqi, 90px); align-items: start; }
.as-contact aside { display: grid; gap: 16px; }
.as-mini { display: grid; gap: 8px; }
.as-mini .as-photo { aspect-ratio: 4 / 3; }
.as-mini b { font-weight: 400; font-size: .92em; }
.as-contact-info { display: grid; gap: 4px; margin: 18px 0 26px; color: #555; }
.as-form { display: grid; gap: 18px; padding: clamp(22px, 3.4cqi, 44px); border: 1px solid var(--as-ink); }
.as-form label { display: grid; gap: 6px; font-size: .88em; }
.as-form input, .as-form textarea { width: 100%; padding: 10px 0; border: 0; border-bottom: 1px solid #CCC; background: transparent; font: inherit; color: inherit; transition: border-color .6s; }
.as-form input:focus, .as-form textarea:focus { outline: none; border-color: var(--as-ink); }
.as-form .as-btn { justify-self: start; }
.as-consult-page .as-muted { margin-bottom: 26px; }
.as .bk-cal-head { background: var(--as-ink); }
.as .bk-cal, .as .bk-side { border-radius: 0; }
.as .bk-btn, .as .bk-day.picked, .as .bk-times input:checked + span { background: var(--as-ink); border-color: var(--as-ink); color: #fff; }
.as .bk-day.open::after { background: var(--as-ink); }
.as-mine { margin-top: 20px; text-align: center; }
.as-mine a { border-bottom: 1px solid currentColor; }

@container (max-width: 1100px) {
  .as-nav { gap: 16px; font-size: .88em; }
  .as-client span { display: none; }
  .as-intro { grid-template-columns: minmax(0, 1fr) minmax(0, .8fr); }
  .as-intro-b { display: none; }
  .as-foot-cols { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
@container (max-width: 900px) {
  .as-nav, .as-consult { display: none; }
  .as-menu { display: block; }
  .as-head-row { min-height: 66px; gap: 14px; }
  .as-actions { margin-inline-start: auto; }
  .as-client span { display: inline; }
  .as-slides { height: 82vh; min-height: 480px; }
  .as-slide-text { inset-inline: 22px; top: auto; bottom: 120px; }
  .as-years { top: auto; bottom: 40px; inset-inline: 22px; display: flex; gap: 18px; padding: 14px 0 0; border: 0; border-top: 1px solid rgb(255 255 255 / .3); overflow-x: auto; scrollbar-width: none; }
  .as-years::-webkit-scrollbar { display: none; }
  .as-years label { flex: none; }
  .as-years label::before { inset-inline-start: 50%; top: -18px; margin: 0 -3.5px 0 0; }
  .as-down { display: none; }
  .as-intro { grid-template-columns: 1fr; }
  .as-intro-a { aspect-ratio: 4 / 3; }
  .as-pano { grid-template-columns: 1fr; min-height: 0; }
  .as-pano::after { display: none; }
  .as-pano-col { position: relative; min-height: 280px; border: 0; border-top: 1px solid rgb(255 255 255 / .2); }
  .as-pano-pic { opacity: 1 !important; transform: none !important; }
  .as-pano-col::after { content: ""; position: absolute; inset: 0; background: linear-gradient(to top, rgb(0 0 0 / .65), rgb(0 0 0 / .05)); }
  .as-pano-more { grid-template-rows: 1fr; opacity: 1; }
  .as-posts { grid-template-columns: 1fr 1fr; }
  .as-masonry { columns: 2; }
  .as-strip-cols { grid-template-columns: 1fr; gap: 26px; }
  .as-split, .as-projects-top, .as-article, .as-contact { grid-template-columns: 1fr; }
  .as-aside { position: static; }
  .as-contact aside { order: 2; grid-template-columns: 1fr 1fr; }
  .as-contact aside > :is(small, h2) { grid-column: 1 / -1; }
  .as-team { grid-template-columns: 1fr 1fr; }
  .as-zig-row, .as-zig-row.flip { grid-template-columns: 1fr; }
  .as-zig-row.flip > :first-child { order: 0; }
  .as-zig-pic { aspect-ratio: 4 / 3; }
  .as-fact-box { justify-self: stretch; }
  .as-foot-cols { grid-template-columns: 1fr 1fr; }
}
@container (max-width: 600px) {
  .as-client span { display: none; }
  .as-posts, .as-posts.two { grid-template-columns: 1fr; }
  .as-masonry { columns: 1; }
  .as-masonry .as-post .as-post-pic { aspect-ratio: 3 / 2 !important; }
  .as-grid2, .as-pair { grid-template-columns: 1fr; }
  .as-card:nth-child(even), .as-pair .as-photo:last-child { margin-top: 0; }
  .as-card .as-photo { aspect-ratio: 4 / 3 !important; }
  .as-team { grid-template-columns: 1fr; max-width: 360px; margin-inline: auto; }
  .as-time-line { overflow-x: auto; scrollbar-width: none; gap: 26px; justify-content: flex-start; }
  .as-time-line::-webkit-scrollbar { display: none; }
  .as-time-line label { flex: none; }
  .as-fact-box dl { grid-template-columns: 1fr 1fr; }
  .as-foot-cols { grid-template-columns: 1fr; text-align: center; }
  .as-foot-cols > div { justify-items: center; }
  .as-foot-socials { flex-direction: row; justify-content: center; }
  .as-top { position: static; translate: none; margin-inline-start: 12px; }
}
@media (prefers-reduced-motion: reduce) {
  .as *, .as *::before, .as *::after { transition-duration: .01s !important; animation: none !important; }
}

/* ───── Ashiyaneh: real estate parts (cards, search, bands) ───── */
.as { background: #fbf8f2; font-weight: 400; }
.as .as-btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 13px 26px; border: 0; border-radius: 10px; background: var(--as-green); color: #fff; font-weight: 600; cursor: pointer; transition: background .3s, transform .3s; }
.as .as-btn:hover { background: var(--as-clay); transform: translateY(-1px); }
.as .as-btn.ghost { background: transparent; color: var(--as-green); box-shadow: inset 0 0 0 1.5px var(--as-green); }
.as .as-btn.ghost:hover { background: var(--as-green); color: #fff; }
.as .as-btn.light { background: var(--as-clay); }
.as .as-btn.light:hover { background: #fff; color: var(--as-green); }
.as .as-btn .as-ico { width: 18px; height: 18px; }
.as-kicker.light { color: #f1c9a8; letter-spacing: .04em; }
.as .as-head-c { text-align: center; margin-bottom: clamp(26px, 4cqi, 44px); }
.as .as-head-c h2 { font-size: clamp(1.6em, 2.6cqi, 2.3em); color: var(--as-ink); font-weight: 600; }
.as .as-head-c h2::after { content: ""; display: block; width: 46px; height: 3px; margin: 12px auto 0; border-radius: 3px; background: var(--as-clay); }
.as .as-head-c p { color: var(--as-muted); margin-top: 8px; }

/* hero: one big photo, the title and the search box over a soft dark fade */
.as .as-hero { position: relative; min-height: min(86vh, 760px); display: grid; align-items: center; overflow: hidden; color: #fff; }
.as .as-hero-pic { position: absolute; inset: 0; }
.as .as-hero-pic img { width: 100%; height: 100%; object-fit: cover; }
.as .as-hero::after { content: ""; position: absolute; inset: 0; background: linear-gradient(180deg, rgb(13 33 28 / .35), rgb(13 33 28 / .62)); }
.as .as-hero-in { position: relative; z-index: 1; display: grid; justify-items: center; text-align: center; gap: 14px; padding-block: 90px 70px; }
.as .as-hero-in h1 { font-size: clamp(2em, 4.6cqi, 3.6em); font-weight: 700; line-height: 1.35; max-width: 16em; text-shadow: 0 2px 18px rgb(0 0 0 / .3); }
.as .as-hero-in > p { max-width: 34em; opacity: .92; font-size: 1.08em; }

.as .as-search { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)) auto; gap: 10px; align-items: end; width: min(100%, 980px); margin-top: 14px; padding: 16px; border-radius: 16px; background: rgb(255 255 255 / .96); color: var(--as-ink); box-shadow: 0 24px 60px -24px rgb(0 0 0 / .45); text-align: start; }
.as .as-search.wide { width: 100%; margin: 0 0 22px; box-shadow: 0 10px 30px -18px rgb(24 48 42 / .35); border: 1px solid var(--as-line); }
.as .as-search label { display: grid; gap: 4px; font-size: .82em; color: var(--as-muted); font-weight: 600; }
.as .as-search select { width: 100%; padding: 11px 12px; border: 1px solid var(--as-line); border-radius: 10px; background: #fff; color: var(--as-ink); font: inherit; font-size: 1.12em; }
.as .as-search .as-btn { height: 46px; }

/* services: three cards with a photo each */
.as .as-perks { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 22px; }
.as .as-perk { padding: 14px 14px 22px; border-radius: 16px; background: #fff; box-shadow: 0 10px 30px -20px rgb(24 48 42 / .35); text-align: center; }
.as .as-perk .as-photo { display: block; aspect-ratio: 4/3; overflow: hidden; border-radius: 12px; margin-bottom: 14px; }
.as .as-perk .as-photo img { width: 100%; height: 100%; object-fit: cover; }
.as .as-perk h3 { font-size: 1.2em; color: var(--as-green); margin-bottom: 6px; }
.as .as-perk p { color: var(--as-muted); font-size: .95em; }

/* listing cards */
.as .as-cards { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px; }
.as .as-card { overflow: hidden; border-radius: 16px; background: #fff; box-shadow: 0 12px 34px -22px rgb(24 48 42 / .4); transition: transform .35s, box-shadow .35s; }
.as .as-card:hover { transform: translateY(-4px); box-shadow: 0 22px 44px -24px rgb(24 48 42 / .5); }
.as .as-card-pic { position: relative; display: block; aspect-ratio: 4/3; overflow: hidden; }
.as .as-card-pic img { width: 100%; height: 100%; object-fit: cover; transition: transform .8s; }
.as .as-card:hover .as-card-pic img { transform: scale(1.05); }
.as .as-card-pic::after { content: ""; position: absolute; inset: 55% 0 0; background: linear-gradient(transparent, rgb(13 33 28 / .7)); }
.as .as-tags { position: absolute; top: 12px; inset-inline-start: 12px; z-index: 1; display: flex; gap: 6px; }
.as .as-tags.inline { position: static; margin-bottom: 8px; }
.as .as-tags em { padding: 3px 11px; border-radius: 999px; background: var(--as-green); color: #fff; font-style: normal; font-size: .78em; font-weight: 600; }
.as .as-tags em.hot { background: var(--as-clay); }
.as .as-tags em.soft { background: var(--as-soft); color: var(--as-green); }
.as .as-card-pic .as-price { position: absolute; bottom: 12px; inset-inline-start: 14px; z-index: 1; color: #fff; }
.as .as-price { font-size: 1.15em; font-weight: 700; color: var(--as-green); white-space: nowrap; }
.as .as-price small { font-weight: 500; font-size: .75em; opacity: .85; }
.as .as-card-body { padding: 16px 18px 18px; }
.as .as-type { color: var(--as-clay); font-weight: 600; font-size: .82em; }
.as .as-card-body h3 { margin: 2px 0 4px; font-size: 1.08em; line-height: 1.6; }
.as .as-card-body h3 a:hover { color: var(--as-clay); }
.as .as-where { display: flex; align-items: center; gap: 6px; color: var(--as-muted); font-size: .9em; }
.as .as-where .as-ico { width: 16px; height: 16px; flex: none; }
.as .as-facts { display: flex; flex-wrap: wrap; gap: 16px; margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--as-line); color: var(--as-muted); font-size: .88em; list-style: none; }
.as .as-facts li { display: flex; align-items: center; gap: 5px; }
.as .as-facts b { color: var(--as-ink); }
.as .as-facts .as-ico { width: 17px; height: 17px; color: var(--as-green); }
.as .as-more { text-align: center; margin-top: 30px; }
.as .as-count { margin-bottom: 14px; color: var(--as-muted); font-weight: 600; }

/* "why us" band with the request form */
.as .as-band { background: var(--as-green); color: #fff; padding-block: clamp(50px, 7cqi, 90px); }
.as .as-band-in { display: grid; grid-template-columns: 1fr minmax(0, 440px); gap: clamp(28px, 5cqi, 70px); align-items: center; }
.as .as-band .as-h2 { color: #fff; font-weight: 700; margin: 6px 0 22px; font-size: clamp(1.6em, 2.8cqi, 2.4em); }
.as .as-whys { display: grid; gap: 18px; list-style: none; }
.as .as-whys li { display: grid; grid-template-columns: 52px 1fr; gap: 14px; align-items: start; }
.as .as-whys b { display: grid; place-items: center; width: 52px; height: 52px; border-radius: 14px; background: rgb(255 255 255 / .1); color: #f1c9a8; font-size: 1.15em; }
.as .as-whys h3 { font-size: 1.08em; margin-bottom: 2px; }
.as .as-whys p { opacity: .8; font-size: .95em; }
.as .as-inquiry { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; padding: 26px; border-radius: 18px; background: #fff; color: var(--as-ink); box-shadow: 0 30px 60px -30px rgb(0 0 0 / .5); }
.as .as-inquiry > * { grid-column: 1 / -1; }
.as .as-inquiry .half { grid-column: auto; }
.as .as-inquiry h3 { font-size: 1.25em; color: var(--as-green); }
.as .as-form label { display: grid; gap: 6px; font-size: .9em; font-weight: 600; }
.as .as-form input, .as .as-form textarea { width: 100%; padding: 12px 14px; border: 1px solid var(--as-line); border-radius: 10px; background: #fff; font: inherit; color: var(--as-ink); }
.as .as-form input:focus, .as .as-form textarea:focus { outline: 2px solid rgb(31 77 64 / .25); border-color: var(--as-green); }

/* property types and cities: photo tiles with a label */
.as .as-kinds-grid { display: grid; grid-template-columns: 2fr 1fr 1fr; grid-auto-rows: 220px; gap: 16px; }
.as .as-kinds-grid .k0 { grid-row: span 2; }
.as .as-kind, .as .as-city { position: relative; display: block; overflow: hidden; border-radius: 16px; color: #fff; }
.as .as-kind img, .as .as-city img { width: 100%; height: 100%; object-fit: cover; transition: transform .8s; }
.as .as-kind:hover img, .as .as-city:hover img { transform: scale(1.06); }
.as .as-kind::after, .as .as-city::after { content: ""; position: absolute; inset: 0; background: linear-gradient(transparent 40%, rgb(13 33 28 / .75)); }
.as .as-kind span, .as .as-city span { position: absolute; z-index: 1; bottom: 16px; inset-inline-start: 18px; display: grid; }
.as .as-kind b, .as .as-city b { font-size: 1.2em; }
.as .as-kind small, .as .as-city small { opacity: .85; }
.as .as-cities { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
.as .as-city { aspect-ratio: 3/4; }
.as .as-soft { background: var(--as-soft); }

/* property page */
.as .as-prop-top { padding-top: 26px; }
.as .as-prop-head { display: flex; justify-content: space-between; align-items: flex-end; gap: 20px; margin: 14px 0 18px; }
.as .as-prop-head .as-price { font-size: 1.6em; }
.as .as-gallery { display: grid; gap: 10px; grid-template-columns: 2fr 1fr; grid-template-rows: 240px 240px; }
.as .as-gallery .as-photo { display: block; overflow: hidden; border-radius: 14px; }
.as .as-gallery .as-photo img { width: 100%; height: 100%; object-fit: cover; }
.as .as-gallery > :first-child { grid-row: span 2; }
.as .as-gallery.n1 { grid-template-columns: 1fr; grid-template-rows: 460px; }
.as .as-gallery.n2 { grid-template-rows: 480px; }
.as .as-gallery.n2 > :first-child { grid-row: auto; }
.as .as-gallery.n4 { grid-template-columns: 2fr 1fr 1fr; }
.as .as-gallery.n4 > :nth-child(4) { grid-column: 2 / -1; }
.as .as-prop { display: grid; grid-template-columns: minmax(0, 1fr) 340px; gap: clamp(24px, 4cqi, 50px); align-items: start; }
.as .as-prop-facts { display: flex; flex-wrap: wrap; align-items: center; gap: 18px; padding: 16px 20px; margin-bottom: 26px; border-radius: 14px; background: #fff; box-shadow: 0 10px 28px -22px rgb(24 48 42 / .4); }
.as .as-prop-facts .as-facts { margin: 0; padding: 0; border: 0; }
.as .as-prop-facts > span { display: flex; align-items: center; gap: 6px; color: var(--as-muted); }
.as .as-prop .as-h3 { margin: 26px 0 12px; color: var(--as-green); font-weight: 700; }
.as .as-specs { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 28px; }
.as .as-specs div { display: flex; justify-content: space-between; padding: 11px 0; border-bottom: 1px dashed var(--as-line); }
.as .as-specs dt { color: var(--as-muted); }
.as .as-specs dd { font-weight: 600; }
.as .as-amen { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; list-style: none; }
.as .as-amen li { display: flex; align-items: center; gap: 8px; }
.as .as-amen .as-ico { width: 18px; height: 18px; color: var(--as-clay); }
.as .as-map { width: 100%; height: 320px; border: 0; border-radius: 14px; }
.as .as-visit { position: sticky; top: 20px; display: grid; gap: 12px; padding: 24px; border-radius: 18px; background: #fff; box-shadow: 0 18px 40px -26px rgb(24 48 42 / .45); }
.as .as-visit .as-h3 { margin: 0; }

@container (max-width: 980px) {
  .as .as-search { grid-template-columns: 1fr 1fr; }
  .as .as-search .as-btn { grid-column: 1 / -1; }
  .as .as-cards, .as .as-perks { grid-template-columns: 1fr 1fr; }
  .as .as-band-in, .as .as-prop { grid-template-columns: 1fr; }
  .as .as-visit { position: static; }
  .as .as-cities { grid-template-columns: 1fr 1fr; }
}
@container (max-width: 640px) {
  .as .as-hero { min-height: 0; }
  .as .as-hero-in { padding-block: 70px 40px; }
  .as .as-search { grid-template-columns: 1fr; padding: 12px; }
  .as .as-cards, .as .as-perks { grid-template-columns: 1fr; }
  .as .as-kinds-grid { grid-template-columns: 1fr 1fr; grid-auto-rows: 160px; }
  .as .as-kinds-grid .k0 { grid-column: 1 / -1; grid-row: auto; }
  .as .as-inquiry { grid-template-columns: 1fr; padding: 20px; }
  .as .as-inquiry .half { grid-column: 1 / -1; }
  .as .as-prop-head { flex-direction: column; align-items: flex-start; }
  .as .as-gallery, .as .as-gallery.n4 { grid-template-columns: 1fr 1fr; grid-template-rows: 220px 110px; }
  .as .as-gallery > :first-child { grid-column: 1 / -1; grid-row: auto; }
  .as .as-gallery.n4 > :nth-child(4) { display: none; }
  .as .as-specs, .as .as-amen { grid-template-columns: 1fr; }
}
.as .as-crumbs { display: flex; flex-wrap: wrap; gap: 8px; color: var(--as-muted); font-size: .88em; }
.as .as-crumbs a:hover { color: var(--as-clay); }
`;
