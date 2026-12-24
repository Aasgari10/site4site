/** @jsxRuntime automatic @jsxImportSource react */
// Pinned per file: this package is compiled by different tools (Vite, tsx, tsup).
// "Pardeh": a films site for reviews and ratings, dark like a cinema hall, with warm gold scores and a
// coral accent. A wide hero with the featured film's still, its poster, scores and the review's quote;
// rows of posters (new reviews, top rated), genres as lit tiles, a critic's quote band, audience
// voices, the latest articles and a newsletter row.
// Pages: films (filters for genre, decade, score and sort), each film (backdrop, poster, critics' and
// audience scores, star bars of the audience's votes, cast and crew, trailer, where to watch, stills,
// comments with a star rating, similar films), the top rated list, the visitor's watchlist, search,
// blog, contact, account and the owner's own pages. Published pages run no scripts.

import type { CSSProperties, ReactNode } from "react";
import { emptyVisitor, type Product, type ResumeData, type Shop, type Visitor } from "@rb/schema";
import { WebPage, webCtx, type Ctx } from "./kit";
import { safeUrl } from "../format";
import { sampleImage, sampleResume } from "../sample";
import type { TemplateProps } from "../types";
import { FormMeta, Opt, PageLink, Socials, blockOn, ed, item, partsCss } from "./parts";
import { ZoomOpen } from "./zoom";
import { toDollars } from "../usd";
import { L, Lf, digits, templateLocale, useTemplateLang } from "../i18n";
import { PARDEH_EN } from "./pardeh.en";
import { pardehSampleEn } from "./pardeh.sample-en";
import { AccountPage, InfoPage, infoPages, shopkitCss } from "./shopkit";

/** Home page sections the user can switch off. */
export const PARDEH_BLOCKS = [
  { key: "hero", label: L("فیلم ویژه‌ی بالای صفحه") },
  { key: "new", label: L("تازه‌ترین نقدها") },
  { key: "top", label: L("برترین‌ها") },
  { key: "genres", label: L("ژانرها") },
  { key: "quote", label: L("نوار جمله‌ی منتقد") },
  { key: "voices", label: L("صدای تماشاگران") },
  { key: "stats", label: L("اعداد") },
  { key: "news", label: L("تازه‌ترین مقاله‌ها") },
  { key: "newsletter", label: L("خبرنامه") },
] as const;

/** Pages the owner can switch off; their menu items go with them. */
export const PARDEH_OPTIONAL_PAGES = [
  { path: "/top", label: L("صفحه‌ی برترین‌ها") },
  { path: "/blog", label: L("صفحه‌ی مقاله‌ها") },
] as const;

const films = (shop: Shop | undefined) => (shop?.products ?? []).filter((p) => !p.hidden && !p.trashed && p.name.trim());
const livePosts = (shop: Shop | undefined) => (shop?.posts ?? []).filter((p) => !p.hidden && p.title.trim());
const pageOn = (data: ResumeData, path: string) => !(data.site?.hiddenPages ?? []).includes(path);
const hasBlog = (data: ResumeData) => livePosts(data.site?.shop).length > 0 && pageOn(data, "/blog");
const genresOf = (shop: Shop) => shop.categories.filter((c) => films(shop).some((p) => p.categoryId === c.id));

export function pardehPages(data: ResumeData): string[] {
  const shop = data.site?.shop;
  const list = films(shop);
  const genres = (shop?.categories ?? []).filter((c) => list.some((p) => p.categoryId === c.id));
  const blog = hasBlog(data) ? ["/blog", ...livePosts(shop).map((p) => `/blog/${p.id}`)] : [];
  return ["/", "/movies", ...(pageOn(data, "/top") ? ["/top"] : []), ...blog, "/contact", ...genres.map((c) => `/genre/${c.id}`), ...list.map((p) => `/movie/${p.id}`), "/watchlist", "/search", "/account", ...infoPages(shop)];
}

type View = { ctx: Ctx; shop: Shop; link: (p: string) => string; editing: boolean; visitor: Visitor; page: string };

export function PardehSite(props: TemplateProps) {
  const ctx = webCtx(props);
  useTemplateLang(ctx.data.locale, PARDEH_EN);
  const shop: Shop = ctx.data.site?.shop ?? { categories: [], products: [] };
  const page = pardehPages(ctx.data).includes(props.page ?? "/") ? (props.page ?? "/") : "/";
  const view: View = { ctx, shop, link: props.link ?? ((p) => p), editing: Boolean(props.editing), visitor: props.visitor ?? emptyVisitor(), page };
  const [kind, id] = page.split("/").filter(Boolean);
  let body: ReactNode;
  if (page === "/") body = <Home {...view} />;
  else if (kind === "movies") body = <Listing {...view} />;
  else if (kind === "genre") body = <Listing {...view} genreId={id} />;
  else if (kind === "movie") body = <FilmPage {...view} id={id!} />;
  else if (kind === "top") body = <Top {...view} />;
  else if (kind === "blog") body = id ? <Post {...view} id={id} /> : <Blog {...view} />;
  else if (kind === "contact") body = <Contact {...view} />;
  else if (kind === "watchlist") body = <Watchlist {...view} />;
  else if (kind === "search") body = <Search {...view} />;
  else if (kind === "account")
    body = (
      <div className="pd-wrap pd-inner pd-light">
        <Heading title={L("حساب کاربری")} sub={L("با حساب خودتان نظر بدهید و فهرست تماشایتان را همه‌جا داشته باشید.")} />
        <AccountPage link={view.link} visitor={view.visitor} page={view.page} />
      </div>
    );
  else
    body = (
      <div className="pd-wrap pd-inner pd-light">
        <InfoPage data={ctx.data} page={page} link={view.link} editing={view.editing} visitor={view.visitor} />
      </div>
    );
  return (
    <WebPage ctx={ctx} className={`pd${page === "/" ? " pd-home" : ""}`} css={partsCss + shopkitCss + css}>
      <Header {...view} />
      <main className="pd-main" key={page}>
        {body}
      </main>
      <Footer {...view} />
    </WebPage>
  );
}

/* ───────────── Small pieces ───────────── */

const SVG: Record<string, string> = {
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z M16.2 16.2 20.5 20.5",
  user: "M12 3.8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M4.6 20.6a7.4 7.4 0 0 1 14.8 0",
  mark: "M7 3.5h10v17l-5-3.6-5 3.6z",
  marked: "M7 3.5h10v17l-5-3.6-5 3.6z M9.5 9.5l2 2 3.5-3.5",
  play: "M8 5.5v13l11-6.5z",
  star: "M12 3.3l2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6L3.4 9.6l6-.8z",
  clock: "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17z M12 7.5V12l3 2",
  globe: "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17z M3.5 12h17 M12 3.5c2.5 2.5 3.6 5.4 3.6 8.5s-1.1 6-3.6 8.5c-2.5-2.5-3.6-5.4-3.6-8.5s1.1-6 3.6-8.5z",
  left: "M14.5 6 8.5 12l6 6",
  right: "M9.5 6l6 6-6 6",
  ticket: "M3.5 8a2 2 0 0 0 0 4v4.5h17V12a2 2 0 0 1 0-4V3.5h-17z M14 3.5v13",
  film: "M4 4h16v16H4z M8 4v16 M16 4v16 M4 8h4 M4 12h4 M4 16h4 M16 8h4 M16 12h4 M16 16h4",
  quote: "M9.5 7C6.5 8 5 10.5 5 14v3h5v-5H7.5c0-2 .8-3.3 2.5-4z M18.5 7c-3 1-4.5 3.5-4.5 7v3h5v-5h-2.5c0-2 .8-3.3 2.5-4z",
};

function Svg({ name, className = "pd-ico" }: { name: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} data-ico={name} aria-hidden="true">
      <path d={SVG[name] ?? ""} />
    </svg>
  );
}

/** A critic's line in the page's quotation marks. */
const quoted = (t: string) => (templateLocale() === "fa" ? `«${t}»` : `“${t}”`);
const fa = (n: number) => new Intl.NumberFormat(templateLocale() === "fa" ? "fa-IR" : "en-US").format(n);
/** A year, without a thousands separator. */
const yr = (n: number) => new Intl.NumberFormat(templateLocale() === "fa" ? "fa-IR" : "en-US", { useGrouping: false }).format(n);
const one = (n: number) => new Intl.NumberFormat(templateLocale() === "fa" ? "fa-IR" : "en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(n);
const dateOf = (iso?: string) => (iso ? new Intl.DateTimeFormat(templateLocale() === "fa" ? "fa-IR" : "en-GB", { dateStyle: "medium" }).format(new Date(iso)) : "");
const poster = (p: Product) => safeUrl(p.images[0]);
const still = (p: Product) => safeUrl(p.film?.backdrop) ?? safeUrl(p.images[1]) ?? poster(p);
const filmPath = (p: Product) => `/movie/${p.id}`;
const genreName = (shop: Shop, p: Product) => shop.categories.find((c) => c.id === p.categoryId)?.name;
/** The audience's score out of 10 (their stars doubled), or none yet. */
const audience = (view: View, p: Product) => {
  const r = view.visitor.ratings?.[p.id];
  return r && r.count ? { score: r.avg * 2, count: r.count } : undefined;
};
const runtime = (m?: number) => (m ? (m >= 60 ? (m % 60 ? Lf("{0} ساعت و {1} دقیقه", fa(Math.floor(m / 60)), fa(m % 60)) : Lf("{0} ساعت", fa(Math.floor(m / 60)))) : Lf("{0} دقیقه", fa(m))) : "");
const edFilm = (p: Product, field: string, label: string, kind: "text" | "multiline" = "text") => ed(`${item("site.shop.products", p.id)}.${field}`, kind, label);

/** A score in a ring: gold for the critics, coral for the audience. */
function Score({ value, kind, small }: { value?: number; kind: "critic" | "audience"; small?: boolean }) {
  if (value === undefined) return null;
  const deg = Math.max(0, Math.min(10, value)) * 36;
  return (
    <span className={`pd-score ${kind}${small ? " sm" : ""}`} style={{ "--deg": `${deg}deg` } as CSSProperties} title={kind === "critic" ? L("امتیاز منتقد") : L("امتیاز تماشاگران")}>
      <b>{one(value)}</b>
    </span>
  );
}

/** The add/remove button of the watchlist: a small form that comes back to this page. */
function WatchButton({ view, p, wide }: { view: View; p: Product; wide?: boolean }) {
  const on = view.visitor.wishlist.includes(p.id);
  const label = on ? L("در فهرست تماشا") : L("افزودن به فهرست تماشا");
  return (
    <form method="post" action={view.link("/_cart")} className="pd-act">
      <input type="hidden" name="op" value="wish" />
      <input type="hidden" name="id" value={p.id} />
      <input type="hidden" name="back" value={view.page} />
      <button type="submit" className={`pd-watch${on ? " on" : ""}${wide ? " wide" : ""}`} aria-label={label} title={label} aria-pressed={on}>
        <Svg name={on ? "marked" : "mark"} />
        {wide && <span>{on ? L("در فهرست تماشای شما") : L("می‌خواهم ببینم")}</span>}
      </button>
    </form>
  );
}

/** A poster card: the picture with its score, the title, the year and genre. */
function Card({ view, p, rank }: { view: View; p: Product; rank?: number }) {
  const a = audience(view, p);
  return (
    <article className="pd-card" data-product={p.id}>
      <PageLink to={filmPath(p)} link={view.link} className="pd-poster" product={p.id} label={p.name}>
        {poster(p) ? <img src={poster(p)} alt="" loading="lazy" /> : <span className="pd-noposter">{p.name}</span>}
        {rank !== undefined && <i className="pd-rank">{fa(rank)}</i>}
        {p.badge && <em className="pd-badge">{p.badge}</em>}
        <span className="pd-card-scores">
          <Score value={p.film?.score} kind="critic" small />
          {a && <Score value={a.score} kind="audience" small />}
        </span>
      </PageLink>
      <div className="pd-card-text">
        <PageLink to={filmPath(p)} link={view.link} product={p.id}>
          <b>{p.name}</b>
        </PageLink>
        <small>{[p.film?.year ? yr(p.film.year) : "", genreName(view.shop, p)].filter(Boolean).join(" · ")}</small>
      </div>
      <WatchButton view={view} p={p} />
    </article>
  );
}

/** A section title with an optional "see all" link. */
function Head({ view, title, titlePath, to, sub }: { view: View; title?: string; titlePath?: string; to?: string; sub?: string }) {
  return (
    <div className="pd-head">
      <div>
        <h2 {...(titlePath ? ed(titlePath, "text", L("عنوان بخش")) : {})}>{title}</h2>
        {sub && <p>{sub}</p>}
      </div>
      {to && (
        <PageLink to={to} link={view.link} className="pd-more">
          {L("همه")} <Svg name="left" />
        </PageLink>
      )}
    </div>
  );
}

function Heading({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="pd-page-head">
      <h1>{title}</h1>
      {sub && <p>{sub}</p>}
    </div>
  );
}

/* ───────────── Header and footer ───────────── */

function Logo({ view }: { view: View }) {
  const b = view.ctx.data.basics;
  return (
    <PageLink to="/" link={view.link} className="pd-logo" label={b.fullName}>
      <Svg name={templateLocale() === "en" ? "ticket" : "film"} className="pd-logo-ico" />
      <span {...ed("basics.fullName", "text", L("نام سایت"))}>{b.fullName}</span>
    </PageLink>
  );
}

function Header(view: View) {
  const { link, page, ctx, visitor } = view;
  const data = ctx.data;
  const watch = visitor.wishlist.filter((id) => films(view.shop).some((p) => p.id === id)).length;
  const nav: [string, string][] = [
    ["/", L("خانه")],
    ["/movies", L("فیلم‌ها")],
    ...(pageOn(data, "/top") ? ([["/top", L("برترین‌ها")]] as [string, string][]) : []),
    ...(hasBlog(data) ? ([["/blog", L("مقاله‌ها")]] as [string, string][]) : []),
    ["/contact", L("تماس")],
  ];
  return (
    <header className="pd-top">
      <div className="pd-wrap pd-top-in">
        <Logo view={view} />
        <nav className="pd-nav" aria-label={L("منو")}>
          {nav.map(([to, label]) => (
            <PageLink key={to} to={to} link={link} current={to === "/" ? page === "/" : page.startsWith(to)}>
              {label}
            </PageLink>
          ))}
        </nav>
        <form method="get" action={link("/search")} className="pd-find" role="search">
          <input name="q" placeholder={L("نام فیلم، کارگردان یا بازیگر…")} aria-label={L("جستجو")} defaultValue={page === "/search" ? visitor.query.q : undefined} />
          <button type="submit" aria-label={L("جستجو")}>
            <Svg name="search" />
          </button>
        </form>
        <PageLink to="/watchlist" link={link} className="pd-top-icon" label={L("فهرست تماشا")}>
          <Svg name="mark" />
          {watch > 0 && <i>{fa(watch)}</i>}
        </PageLink>
        <PageLink to="/account" link={link} className="pd-top-icon" label={L("حساب کاربری")}>
          <Svg name="user" />
        </PageLink>
      </div>
      {/* On phones the menu is a row of tabs under the bar: it needs no script to open. */}
      <nav className="pd-tabs" aria-label={L("منوی گوشی")}>
        {nav.map(([to, label]) => (
          <PageLink key={to} to={to} link={link} current={to === "/" ? page === "/" : page.startsWith(to)}>
            {label}
          </PageLink>
        ))}
        <PageLink to="/search" link={link} current={page === "/search"}>
          {L("جستجو")}
        </PageLink>
      </nav>
    </header>
  );
}

function Footer(view: View) {
  const { ctx, link, editing, shop } = view;
  const data = ctx.data;
  const b = data.basics;
  const site = data.site;
  const pages = (shop.pages ?? []).filter((p) => !p.hidden);
  return (
    <footer className="pd-foot">
      {blockOn(data, "newsletter") && (
        <div className="pd-wrap pd-news">
          <div>
            <Opt value={shop.newsletterTitle} editing={editing} edit={ed("site.shop.newsletterTitle", "text", L("عنوان خبرنامه"))}>
              <h3 {...ed("site.shop.newsletterTitle", "text", L("عنوان خبرنامه"))}>{shop.newsletterTitle}</h3>
            </Opt>
            <Opt value={shop.newsletterText} editing={editing} edit={ed("site.shop.newsletterText", "multiline", L("متن خبرنامه"))}>
              <p {...ed("site.shop.newsletterText", "multiline", L("متن خبرنامه"))}>{shop.newsletterText}</p>
            </Opt>
          </div>
          <form method="post" action={link("/_form")} className="pd-news-form">
            <FormMeta kind="newsletter" back={view.page} />
            <input name="email" type="email" required dir="ltr" placeholder={L("ایمیل شما")} aria-label={L("ایمیل")} />
            <button type="submit" className="pd-btn">
              {L("عضویت")}
            </button>
          </form>
        </div>
      )}
      <div className="pd-wrap pd-foot-cols">
        <div className="pd-foot-about">
          <Logo view={view} />
          <Opt value={site?.aboutText} editing={editing} edit={ed("site.aboutText", "multiline", L("متن پایین صفحه"))}>
            <p {...ed("site.aboutText", "multiline", L("متن پایین صفحه"))}>{site?.aboutText}</p>
          </Opt>
          <Socials ctx={ctx} editing={editing} className="pd-socials" />
        </div>
        <div>
          <h4>{L("ژانرها")}</h4>
          {genresOf(shop)
            .slice(0, 6)
            .map((c) => (
              <PageLink key={c.id} to={`/genre/${c.id}`} link={link}>
                {c.name}
              </PageLink>
            ))}
        </div>
        <div>
          <h4>{L("سایت")}</h4>
          <PageLink to="/movies" link={link}>
            {L("همه‌ی فیلم‌ها")}
          </PageLink>
          {pageOn(data, "/top") && (
            <PageLink to="/top" link={link}>
              {L("برترین‌ها")}
            </PageLink>
          )}
          <PageLink to="/watchlist" link={link}>
            {L("فهرست تماشای من")}
          </PageLink>
          <PageLink to="/account" link={link}>
            {L("حساب کاربری")}
          </PageLink>
          {pages.slice(0, 3).map((p) => (
            <PageLink key={p.id} to={`/page/${p.slug}`} link={link}>
              {p.title}
            </PageLink>
          ))}
        </div>
        <div>
          <h4>{L("تماس")}</h4>
          <Opt value={b.email} editing={editing} edit={ed("basics.email", "text", L("ایمیل"))}>
            <a href={b.email ? `mailto:${b.email}` : "#"} dir="ltr" {...ed("basics.email", "text", L("ایمیل"))}>
              {b.email}
            </a>
          </Opt>
          <Opt value={b.phone} editing={editing} edit={ed("basics.phone", "text", L("تلفن"))}>
            <a href={b.phone ? `tel:${b.phone.replace(/[^\d+]/g, "")}` : "#"} dir="ltr" {...ed("basics.phone", "text", L("تلفن"))}>
              {b.phone}
            </a>
          </Opt>
          <PageLink to="/contact" link={link}>
            {L("فرم تماس")}
          </PageLink>
        </div>
      </div>
      <p className="pd-wrap pd-copy">
        © {b.fullName} {L("· همه‌ی حقوق محفوظ است. پوسترها و تصاویر متعلق به صاحبان آثار است.")}
      </p>
    </footer>
  );
}

/* ───────────── Home ───────────── */

/** The featured films, in the owner's order, then the best scored. */
function featured(shop: Shop) {
  const list = films(shop);
  const marked = list.filter((p) => p.featured);
  return marked.length ? marked : [...list].sort((a, b) => (b.film?.score ?? 0) - (a.film?.score ?? 0)).slice(0, 4);
}

/** The featured film's text, scores, buttons and poster (the hero, and each slide of the English carousel). */
function HeroBody({ view, main }: { view: View; main: Product }) {
  const a = audience(view, main);
  const f = main.film ?? {};
  return (
    <>
    <div className="pd-hero-text">
      <span className="pd-kicker">
        <Svg name="star" /> {L("فیلم ویژه")}
      </span>
      <h1 {...edFilm(main, "name", L("نام فیلم"))}>{main.name}</h1>
      <p className="pd-meta">{[f.year ? yr(f.year) : "", genreName(view.shop, main), runtime(f.minutes), f.age].filter(Boolean).join("  ·  ")}</p>
      {f.quote && <blockquote>{quoted(f.quote)}</blockquote>}
      <div className="pd-hero-scores">
        {f.score !== undefined && (
          <span>
            <Score value={f.score} kind="critic" /> {L("امتیاز منتقد")}
          </span>
        )}
        {a && (
          <span>
            <Score value={a.score} kind="audience" /> {fa(a.count)} {L("رأی تماشاگران")}
          </span>
        )}
      </div>
      <div className="pd-hero-do">
        <PageLink to={filmPath(main)} link={view.link} className="pd-btn" product={main.id}>
          {L("خواندن نقد")}
        </PageLink>
        {safeUrl(f.trailer) && (
          <a className="pd-btn ghost" href={safeUrl(f.trailer)} target="_blank" rel="noopener noreferrer">
            <Svg name="play" /> {L("تریلر")}
          </a>
        )}
        <WatchButton view={view} p={main} wide />
      </div>
    </div>
    <PageLink to={filmPath(main)} link={view.link} className="pd-hero-poster" product={main.id} label={main.name}>
      {poster(main) && <img src={poster(main)} alt="" />}
    </PageLink>
    </>
  );
}

const SLIDE = 7; // seconds each film stays on the English carousel

/** English hero: the featured films take turns (CSS only), with a strip of posters showing which is on. */
function HeroCarousel({ view, list }: { view: View; list: Product[] }) {
  const n = list.length;
  const cycle = n * SLIDE;
  const on = 100 / n;
  const fade = Math.min(4, on / 4);
  const keys = `@keyframes pd-car { 0% { opacity: 0; visibility: hidden; } ${fade}% { opacity: 1; visibility: visible; } ${on}% { opacity: 1; visibility: visible; } ${on + fade}% { opacity: 0; visibility: hidden; } 100% { opacity: 0; visibility: hidden; } }
@keyframes pd-kb { 0% { transform: scale(1.12); } ${on + fade}% { transform: scale(1); } 100% { transform: scale(1); } }
@keyframes pd-bar { 0% { transform: scaleX(0); } ${on}% { transform: scaleX(1); } ${on + .01}% { transform: scaleX(0); } 100% { transform: scaleX(0); } }`;
  const timing = (i: number) => ({ animationDuration: `${cycle}s`, animationDelay: `${i * SLIDE}s` });
  return (
    <section className="pd-hero pd-hero-car" data-product={list[0]!.id}>
      <style>{keys}</style>
      <div className="pd-slides">
        {list.map((p, i) => (
          <div key={p.id} className="pd-slide" style={timing(i)}>
            {still(p) && <img className="pd-hero-bg" src={still(p)} alt="" style={timing(i)} />}
            <div className="pd-wrap pd-hero-in">
              <HeroBody view={view} main={p} />
            </div>
          </div>
        ))}
      </div>
      <div className="pd-wrap pd-car-strip">
        {list.map((p, i) => (
          <PageLink key={p.id} to={filmPath(p)} link={view.link} className="pd-car-thumb" product={p.id}>
            {poster(p) && <img src={poster(p)} alt="" loading="lazy" />}
            <span>
              <b>{p.name}</b>
              <small>{[p.film?.year, genreName(view.shop, p)].filter(Boolean).join(" · ")}</small>
            </span>
            <i style={timing(i)} />
          </PageLink>
        ))}
      </div>
    </section>
  );
}

function Hero(view: View) {
  const list = featured(view.shop);
  const main = list[0];
  if (!main) return null;
  if (templateLocale() === "en" && list.length > 1) return <HeroCarousel view={view} list={list.slice(0, 5)} />;
  return (
    <section className="pd-hero" data-product={main.id}>
      {still(main) && <img className="pd-hero-bg" src={still(main)} alt="" />}
      <div className="pd-wrap pd-hero-in">
        <HeroBody view={view} main={main} />
      </div>
      {list.length > 1 && (
        <div className="pd-wrap pd-hero-next">
          <small>{L("فیلم‌های ویژه‌ی دیگر")}</small>
          {list.slice(1, 5).map((p) => (
            <PageLink key={p.id} to={filmPath(p)} link={view.link} className="pd-next" product={p.id}>
              {poster(p) && <img src={poster(p)} alt="" loading="lazy" />}
              <span>
                <b>{p.name}</b>
                <small>{p.film?.year ? yr(p.film.year) : ""}</small>
              </span>
              <Score value={p.film?.score} kind="critic" small />
            </PageLink>
          ))}
        </div>
      )}
    </section>
  );
}

function Home(view: View) {
  const { ctx, shop, editing, link } = view;
  const data = ctx.data;
  const list = films(shop);
  const newest = [...list].reverse().slice(0, 12);
  const best = [...list].sort((a, b) => (b.film?.score ?? 0) - (a.film?.score ?? 0)).slice(0, 10);
  const posts = livePosts(shop).slice(0, 3);
  const voices = (data.site?.testimonials ?? []).filter((t) => t.text?.trim()).slice(0, 3);
  const quoteFilm = list.find((p) => p.id === shop.lookProductId) ?? best[0];
  return (
    <>
      {blockOn(data, "hero") && <Hero {...view} />}
      {blockOn(data, "new") && newest.length > 0 && (
        <section className="pd-wrap pd-sec">
          <Head view={view} title={shop.newTitle ?? L("تازه‌ترین نقدها")} titlePath="site.shop.newTitle" to="/movies" sub={shop.newText} />
          <div className="pd-row">
            {newest.map((p) => (
              <Card key={p.id} view={view} p={p} />
            ))}
          </div>
        </section>
      )}
      {blockOn(data, "genres") && genresOf(shop).length > 0 && (
        <section className="pd-wrap pd-sec">
          <Head view={view} title={shop.discoverTitle ?? L("ژانرها")} titlePath="site.shop.discoverTitle" />
          <div className="pd-genres">
            {genresOf(shop).map((c, k) => {
              const first = list.find((p) => p.categoryId === c.id);
              const count = list.filter((p) => p.categoryId === c.id).length;
              return (
                <PageLink key={c.id} to={`/genre/${c.id}`} link={link} className={`pd-genre g${k % 6}`}>
                  {first && still(first) && <img src={still(first)} alt="" loading="lazy" />}
                  <b>{c.name}</b>
                  <small>{fa(count)} {L("فیلم")}</small>
                </PageLink>
              );
            })}
          </div>
        </section>
      )}
      {blockOn(data, "top") && pageOn(data, "/top") && best.length > 0 && (
        <section className="pd-wrap pd-sec">
          <Head view={view} title={shop.bestTitle ?? L("برترین‌ها به انتخاب منتقدان")} titlePath="site.shop.bestTitle" to="/top" sub={shop.bestText} />
          <div className="pd-row">
            {best.map((p, k) => (
              <Card key={p.id} view={view} p={p} rank={k + 1} />
            ))}
          </div>
        </section>
      )}
      {blockOn(data, "quote") && quoteFilm?.film?.quote && (
        <section className="pd-quote" data-product={quoteFilm.id}>
          {still(quoteFilm) && <img src={still(quoteFilm)} alt="" loading="lazy" />}
          <div className="pd-wrap pd-quote-in">
            <Svg name="quote" className="pd-quote-ico" />
            <blockquote>{quoteFilm.film.quote}</blockquote>
            <PageLink to={filmPath(quoteFilm)} link={link} product={quoteFilm.id}>
              {L("نقد «")}{quoteFilm.name}{L("» را بخوانید")} <Svg name="left" />
            </PageLink>
          </div>
        </section>
      )}
      {blockOn(data, "stats") && (shop.stats ?? []).length > 0 && (
        <section className="pd-wrap pd-stats">
          {(shop.stats ?? []).map((s) => (
            <div key={s.id}>
              <b {...ed(`${item("site.shop.stats", s.id)}.value`, "text", L("عدد"))}>{s.value}</b>
              <small {...ed(`${item("site.shop.stats", s.id)}.label`, "text", L("توضیح عدد"))}>{s.label}</small>
            </div>
          ))}
        </section>
      )}
      {blockOn(data, "voices") && voices.length > 0 && (
        <section className="pd-wrap pd-sec">
          <Head view={view} title={shop.promoTitle ?? L("صدای تماشاگران")} titlePath="site.shop.promoTitle" />
          <div className="pd-voices">
            {voices.map((t) => (
              <figure key={t.id}>
                <span className="pd-stars" aria-label={Lf("{0} از ۵", fa(t.rating ?? 5))}>
                  {"★".repeat(t.rating ?? 5)}
                  <i>{"★".repeat(5 - (t.rating ?? 5))}</i>
                </span>
                <blockquote {...ed(`${item("site.testimonials", t.id)}.text`, "multiline", L("متن نظر"))}>{t.text}</blockquote>
                <figcaption>
                  <b>{t.name}</b>
                  {t.role && <small>{t.role}</small>}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}
      {blockOn(data, "news") && hasBlog(data) && posts.length > 0 && (
        <section className="pd-wrap pd-sec">
          <Head view={view} title={data.site?.styleTitle ?? L("تازه‌ترین مقاله‌ها")} titlePath="site.styleTitle" to="/blog" />
          <div className="pd-posts">
            {posts.map((p) => (
              <PostCard key={p.id} view={view} p={p} />
            ))}
          </div>
        </section>
      )}
      {editing && list.length === 0 && <p className="pd-wrap pd-empty">{L("فیلم‌ها را از «مدیریت» اضافه کنید.")}</p>}
    </>
  );
}

/* ───────────── Films ───────────── */

const SORT = (): [string, string][] => [
  ["new", L("تازه‌ترین نقد")],
  ["score", L("امتیاز منتقد")],
  ["people", L("امتیاز تماشاگران")],
  ["year", L("سال ساخت")],
  ["name", L("نام فیلم")],
];

/** The films page's filters from the address (?genre, decade, min, sort). */
function filterFilms(view: View, query: Record<string, string>, genreId?: string) {
  const all = films(view.shop);
  const genre = genreId ?? query.genre;
  const decade = Number(query.decade) || undefined;
  const min = Number(query.min) || undefined;
  let list = all.filter(
    (p) =>
      (!genre || p.categoryId === genre) &&
      (!decade || (p.film?.year !== undefined && Math.floor(p.film.year / 10) * 10 === decade)) &&
      (!min || (p.film?.score ?? 0) >= min),
  );
  const sort = query.sort ?? "new";
  if (sort === "new") list = [...list].reverse();
  else if (sort === "score") list = [...list].sort((a, b) => (b.film?.score ?? 0) - (a.film?.score ?? 0));
  else if (sort === "people") list = [...list].sort((a, b) => (audience(view, b)?.score ?? 0) - (audience(view, a)?.score ?? 0));
  else if (sort === "year") list = [...list].sort((a, b) => (b.film?.year ?? 0) - (a.film?.year ?? 0));
  else if (sort === "name") list = [...list].sort((a, b) => a.name.localeCompare(b.name, "fa"));
  const decades = [...new Set(all.map((p) => p.film?.year).filter((y): y is number => Boolean(y)).map((y) => Math.floor(y / 10) * 10))].sort((a, b) => b - a);
  return { list, decades, sort, genre, decade, min };
}

function Listing({ genreId, ...view }: View & { genreId?: string }) {
  const { shop, link, visitor } = view;
  const q = visitor.query;
  const { list, decades, sort, genre, decade, min } = filterFilms(view, q, genreId);
  const here = genreId ? `/genre/${genreId}` : "/movies";
  const g = shop.categories.find((c) => c.id === genreId);
  const active = Boolean((!genreId && q.genre) || q.decade || q.min || (q.sort && q.sort !== "new"));
  return (
    <section className="pd-wrap pd-inner">
      <Heading title={g ? Lf("فیلم‌های {0}", g.name) : L("همه‌ی فیلم‌ها")} sub={Lf("{0} فیلم", fa(list.length))} />
      {/* Filters without scripts: a small form that reloads the page with the choices in the address. */}
      <form method="get" action={link(here)} className="pd-filters">
        {!genreId && (
          <label>
            {L("ژانر")}
            <select name="genre" defaultValue={genre ?? ""}>
              <option value="">{L("همه")}</option>
              {genresOf(shop).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        )}
        <label>
          {L("دهه")}
          <select name="decade" defaultValue={decade ? String(decade) : ""}>
            <option value="">{L("همه")}</option>
            {decades.map((d) => (
              <option key={d} value={d}>
                {templateLocale() === "fa" ? `${L("دهه‌ی")} ${yr(d)}` : `${d}s`}
              </option>
            ))}
          </select>
        </label>
        <label>
          {L("امتیاز منتقد")}
          <select name="min" defaultValue={min ? String(min) : ""}>
            <option value="">{L("همه")}</option>
            {[9, 8, 7, 6].map((n) => (
              <option key={n} value={n}>
                {fa(n)} {L("به بالا")}
              </option>
            ))}
          </select>
        </label>
        <label>
          {L("مرتب‌سازی")}
          <select name="sort" defaultValue={sort}>
            {SORT().map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className="pd-btn">
          {L("نمایش")}
        </button>
        {active && (
          <PageLink to={here} link={link} className="pd-clear">
            {L("پاک کردن فیلترها")}
          </PageLink>
        )}
      </form>
      {!genreId && (
        <nav className="pd-chips" aria-label={L("ژانرها")}>
          {genresOf(shop).map((c) => (
            <PageLink key={c.id} to={`/genre/${c.id}`} link={link}>
              {c.name}
            </PageLink>
          ))}
        </nav>
      )}
      {list.length === 0 ? (
        <p className="pd-empty">{films(shop).length ? L("فیلمی با این فیلترها نیست؛ فیلترها را کم‌تر کنید.") : L("هنوز فیلمی اضافه نشده است.")}</p>
      ) : (
        <div className="pd-grid">
          {list.map((p) => (
            <Card key={p.id} view={view} p={p} />
          ))}
        </div>
      )}
    </section>
  );
}

/** Bars of the audience's stars (5 to 1) from the comments shown on the page. */
function StarBars({ view }: { view: View }) {
  const list = view.visitor.reviews ?? [];
  if (!list.length) return null;
  const counts = [5, 4, 3, 2, 1].map((n) => list.filter((r) => r.rating === n).length);
  const top = Math.max(...counts, 1);
  return (
    <div className="pd-bars" aria-label={L("پراکندگی امتیازها")}>
      {counts.map((c, k) => (
        <div key={k}>
          <span>{fa(5 - k)} ★</span>
          <i>
            <b style={{ width: `${(c / top) * 100}%` }} />
          </i>
          <small>{fa(c)}</small>
        </div>
      ))}
    </div>
  );
}

function FilmPage({ id, ...view }: View & { id: string }) {
  const { shop, link, visitor, editing } = view;
  const p = films(shop).find((x) => x.id === id);
  if (!p) return null;
  const f = p.film ?? {};
  const a = audience(view, p);
  const genre = genreName(shop, p);
  const similar = films(shop)
    .filter((x) => x.id !== p.id && x.categoryId === p.categoryId)
    .concat(films(shop).filter((x) => x.id !== p.id && x.categoryId !== p.categoryId))
    .slice(0, 6);
  const stills = p.images.slice(1).map(safeUrl).filter((u): u is string => Boolean(u));
  const reviews = visitor.reviews ?? [];
  const facts: [string, ReactNode][] = [
    [L("کارگردان"), f.director],
    [L("سال ساخت"), f.year ? yr(f.year) : undefined],
    [L("مدت"), runtime(f.minutes) || undefined],
    [L("کشور"), f.country],
    [L("رده‌ی سنی"), f.age],
    [L("ژانر"), genre],
  ];
  return (
    <article className="pd-film">
      <div className="pd-film-top">
        {still(p) && <img className="pd-film-bg" src={still(p)} alt="" />}
        <div className="pd-wrap pd-film-in">
          <div className="pd-film-poster">
            {poster(p) ? (
              <ZoomOpen id={`${p.id}-0`}>
                <img src={poster(p)} alt={p.name} />
              </ZoomOpen>
            ) : (
              <span className="pd-noposter">{p.name}</span>
            )}
          </div>
          <div className="pd-film-text">
            <nav className="pd-trail" aria-label={L("مسیر")}>
              <PageLink to="/movies" link={link}>
                {L("فیلم‌ها")}
              </PageLink>
              {genre && (
                <>
                  <span>/</span>
                  <PageLink to={`/genre/${p.categoryId}`} link={link}>
                    {genre}
                  </PageLink>
                </>
              )}
            </nav>
            <h1 {...edFilm(p, "name", L("نام فیلم"))}>{p.name}</h1>
            <p className="pd-meta">{[f.year ? yr(f.year) : "", runtime(f.minutes), f.country, f.age].filter(Boolean).join("  ·  ")}</p>
            <div className="pd-film-scores">
              <div>
                <Score value={f.score} kind="critic" />
                <span>
                  <b>{L("امتیاز منتقد")}</b>
                  <small>{L("از ۱۰")}</small>
                </span>
              </div>
              <div>
                {a ? <Score value={a.score} kind="audience" /> : <span className="pd-score audience empty">—</span>}
                <span>
                  <b>{L("امتیاز تماشاگران")}</b>
                  <small>{a ? Lf("{0} رأی", fa(a.count)) : L("هنوز رأیی نیست")}</small>
                </span>
              </div>
            </div>
            {f.quote && <blockquote className="pd-film-quote">{quoted(f.quote)}</blockquote>}
            <div className="pd-hero-do">
              {safeUrl(f.trailer) && (
                <a className="pd-btn" href={safeUrl(f.trailer)} target="_blank" rel="noopener noreferrer">
                  <Svg name="play" /> {L("تماشای تریلر")}
                </a>
              )}
              <WatchButton view={view} p={p} wide />
              <a className="pd-btn ghost" href="#pd-reviews">
                {L("نظر بدهید")}
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="pd-wrap pd-film-body">
        <div className="pd-film-main">
          <section className="pd-box">
            <h2>{L("نقد و خلاصه‌ی داستان")}</h2>
            {(p.description ?? "")
              .split(/\n+/)
              .filter((x) => x.trim())
              .map((para, k) => (
                <p key={k} {...(k === 0 ? edFilm(p, "description", L("نقد فیلم"), "multiline") : {})}>
                  {para}
                </p>
              ))}
            {editing && !p.description && <p className="pd-empty">{L("نقد فیلم را از «مدیریت» بنویسید.")}</p>}
          </section>
          {stills.length > 0 && (
            <section className="pd-box">
              <h2>{L("تصاویر فیلم")}</h2>
              <div className="pd-stills">
                {stills.map((u, k) => (
                  <ZoomOpen key={u} id={`${p.id}-${k + 1}`}>
                    <img src={u} alt="" loading="lazy" />
                  </ZoomOpen>
                ))}
              </div>
            </section>
          )}
          <section className="pd-box" id="pd-reviews">
            <h2>{L("نظر تماشاگران")} {reviews.length > 0 && <small>({fa(reviews.length)})</small>}</h2>
            {a && (
              <div className="pd-audience">
                <div className="pd-audience-big">
                  <b>{one(a.score)}</b>
                  <small>{L("از ۱۰ ·")} {fa(a.count)} {L("رأی")}</small>
                </div>
                <StarBars view={view} />
              </div>
            )}
            {visitor.query.msg && <p className="sk-ok">{visitor.query.msg}</p>}
            {visitor.query.error && <p className="sk-err">{visitor.query.error}</p>}
            {reviews.length === 0 && <p className="pd-muted">{L("هنوز نظری ثبت نشده است؛ اولین نفر باشید.")}</p>}
            <div className="pd-reviews">
              {reviews.map((r) => (
                <article key={r.id} className="pd-review">
                  <header>
                    <span className="pd-av" aria-hidden="true">
                      {r.name.trim().charAt(0)}
                    </span>
                    <b>{r.name}</b>
                    <span className="pd-stars" aria-label={Lf("{0} از ۵", fa(r.rating))}>
                      {"★".repeat(r.rating)}
                      <i>{"★".repeat(5 - r.rating)}</i>
                    </span>
                    <small>{dateOf(r.at)}</small>
                  </header>
                  <p>{r.text}</p>
                  {r.reply && (
                    <p className="pd-reply">
                      <b>{L("پاسخ")} {view.ctx.data.basics.fullName}:</b> {r.reply}
                    </p>
                  )}
                </article>
              ))}
            </div>
            {/* Signed-in members comment under their account; others give their name and mobile number. */}
            <form method="post" action={link("/_account")} className="pd-review-form">
              <h3>{Lf("نظر شما درباره‌ی «{0}»", p.name)}</h3>
              <input type="hidden" name="op" value="review" />
              <input type="hidden" name="page" value="movie" />
              <input type="hidden" name="productId" value={p.id} />
              {!visitor.customer && (
                <div className="pd-two">
                  <label>
                    {L("نام شما")}
                    <input name="name" required minLength={2} maxLength={80} autoComplete="name" />
                  </label>
                  <label>
                    {L("شماره‌ی موبایل (نمایش داده نمی‌شود)")}
                    <input name="phone" required inputMode="tel" dir="ltr" autoComplete="tel" placeholder={L("09xx xxx xxxx")} />
                  </label>
                  <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", width: 1, height: 1, opacity: 0, pointerEvents: "none" }} />
                </div>
              )}
              <fieldset className="pd-rate">
                <legend>{L("امتیاز شما:")}</legend>
                {[5, 4, 3, 2, 1].map((n) => (
                  <label key={n} title={Lf("{0} ستاره", fa(n))}>
                    <input type="radio" name="rating" value={n} defaultChecked={n === 5} />
                    <span>★</span>
                  </label>
                ))}
              </fieldset>
              <textarea name="text" required minLength={3} maxLength={1000} rows={4} placeholder={L("فیلم را چطور دیدید؟ لطفاً پایان داستان را لو ندهید.")} aria-label={L("متن نظر")} />
              <button type="submit" className="pd-btn">
                {L("ثبت نظر")}
              </button>
              {!visitor.customer && (
                <small className="pd-muted">
                  {L("نظر پس از تأیید نمایش داده می‌شود. حساب دارید؟")}{" "}
                  <PageLink to="/account" link={link}>
                    {L("وارد شوید")}
                  </PageLink>
                </small>
              )}
            </form>
          </section>
        </div>

        <aside className="pd-film-side">
          <section className="pd-box">
            <h2>{L("شناسنامه‌ی فیلم")}</h2>
            <dl className="pd-facts">
              {facts
                .filter(([, v]) => v)
                .map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
            </dl>
            {(f.cast ?? []).length > 0 && (
              <>
                <h3>{L("بازیگران")}</h3>
                <ul className="pd-cast">
                  {(f.cast ?? []).map((c) => (
                    <li key={c}>
                      <span className="pd-av" aria-hidden="true">
                        {c.trim().charAt(0)}
                      </span>
                      {c}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
          {(f.watch ?? []).some((w) => w.label.trim()) && (
            <section className="pd-box">
              <h2>{L("کجا ببینیم؟")}</h2>
              <div className="pd-where">
                {(f.watch ?? [])
                  .filter((w) => w.label.trim())
                  .map((w) => (
                    <a key={w.label} href={safeUrl(w.url) ?? "#"} target={safeUrl(w.url) ? "_blank" : undefined} rel="noopener noreferrer">
                      <Svg name="ticket" /> {w.label}
                    </a>
                  ))}
              </div>
            </section>
          )}
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="pd-wrap pd-sec">
          <Head view={view} title={L("فیلم‌های مشابه")} to={p.categoryId ? `/genre/${p.categoryId}` : "/movies"} />
          <div className="pd-row">
            {similar.map((x) => (
              <Card key={x.id} view={view} p={x} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}

/** Every film ranked by the critics' score, with the audience's beside it. */
function Top(view: View) {
  const list = [...films(view.shop)].sort((a, b) => (b.film?.score ?? 0) - (a.film?.score ?? 0));
  return (
    <section className="pd-wrap pd-inner">
      <Heading title={L("برترین فیلم‌ها")} sub={L("رتبه‌بندی بر اساس امتیاز منتقد؛ امتیاز تماشاگران کنار هر فیلم است.")} />
      <ol className="pd-top-list">
        {list.map((p, k) => {
          const a = audience(view, p);
          return (
            <li key={p.id} data-product={p.id}>
              <i className="pd-top-n">{fa(k + 1)}</i>
              <PageLink to={filmPath(p)} link={view.link} className="pd-top-pic" product={p.id}>
                {poster(p) && <img src={poster(p)} alt="" loading="lazy" />}
              </PageLink>
              <div className="pd-top-text">
                <PageLink to={filmPath(p)} link={view.link} product={p.id}>
                  <b>{p.name}</b>
                </PageLink>
                <small>{[p.film?.year ? yr(p.film.year) : "", genreName(view.shop, p), p.film?.director].filter(Boolean).join(" · ")}</small>
                {p.film?.quote && <p>{quoted(p.film.quote)}</p>}
              </div>
              <div className="pd-top-scores">
                <Score value={p.film?.score} kind="critic" />
                {a && <Score value={a.score} kind="audience" />}
              </div>
              <WatchButton view={view} p={p} />
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function Watchlist(view: View) {
  const list = films(view.shop).filter((p) => view.visitor.wishlist.includes(p.id));
  return (
    <section className="pd-wrap pd-inner">
      <Heading title={L("فهرست تماشای من")} sub={L("فیلم‌هایی که می‌خواهید ببینید؛ در همین مرورگر می‌مانند.")} />
      {list.length === 0 ? (
        <div className="pd-empty-box">
          <Svg name="mark" />
          <p>{L("هنوز فیلمی اضافه نکرده‌اید. کنار هر فیلم دکمه‌ی نشان را بزنید.")}</p>
          <PageLink to="/movies" link={view.link} className="pd-btn">
            {L("دیدن فیلم‌ها")}
          </PageLink>
        </div>
      ) : (
        <div className="pd-grid">
          {list.map((p) => (
            <Card key={p.id} view={view} p={p} />
          ))}
        </div>
      )}
    </section>
  );
}

function Search(view: View) {
  const q = (view.visitor.query.q ?? "").trim();
  const words = q.split(/\s+/).filter(Boolean);
  const text = (p: Product) => `${p.name} ${p.film?.director ?? ""} ${(p.film?.cast ?? []).join(" ")} ${genreName(view.shop, p) ?? ""} ${p.description ?? ""}`;
  const found = words.length ? films(view.shop).filter((p) => words.every((w) => text(p).includes(w))) : [];
  return (
    <section className="pd-wrap pd-inner">
      <Heading title={L("جستجو")} />
      <form method="get" action={view.link("/search")} className="pd-find big" role="search">
        <input name="q" defaultValue={q} placeholder={L("نام فیلم، کارگردان یا بازیگر…")} aria-label={L("جستجو")} />
        <button type="submit" aria-label={L("جستجو")}>
          <Svg name="search" />
        </button>
      </form>
      {words.length > 0 &&
        (found.length ? (
          <>
            <p className="pd-muted">{Lf("{0} فیلم برای «{1}»", fa(found.length), q)}</p>
            <div className="pd-grid">
              {found.map((p) => (
                <Card key={p.id} view={view} p={p} />
              ))}
            </div>
          </>
        ) : (
          <p className="pd-empty">{L("فیلمی با «")}{q}{L("» پیدا نشد.")}</p>
        ))}
    </section>
  );
}

/* ───────────── Blog and contact ───────────── */

type BlogPost = NonNullable<Shop["posts"]>[number];

function PostCard({ view, p }: { view: View; p: BlogPost }) {
  return (
    <PageLink to={`/blog/${p.id}`} link={view.link} className="pd-post">
      {safeUrl(p.image) && <img src={safeUrl(p.image)} alt="" loading="lazy" />}
      <span>
        {p.category && <em>{p.category}</em>}
        <b>{p.title}</b>
        <small>{[p.author, dateOf(p.date)].filter(Boolean).join(" · ")}</small>
      </span>
    </PageLink>
  );
}

function Blog(view: View) {
  const posts = livePosts(view.shop);
  return (
    <section className="pd-wrap pd-inner">
      <Heading title={L("مقاله‌ها")} sub={L("نقد، خبر و یادداشت‌های سینمایی")} />
      <div className="pd-posts">
        {posts.map((p) => (
          <PostCard key={p.id} view={view} p={p} />
        ))}
      </div>
    </section>
  );
}

function Post({ id, ...view }: View & { id: string }) {
  const p = livePosts(view.shop).find((x) => x.id === id);
  if (!p) return null;
  const others = livePosts(view.shop).filter((x) => x.id !== id).slice(0, 3);
  return (
    <article className="pd-wrap pd-inner pd-article">
      <nav className="pd-trail" aria-label={L("مسیر")}>
        <PageLink to="/blog" link={view.link}>
          {L("مقاله‌ها")}
        </PageLink>
        {p.category && (
          <>
            <span>/</span>
            <span>{p.category}</span>
          </>
        )}
      </nav>
      <h1 {...ed(`${item("site.shop.posts", p.id)}.title`, "text", L("عنوان مقاله"))}>{p.title}</h1>
      <p className="pd-meta">{[p.author, dateOf(p.date)].filter(Boolean).join(" · ")}</p>
      {safeUrl(p.image) && <img className="pd-article-pic" src={safeUrl(p.image)} alt="" />}
      <div className="pd-article-body">
        {p.text
          .split(/\n\s*\n|\n/)
          .filter((x) => x.trim())
          .map((para, k) => (
            <p key={k}>{para}</p>
          ))}
      </div>
      {others.length > 0 && (
        <section className="pd-sec">
          <Head view={view} title={L("مقاله‌های دیگر")} to="/blog" />
          <div className="pd-posts">
            {others.map((x) => (
              <PostCard key={x.id} view={view} p={x} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}

function Contact(view: View) {
  const { ctx, editing, link } = view;
  const site = ctx.data.site;
  const b = ctx.data.basics;
  return (
    <section className="pd-wrap pd-inner">
      <Heading title={L("تماس با ما")} />
      <div className="pd-contact">
        <div className="pd-box">
          <Opt value={site?.contactTitle} editing={editing} edit={ed("site.contactTitle", "text", L("تیتر فرم تماس"))}>
            <h2 {...ed("site.contactTitle", "text", L("تیتر فرم تماس"))}>{site?.contactTitle}</h2>
          </Opt>
          <Opt value={site?.contactText} editing={editing} edit={ed("site.contactText", "multiline", L("متن فرم تماس"))}>
            <p {...ed("site.contactText", "multiline", L("متن فرم تماس"))}>{site?.contactText}</p>
          </Opt>
          <form method="post" action={link("/_form")} className="pd-form">
            <FormMeta kind="contact" back={view.page} />
            <label>
              {L("نام شما")}
              <input name="name" autoComplete="name" />
            </label>
            <label>
              {L("ایمیل یا تلفن")}
              <input name="email" dir="ltr" autoComplete="email" />
            </label>
            <label className="full">
              {L("پیام شما (پیشنهاد فیلم برای نقد، همکاری یا سؤال)")}
              <textarea name="message" required rows={5} />
            </label>
            <button type="submit" className="pd-btn">
              {L("فرستادن پیام")}
            </button>
          </form>
        </div>
        <div className="pd-box pd-contact-side">
          <h2>{L("راه‌های ارتباط")}</h2>
          <Opt value={b.email} editing={editing} edit={ed("basics.email", "text", L("ایمیل"))}>
            <p>
              {L("ایمیل:")}{" "}
              <a href={b.email ? `mailto:${b.email}` : "#"} dir="ltr" {...ed("basics.email", "text", L("ایمیل"))}>
                {b.email}
              </a>
            </p>
          </Opt>
          <Opt value={b.phone} editing={editing} edit={ed("basics.phone", "text", L("تلفن"))}>
            <p>
              {L("تلفن:")}{" "}
              <a href={b.phone ? `tel:${b.phone.replace(/[^\d+]/g, "")}` : "#"} dir="ltr" {...ed("basics.phone", "text", L("تلفن"))}>
                {b.phone}
              </a>
            </p>
          </Opt>
          <Socials ctx={ctx} editing={editing} className="pd-socials" />
        </div>
      </div>
    </section>
  );
}

/* ───────────── Sample ───────────── */

export function pardehSample(locale: ResumeData["locale"]): ResumeData {
  if (locale === "en") return toDollars(pardehSampleEn());
  const base = sampleResume(locale);
  const pic = (kind: "poster" | "still", id: string) => sampleImage(`pd-${kind}-${id}`);
  const ago = (days: number) => new Date(Date.now() - days * 86400000).toISOString();
  const review = (lead: string) =>
    `${lead}\n\nفیلم از همان دقیقه‌های اول فضایش را می‌سازد و تماشاگر را رها نمی‌کند. بازی‌ها یکدست است و فیلم‌برداری، با نورپردازی حساب‌شده و قاب‌های دقیق، حال‌وهوای داستان را به‌خوبی منتقل می‌کند.\n\nموسیقی متن کم‌حرف اما به‌جاست و ریتم فیلم، جز چند دقیقه در میانه، یکنواخت و درگیرکننده می‌ماند. پایان‌بندی جای بحث دارد و شاید همه را راضی نکند، اما بی‌شک تا مدت‌ها در ذهن می‌ماند.`;
  const film = (
    id: string,
    name: string,
    categoryId: string,
    f: { year: number; director: string; cast: string[]; minutes: number; country: string; age: string; score: number; quote: string },
    lead: string,
    extra: Partial<Product> = {},
  ): Product => ({
    id,
    name,
    categoryId,
    price: 0,
    images: [pic("poster", id), pic("still", id)],
    description: review(lead),
    film: {
      ...f,
      backdrop: pic("still", id),
      trailer: "https://www.example.com/trailer",
      watch: [
        { label: "اکران سینماها", url: "https://www.example.com/cinema" },
        { label: "پخش آنلاین", url: "https://www.example.com/stream" },
      ],
    },
    ...extra,
  });
  const products: Product[] = [
    film("last-hour", "ساعت آخر", "g3", { year: 2024, director: "نیما فرهمند", cast: ["ترانه مهر", "امید راد", "بهرام ستوده"], minutes: 112, country: "ایران", age: "+۱۳", score: 8.6, quote: "تعلیقی نفس‌گیر که تا آخرین ثانیه رهایتان نمی‌کند." }, "زنی که فقط یک ساعت فرصت دارد تا رازی قدیمی را پیش از نیمه‌شب برملا کند.", { featured: true }),
    film("grey-sky", "آسمان خاکستری", "g5", { year: 2023, director: "سارا پاکزاد", cast: ["پیمان رستمی", "ژاله سهرابی"], minutes: 128, country: "ایران", age: "+۱۳", score: 8.1, quote: "علمی‌تخیلی آرام و فکرشده، با تصاویری که فراموش نمی‌شوند." }, "روستایی دورافتاده که یک صبح زیر سایه‌ی شیئی ناشناخته بیدار می‌شود.", { featured: true }),
    film("night-detective", "کارآگاه شب", "g3", { year: 2022, director: "بهرام ستوده", cast: ["داوود نیک‌نام", "مینا شریفی"], minutes: 104, country: "ایران", age: "+۱۵", score: 7.9, quote: "نوآر کلاسیک با چاشنی طنزی تلخ و دیالوگ‌هایی به‌یادماندنی." }, "کارآگاهی خسته که آخرین پرونده‌ی پیش از بازنشستگی‌اش همه‌چیز را زیر و رو می‌کند.", { featured: true }),
    film("purple-laugh", "خنده‌ی بنفش", "g4", { year: 2024, director: "کاوه رادمنش", cast: ["هومن یزدانی", "فرزانه شاهی"], minutes: 96, country: "ایران", age: "+۱۸", score: 7.2, quote: "وحشتی بی‌پروا که از سایه‌ها بیشتر می‌ترساند تا از خون." }, "سیرکی متروک و دلقکی که هر شب یک نفر را با خود می‌برد."),
    film("jungle-trail", "ردپا در جنگل", "g6", { year: 2021, director: "آرش کیانی", cast: ["امید راد", "سیمین افشار"], minutes: 118, country: "ایران", age: "+۱۰", score: 7.4, quote: "ماجرایی پرهیجان برای همه‌ی خانواده، با طبیعتی نفس‌گیر." }, "نقشه‌بردار جوانی که برای پیدا کردن برادرش به دل جنگل‌های شمال می‌زند."),
    film("green-code", "کد سبز", "g5", { year: 2024, director: "لیلا فرهمند", cast: ["رضا امینی", "نگار صدری", "کاوه رادمنش"], minutes: 109, country: "ایران", age: "+۱۳", score: 8.3, quote: "تریلری هوشمند درباره‌ی دنیایی که به یک خط کد بند است." }, "برنامه‌نویسی که ناخواسته کلید خاموش کردن یک شهر را پیدا می‌کند.", { featured: true, badge: "تازه" }),
    film("striped-walls", "دیوارهای راه‌راه", "g2", { year: 2023, director: "رضا امینی", cast: ["بهرام ستوده", "پیمان رستمی"], minutes: 98, country: "ایران", age: "+۱۰", score: 7.0, quote: "کمدی‌ای که در تنگ‌ترین جای ممکن، بلندترین خنده‌ها را می‌گیرد." }, "دو زندانی ناشی که نقشه‌ی فرارشان هر بار به ناهار می‌خورد."),
    film("hall-shadow", "سایه در راهرو", "g4", { year: 2022, director: "مهسا نوری", cast: ["ترانه مهر", "هومن یزدانی"], minutes: 92, country: "ایران", age: "+۱۸", score: 6.8, quote: "کم‌هزینه اما مؤثر؛ وحشتی که در سکوت ساخته می‌شود." }, "پرستار شیفت شب در بیمارستانی قدیمی که راهروهایش خالی نمی‌ماند."),
    film("proposal-night", "شب پیشنهاد", "g1", { year: 2023, director: "نگار صدری", cast: ["امید راد", "مینا شریفی"], minutes: 101, country: "ایران", age: "همه", score: 7.5, quote: "عاشقانه‌ای گرم و صادق، بی‌آنکه به دام کلیشه بیفتد." }, "شبی که قرار بود بهترین شب زندگی‌شان باشد و همه‌چیز در آن اشتباه پیش می‌رود."),
    film("hourglass", "ساعت شنی", "g1", { year: 2021, director: "سیمین افشار", cast: ["فرزانه شاهی", "داوود نیک‌نام"], minutes: 124, country: "ایران", age: "+۱۳", score: 8.8, quote: "درامی ظریف درباره‌ی زمان، خاطره و آنچه از دست می‌دهیم." }, "مادری که با بازگشت پسرش پس از بیست سال، باید گذشته را دوباره روایت کند.", { featured: true }),
    film("endless-road", "جاده‌ی بی‌انتها", "g1", { year: 2020, director: "امید راد", cast: ["پیمان رستمی", "ژاله سهرابی"], minutes: 116, country: "ایران", age: "+۱۳", score: 7.7, quote: "جاده‌فیلمی شاعرانه که بیشتر درباره‌ی مقصد درون است." }, "دو غریبه که یک ماشین کرایه‌ای و یک مسیر طولانی را با هم شریک می‌شوند."),
    film("misty-mountains", "کوه‌های مه‌آلود", "g1", { year: 2019, director: "ترانه مهر", cast: ["سیمین افشار", "رضا امینی"], minutes: 131, country: "ایران", age: "همه", score: 8.0, quote: "تصویری باشکوه از طبیعت و آدم‌هایی که به آن تعلق دارند." }, "خانواده‌ای کوه‌نشین که باید میان ماندن و رفتن یکی را انتخاب کنند."),
    film("red-dress", "پیراهن سرخ", "g1", { year: 2024, director: "ژاله سهرابی", cast: ["مینا شریفی", "هومن یزدانی"], minutes: 107, country: "ایران", age: "+۱۵", score: 7.6, quote: "رقصی پرشور میان عشق و جاه‌طلبی." }, "رقصنده‌ای که یک شب تا اجرای بزرگ زندگی‌اش فاصله دارد.", { badge: "تازه" }),
    film("yellow-hood", "کلاه زرد", "g6", { year: 2023, director: "پیمان رستمی", cast: ["داوود نیک‌نام", "کاوه رادمنش"], minutes: 113, country: "ایران", age: "+۱۵", score: 7.1, quote: "اکشنی تند و بی‌وقفه با صحنه‌های تعقیب‌وگریز تماشایی." }, "مردی که پس از ده سال برای گرفتن انتقامی قدیمی به شهر برمی‌گردد."),
    film("drum-sound", "صدای طبل", "g1", { year: 2022, director: "داوود نیک‌نام", cast: ["امید راد", "ترانه مهر"], minutes: 119, country: "ایران", age: "همه", score: 8.4, quote: "فیلمی موسیقایی که با ریتمش قلب تماشاگر را هم‌نوا می‌کند." }, "نوازنده‌ی جوانی که برای ورود به بزرگ‌ترین ارکستر کشور با خودش می‌جنگد."),
    film("summer-love", "عاشقانه‌ی تابستان", "g1", { year: 2021, director: "مینا شریفی", cast: ["ژاله سهرابی", "پیمان رستمی"], minutes: 99, country: "ایران", age: "همه", score: 6.9, quote: "سبک و دلنشین؛ همان چیزی که از یک عاشقانه‌ی تابستانی انتظار دارید." }, "دو جوان که یک تابستان در شهری ساحلی همه‌چیزشان را عوض می‌کند."),
    film("wooden-tower", "برج چوبی", "g2", { year: 2024, director: "هومن یزدانی", cast: ["رضا امینی", "نگار صدری"], minutes: 88, country: "ایران", age: "همه", score: 7.3, quote: "خنده‌دار و مهربان، برای همه‌ی سنین." }, "پسربچه‌ای که برای برنده شدن در مسابقه‌ی مدرسه، بلندترین برج چوبی شهر را می‌سازد."),
    film("beyond-peak", "آن سوی قله", "g7", { year: 2020, director: "فرزانه شاهی", cast: ["گروه کوهنوردان آزاد"], minutes: 84, country: "ایران", age: "همه", score: 8.2, quote: "مستندی صادقانه و تماشایی از رؤیای ایستادن بر بام دنیا." }, "روایت یک سال زندگی با کوهنوردانی که تنها به قله‌های بلند می‌روند."),
  ];
  const post = (id: string, title: string, image: string, days: number, category: string, text: string) => ({ id, title, image: pic("still", image), date: ago(days), author: "تحریریه‌ی پرده", category, text });
  return {
    ...base,
    basics: {
      ...base.basics,
      fullName: "پرده",
      jobTitle: "نقد و معرفی فیلم",
      avatarUrl: "",
      location: "تهران",
      email: "hello@example.com",
      phone: "021 0000 0000",
      summary: "",
      links: [
        { id: "sl1", type: "instagram", url: "https://instagram.com/example" },
        { id: "sl2", type: "telegram", url: "https://t.me/example" },
      ],
    },
    site: {
      ...base.site,
      aboutText: "پرده جایی برای دوست‌داران سینماست: نقد منصفانه، امتیاز منتقد و تماشاگر کنار هم، و فهرستی برای فیلم‌هایی که نباید از دست بدهید.",
      contactTitle: "با ما در تماس باشید",
      contactText: "فیلمی هست که دوست دارید نقدش را بخوانید؟ پیشنهاد همکاری یا سؤالی دارید؟ برایمان بنویسید.",
      styleTitle: "تازه‌ترین مقاله‌ها",
      gallery: [],
      testimonials: [
        { id: "t1", name: "سارا م.", role: "عضو از ۱۴۰۱", text: "نقدهای پرده بی‌طرف و دقیق‌اند. قبل از رفتن به سینما همیشه این‌جا را می‌خوانم.", rating: 5 },
        { id: "t2", name: "کیان ر.", role: "عاشق فیلم‌های علمی‌تخیلی", text: "امتیاز تماشاگران کنار امتیاز منتقد خیلی کمک می‌کند؛ فهرست تماشایم همیشه پر است.", rating: 5 },
        { id: "t3", name: "نیلوفر ح.", role: "منتقد آماتور", text: "این‌که می‌توانم نظرم را بنویسم و جواب بگیرم، حس یک جمع واقعی سینمایی را می‌دهد.", rating: 4 },
      ],
      shop: {
        newTitle: "تازه‌ترین نقدها",
        newText: "فیلم‌هایی که همین هفته نقدشان را نوشته‌ایم.",
        discoverTitle: "ژانرها",
        bestTitle: "برترین‌ها به انتخاب منتقدان",
        bestText: "فیلم‌هایی که بالاترین امتیاز را از ما گرفته‌اند.",
        promoTitle: "صدای تماشاگران",
        lookProductId: "hourglass",
        stats: [
          { id: "n1", value: "۱٬۲۰۰+", label: "نقد فیلم" },
          { id: "n2", value: "۴۵٬۰۰۰", label: "عضو فعال" },
          { id: "n3", value: "۱۸۰٬۰۰۰", label: "رأی تماشاگران" },
          { id: "n4", value: "۱۲", label: "سال همراهی" },
        ],
        newsletterTitle: "هر هفته، فیلم‌های تازه",
        newsletterText: "خلاصه‌ی نقدهای هفته و فیلم‌هایی که نباید از دست بدهید را به ایمیلتان می‌فرستیم.",
        reviewsAutoApprove: false,
        pages: [
          { id: "pg1", slug: "about", title: "درباره‌ی پرده", text: "پرده را گروهی از منتقدان و دوست‌داران سینما راه انداخته‌اند تا نقد فیلم ساده، منصفانه و در دسترس باشد." },
          { id: "pg2", slug: "rules", title: "قوانین نظر دادن", text: "نظرها پس از بررسی نمایش داده می‌شوند. لطفاً پایان فیلم‌ها را لو ندهید و به دیگران احترام بگذارید." },
          { id: "pg3", slug: "privacy", title: "حریم خصوصی", text: "شماره‌ی موبایل شما فقط برای ورود به حساب به کار می‌رود و نمایش داده نمی‌شود." },
        ],
        posts: [
          post("a1", "ده فیلمی که امسال نباید از دست بدهید", "green-code", 2, "فهرست", "سالی که گذشت پر از غافلگیری بود؛ از علمی‌تخیلی‌های فکرشده تا درام‌های آرام و عمیق.\n\nدر این فهرست ده فیلم را آورده‌ایم که به نظرمان دیدنشان روی پرده‌ی بزرگ تجربه‌ای دیگر است.\n\nکدام را دیده‌اید؟ نظرتان را زیر هر فیلم بنویسید."),
          post("a2", "پشت صحنه‌ی «ساعت آخر»: گفتگو با کارگردان", "last-hour", 6, "گفتگو", "نیما فرهمند از روزهای سخت فیلم‌برداری در برج ساعت قدیمی شهر می‌گوید.\n\nاو توضیح می‌دهد چرا تصمیم گرفت فیلم را تقریباً بدون موسیقی بسازد و چطور بازیگران را برای صحنه‌های طولانی آماده کرد."),
          post("a3", "راهنمای تماشای فیلم وحشت برای کم‌دل‌ها", "hall-shadow", 12, "یادداشت", "فیلم وحشت لازم نیست شب‌هایتان را خراب کند. چند پیشنهاد ساده داریم تا از این ژانر لذت ببرید.\n\nاز فیلم‌های کم‌خون‌تر شروع کنید، با دوستانتان ببینید و صدای تلویزیون را خیلی بلند نکنید!"),
          post("a4", "چرا مستندها دوباره محبوب شده‌اند؟", "beyond-peak", 20, "تحلیل", "در چند سال اخیر مستندها از حاشیه به متن آمده‌اند و تماشاگران بیشتری پیدا کرده‌اند.\n\nدر این یادداشت دلایل این اتفاق و چند مستند دیدنی را مرور می‌کنیم."),
        ],
        categories: [
          { id: "g1", name: "درام" },
          { id: "g2", name: "کمدی" },
          { id: "g3", name: "جنایی و معمایی" },
          { id: "g4", name: "وحشت" },
          { id: "g5", name: "علمی‌تخیلی" },
          { id: "g6", name: "اکشن و ماجرایی" },
          { id: "g7", name: "مستند" },
        ],
        products,
      },
    },
  };
}

/* ───────────── Style ───────────── */

const css = /* css */ `
@font-face { font-family: "Escape Lalezar"; src: url("/_assets/fonts/escape-lalezar.woff") format("woff"); font-display: swap; }
.pd { --bg: #0c0b10; --panel: #15131c; --panel2: #1d1a26; --line: rgb(255 255 255 / .08); --text: #f2eff7; --soft: #c9c3d6; --mute: #8f889e; --gold: #f4c45a; --coral: #ff6b4a; --rose: #ff4d7d;
  background: var(--bg); color: var(--text); font-family: Vazirmatn, Tahoma, sans-serif; min-height: 100%; }
.pd a { color: inherit; text-decoration: none; }
.pd img { display: block; max-width: 100%; }
.pd-wrap { width: min(1240px, 100% - 32px); margin-inline: auto; }
.pd-ico { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; flex: none; }
.pd-btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 11px 20px; border: 0; border-radius: 999px; background: linear-gradient(135deg, var(--coral), var(--rose)); color: #fff; font: inherit; font-weight: 800; font-size: 14.5px; cursor: pointer; box-shadow: 0 8px 22px rgb(255 77 125 / .25); white-space: nowrap; }
.pd-btn:hover { filter: brightness(1.08); }
.pd-btn.ghost { background: rgb(255 255 255 / .08); box-shadow: inset 0 0 0 1px rgb(255 255 255 / .18); }
.pd-btn .pd-ico { width: 17px; height: 17px; fill: currentColor; stroke: none; }
.pd-muted { color: var(--mute); font-size: 13.5px; }
.pd-empty { padding: 28px 0; color: var(--mute); text-align: center; }
.pd-act { display: contents; }

/* header */
.pd-top { position: sticky; top: 0; z-index: 20; background: rgb(12 11 16 / .88); backdrop-filter: blur(10px); border-bottom: 1px solid var(--line); }
.pd-top-in { display: flex; align-items: center; gap: 18px; height: 66px; }
.pd-logo { display: flex; align-items: center; gap: 8px; font-family: "Escape Lalezar", Vazirmatn, sans-serif; font-size: 28px; color: var(--gold) !important; }
.pd-logo-ico { width: 26px; height: 26px; fill: none; stroke: var(--coral); stroke-width: 1.8; }
.pd-nav { display: none; gap: 4px; }
.pd-nav a { padding: 8px 12px; border-radius: 10px; color: var(--soft); font-weight: 700; font-size: 14.5px; }
.pd-nav a[aria-current="page"], .pd-nav a:hover { color: #fff; background: rgb(255 255 255 / .06); }
.pd-find { flex: 1; display: none; align-items: center; max-width: 360px; margin-inline-start: auto; border-radius: 999px; background: var(--panel2); box-shadow: inset 0 0 0 1px var(--line); }
.pd-find input { flex: 1; min-width: 0; padding: 10px 16px; border: 0; background: none; color: var(--text); font: inherit; font-size: 14px; outline: none; }
.pd-find button { display: grid; place-items: center; width: 40px; height: 40px; border: 0; background: none; color: var(--soft); cursor: pointer; }
.pd-find.big { display: flex; max-width: 640px; margin: 0 auto 26px; }
.pd-find.big input { padding: 14px 20px; font-size: 16px; }
.pd-top-icon { position: relative; display: grid; place-items: center; width: 40px; height: 40px; border-radius: 12px; color: var(--soft); }
.pd-top-icon:first-of-type { margin-inline-start: auto; }
.pd-find + .pd-top-icon { margin-inline-start: 0; }
.pd-top-icon:hover { background: rgb(255 255 255 / .06); color: #fff; }
.pd-top-icon i { position: absolute; top: 3px; inset-inline-end: 2px; min-width: 17px; height: 17px; padding: 0 4px; border-radius: 9px; background: var(--coral); color: #fff; font-size: 10.5px; font-style: normal; font-weight: 800; line-height: 17px; text-align: center; }
.pd-tabs { display: flex; gap: 4px; overflow-x: auto; padding: 0 16px 10px; scrollbar-width: none; }
.pd-tabs a { flex: none; padding: 7px 14px; border-radius: 999px; background: var(--panel2); color: var(--soft); font-size: 13.5px; font-weight: 700; }
.pd-tabs a[aria-current="page"] { background: var(--coral); color: #fff; }
@media (min-width: 900px) {
  .pd-nav, .pd-find { display: flex; }
  .pd-tabs { display: none; }
}

/* sections */
.pd-sec { margin-top: 46px; }
.pd-inner { padding: 30px 0 50px; }
.pd-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; margin-bottom: 18px; }
.pd-head h2 { margin: 0; font-size: 23px; font-weight: 900; }
.pd-head h2::before { content: ""; display: inline-block; width: 6px; height: 20px; margin-inline-end: 10px; border-radius: 3px; background: linear-gradient(var(--coral), var(--rose)); vertical-align: -3px; }
.pd-head p { margin: 6px 0 0; color: var(--mute); font-size: 14px; }
.pd-more { display: inline-flex; align-items: center; gap: 4px; color: var(--gold) !important; font-weight: 700; font-size: 14px; white-space: nowrap; }
.pd-more .pd-ico { width: 16px; height: 16px; }
.pd-page-head { margin: 4px 0 24px; }
.pd-page-head h1 { margin: 0; font-size: clamp(26px, 4vw, 36px); font-weight: 900; }
.pd-page-head p { margin: 6px 0 0; color: var(--mute); }

/* cards */
.pd-row { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(150px, 1fr); gap: 16px; overflow-x: auto; padding-bottom: 8px; scroll-snap-type: x mandatory; scrollbar-width: thin; }
.pd-row > * { scroll-snap-align: start; }
@media (min-width: 1100px) { .pd-row { grid-auto-columns: calc((100% - 5 * 16px) / 6); } }
.pd-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 22px 16px; }
@media (min-width: 900px) { .pd-grid { grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); } }
.pd-card { position: relative; display: grid; gap: 8px; min-width: 0; }
.pd-poster { position: relative; display: block; aspect-ratio: 2 / 3; overflow: hidden; border-radius: 14px; background: var(--panel2); box-shadow: 0 10px 24px rgb(0 0 0 / .35); }
.pd-poster img { width: 100%; height: 100%; object-fit: cover; transition: transform .4s; }
.pd-card:hover .pd-poster img { transform: scale(1.05); }
.pd-noposter { display: grid; place-items: center; height: 100%; padding: 12px; color: var(--mute); text-align: center; }
.pd-card-scores { position: absolute; top: 8px; inset-inline-end: 8px; display: flex; flex-direction: column; gap: 6px; }
.pd-rank { position: absolute; top: 6px; inset-inline-start: 8px; font-style: normal; font-family: "Escape Lalezar", Vazirmatn, sans-serif; font-size: 44px; line-height: 1; color: #fff; text-shadow: 0 2px 14px rgb(0 0 0 / .9); }
.pd-badge { position: absolute; bottom: 10px; inset-inline-end: 10px; padding: 3px 10px; border-radius: 999px; background: var(--coral); color: #fff; font-style: normal; font-size: 12px; font-weight: 800; }
.pd-card-text { display: grid; gap: 2px; padding-inline-end: 34px; }
.pd-card-text b { display: block; overflow: hidden; font-size: 15px; white-space: nowrap; text-overflow: ellipsis; }
.pd-card-text small { color: var(--mute); font-size: 12.5px; }
.pd-card .pd-watch { position: absolute; bottom: 4px; inset-inline-end: 0; }
.pd-watch { display: inline-grid; place-items: center; width: 32px; height: 32px; border: 0; border-radius: 10px; background: rgb(255 255 255 / .06); color: var(--soft); cursor: pointer; }
.pd-watch:hover { color: #fff; background: rgb(255 255 255 / .12); }
.pd-watch.on { color: var(--gold); }
.pd-watch.on .pd-ico { fill: rgb(244 196 90 / .25); }
.pd-watch.wide { display: inline-flex; gap: 8px; width: auto; height: auto; padding: 11px 18px; border-radius: 999px; font: inherit; font-weight: 800; font-size: 14.5px; box-shadow: inset 0 0 0 1px rgb(255 255 255 / .18); }

/* score rings */
.pd-score { --c: var(--gold); position: relative; display: inline-grid; place-items: center; width: 52px; height: 52px; border-radius: 50%; background: conic-gradient(var(--c) var(--deg), rgb(255 255 255 / .12) 0); flex: none; }
.pd-score::before { content: ""; position: absolute; inset: 4px; border-radius: 50%; background: #121019; }
.pd-score b { position: relative; font-size: 16px; font-weight: 900; color: #fff; }
.pd-score.audience { --c: var(--coral); }
.pd-score.sm { width: 36px; height: 36px; }
.pd-score.sm::before { inset: 3px; }
.pd-score.sm b { font-size: 12px; }
.pd-score.empty { background: rgb(255 255 255 / .1); color: var(--mute); }

/* hero */
.pd-hero { position: relative; overflow: hidden; padding: 40px 0 26px; }
.pd-hero-bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: .55; }
.pd-hero::after { content: ""; position: absolute; inset: 0; background: linear-gradient(90deg, var(--bg) 0%, rgb(12 11 16 / .55) 50%, rgb(12 11 16 / .2) 100%), linear-gradient(0deg, var(--bg) 0%, transparent 45%); }
[dir="rtl"] .pd-hero::after { background: linear-gradient(270deg, var(--bg) 0%, rgb(12 11 16 / .55) 50%, rgb(12 11 16 / .2) 100%), linear-gradient(0deg, var(--bg) 0%, transparent 45%); }
.pd-hero-in { position: relative; z-index: 1; display: grid; gap: 26px; align-items: center; }
.pd-hero-text { display: grid; gap: 14px; justify-items: start; }
.pd-kicker { display: inline-flex; align-items: center; gap: 6px; padding: 5px 12px; border-radius: 999px; background: rgb(244 196 90 / .14); color: var(--gold); font-weight: 800; font-size: 13px; }
.pd-kicker .pd-ico { width: 15px; height: 15px; fill: currentColor; stroke: none; }
.pd-hero h1 { margin: 0; font-family: "Escape Lalezar", Vazirmatn, sans-serif; font-weight: 400; font-size: clamp(44px, 8vw, 86px); line-height: 1.05; }
.pd-meta { margin: 0; color: var(--soft); font-size: 14.5px; }
.pd-hero blockquote { margin: 0; max-width: 560px; color: #fff; font-size: clamp(16px, 2vw, 19px); line-height: 1.9; }
.pd-hero-scores { display: flex; flex-wrap: wrap; gap: 20px; }
.pd-hero-scores > span { display: inline-flex; align-items: center; gap: 10px; color: var(--soft); font-size: 14px; font-weight: 700; }
.pd-hero-do { display: flex; flex-wrap: wrap; gap: 10px; }
.pd-hero-poster { display: none; }
.pd-hero-next { position: relative; z-index: 1; display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 10px; margin-top: 28px; }
.pd-hero-next > small { grid-column: 1 / -1; color: var(--mute); font-weight: 700; }
/* English hero carousel */
.pd-hero-car { padding: 0 0 26px; }
.pd-hero-car::after { display: none; }
.pd-slides { display: grid; }
.pd-slide { grid-area: 1 / 1; position: relative; overflow: hidden; padding: 70px 0 40px; opacity: 0; visibility: hidden; animation: pd-car linear infinite backwards; }
.pd-slide .pd-hero-bg { opacity: .6; animation: pd-kb linear infinite backwards; }
.pd-slide::after { content: ""; position: absolute; inset: 0; background: linear-gradient(90deg, var(--bg) 0%, rgb(12 11 16 / .6) 45%, rgb(12 11 16 / .15) 100%), linear-gradient(0deg, var(--bg) 0%, transparent 40%); }
.pd-slide .pd-hero-in { position: relative; z-index: 1; }
.pd-hero-car h1 { font-family: Inter, system-ui, sans-serif; font-weight: 800; letter-spacing: -.03em; font-size: clamp(44px, 7vw, 92px); }
.pd-car-strip { position: relative; z-index: 2; display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 12px; margin-top: -10px; }
.pd-car-thumb { position: relative; display: flex; align-items: center; gap: 10px; padding: 8px; border-radius: 14px; overflow: hidden; background: rgb(255 255 255 / .05); border: 1px solid rgb(255 255 255 / .08); color: #fff; text-decoration: none; transition: background .2s, transform .2s; }
.pd-car-thumb:hover { background: rgb(255 255 255 / .1); transform: translateY(-2px); }
.pd-car-thumb img { width: 44px; height: 64px; border-radius: 8px; object-fit: cover; flex: none; }
.pd-car-thumb span { display: grid; gap: 3px; min-width: 0; }
.pd-car-thumb b { overflow: hidden; font-size: 13px; text-overflow: ellipsis; white-space: nowrap; }
.pd-car-thumb small { color: var(--mute); font-size: 11.5px; }
.pd-car-thumb i { position: absolute; left: 0; right: 0; bottom: 0; height: 3px; background: var(--coral); transform-origin: left; transform: scaleX(0); animation: pd-bar linear infinite backwards; }
@media (prefers-reduced-motion: reduce) { .pd-slide, .pd-slide .pd-hero-bg, .pd-car-thumb i { animation: none; } .pd-slide:first-child { opacity: 1; visibility: visible; } }

.pd-next { display: flex; align-items: center; gap: 10px; padding: 8px; border-radius: 14px; background: rgb(21 19 28 / .8); box-shadow: inset 0 0 0 1px var(--line); }
.pd-next:hover { background: var(--panel2); }
.pd-next img { width: 44px; height: 64px; border-radius: 8px; object-fit: cover; }
.pd-next > span:not(.pd-score) { flex: 1; display: grid; min-width: 0; }
.pd-next b { overflow: hidden; font-size: 14px; white-space: nowrap; text-overflow: ellipsis; }
.pd-next small { color: var(--mute); }
@media (min-width: 900px) {
  .pd-hero { padding: 70px 0 34px; }
  .pd-hero-in { grid-template-columns: 1fr 280px; }
  .pd-hero-poster { display: block; border-radius: 18px; overflow: hidden; box-shadow: 0 24px 60px rgb(0 0 0 / .6), 0 0 0 1px rgb(255 255 255 / .1); transform: rotate(-2deg); }
}

/* genres */
.pd-genres { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 12px; }
.pd-genre { position: relative; display: grid; align-content: end; gap: 2px; min-height: 110px; padding: 14px; overflow: hidden; border-radius: 16px; background: var(--panel2); isolation: isolate; }
.pd-genre img { position: absolute; inset: 0; z-index: -2; width: 100%; height: 100%; object-fit: cover; opacity: .45; transition: transform .4s, opacity .3s; }
.pd-genre::before { content: ""; position: absolute; inset: 0; z-index: -1; background: linear-gradient(160deg, var(--g1), transparent 70%); opacity: .75; }
.pd-genre:hover img { transform: scale(1.06); opacity: .6; }
.pd-genre b { font-size: 17px; font-weight: 900; }
.pd-genre small { color: var(--soft); }
.pd-genre.g0 { --g1: #ff6b4a; } .pd-genre.g1 { --g1: #7b61ff; } .pd-genre.g2 { --g1: #19c3a6; } .pd-genre.g3 { --g1: #ff4d7d; } .pd-genre.g4 { --g1: #f4c45a; } .pd-genre.g5 { --g1: #4aa8ff; }

/* critic's quote band, numbers, audience voices */
.pd-quote { position: relative; margin-top: 56px; padding: 70px 0; overflow: hidden; isolation: isolate; }
.pd-quote img { position: absolute; inset: 0; z-index: -2; width: 100%; height: 100%; object-fit: cover; opacity: .35; }
.pd-quote::before { content: ""; position: absolute; inset: 0; z-index: -1; background: radial-gradient(80% 120% at 50% 50%, rgb(12 11 16 / .5), var(--bg)); }
.pd-quote-in { display: grid; justify-items: center; gap: 16px; text-align: center; }
.pd-quote-ico { width: 46px; height: 46px; fill: var(--gold); stroke: none; opacity: .9; }
.pd-quote blockquote { margin: 0; max-width: 820px; font-size: clamp(20px, 3vw, 30px); font-weight: 800; line-height: 1.7; }
.pd-quote a { display: inline-flex; align-items: center; gap: 4px; color: var(--gold) !important; font-weight: 700; }
.pd-stats { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; margin-top: 46px; }
.pd-stats > div { display: grid; gap: 4px; padding: 20px; border-radius: 16px; background: var(--panel); box-shadow: inset 0 0 0 1px var(--line); text-align: center; }
.pd-stats b { font-size: 28px; font-weight: 900; background: linear-gradient(135deg, var(--gold), var(--coral)); -webkit-background-clip: text; background-clip: text; color: transparent; }
.pd-stats small { color: var(--mute); }
@media (min-width: 760px) { .pd-stats { grid-template-columns: repeat(4, 1fr); } }
.pd-voices { display: grid; gap: 14px; }
@media (min-width: 760px) { .pd-voices { grid-template-columns: repeat(3, 1fr); } }
.pd-voices figure { display: grid; gap: 10px; margin: 0; padding: 20px; border-radius: 18px; background: var(--panel); box-shadow: inset 0 0 0 1px var(--line); }
.pd-voices blockquote { margin: 0; color: var(--soft); line-height: 1.9; }
.pd-voices figcaption { display: grid; }
.pd-voices figcaption small { color: var(--mute); }
.pd-stars { color: var(--gold); letter-spacing: 2px; }
.pd-stars i { font-style: normal; color: rgb(255 255 255 / .18); }

/* posts */
.pd-posts { display: grid; gap: 16px; }
@media (min-width: 760px) { .pd-posts { grid-template-columns: repeat(3, 1fr); } }
.pd-post { display: grid; overflow: hidden; border-radius: 18px; background: var(--panel); box-shadow: inset 0 0 0 1px var(--line); }
.pd-post img { width: 100%; aspect-ratio: 16 / 9; object-fit: cover; }
.pd-post > span { display: grid; gap: 6px; padding: 14px 16px 18px; }
.pd-post em { justify-self: start; padding: 2px 10px; border-radius: 999px; background: rgb(255 107 74 / .15); color: var(--coral); font-style: normal; font-size: 12px; font-weight: 800; }
.pd-post b { font-size: 16.5px; line-height: 1.7; }
.pd-post small { color: var(--mute); }

/* films page */
.pd-filters { display: flex; flex-wrap: wrap; align-items: end; gap: 12px; padding: 16px; margin-bottom: 14px; border-radius: 18px; background: var(--panel); box-shadow: inset 0 0 0 1px var(--line); }
.pd-filters label { display: grid; gap: 6px; flex: 1 1 140px; color: var(--mute); font-size: 13px; font-weight: 700; }
.pd-filters select { padding: 10px 12px; border: 0; border-radius: 12px; background: var(--panel2); color: var(--text); font: inherit; font-size: 14px; box-shadow: inset 0 0 0 1px var(--line); }
.pd-clear { align-self: center; color: var(--coral) !important; font-size: 13.5px; font-weight: 700; }
.pd-chips { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 22px; }
.pd-chips a { padding: 6px 14px; border-radius: 999px; background: var(--panel2); color: var(--soft); font-size: 13.5px; font-weight: 700; }
.pd-chips a:hover { color: #fff; box-shadow: inset 0 0 0 1px var(--coral); }

/* film page */
.pd-film-top { position: relative; overflow: hidden; padding: 34px 0 30px; isolation: isolate; }
.pd-film-bg { position: absolute; inset: 0; z-index: -2; width: 100%; height: 100%; object-fit: cover; opacity: .4; filter: blur(2px); transform: scale(1.04); }
.pd-film-top::after { content: ""; position: absolute; inset: 0; z-index: -1; background: linear-gradient(0deg, var(--bg) 2%, rgb(12 11 16 / .6) 60%, rgb(12 11 16 / .4)); }
.pd-film-in { display: grid; gap: 22px; }
.pd-film-poster { width: min(240px, 60%); border-radius: 16px; overflow: hidden; box-shadow: 0 22px 50px rgb(0 0 0 / .6), 0 0 0 1px rgb(255 255 255 / .1); }
.pd-film-poster img { width: 100%; }
.pd-film-text { display: grid; gap: 14px; align-content: start; }
.pd-film-text h1 { margin: 0; font-family: "Escape Lalezar", Vazirmatn, sans-serif; font-weight: 400; font-size: clamp(40px, 6vw, 66px); line-height: 1.1; }
.pd-trail { display: flex; flex-wrap: wrap; gap: 8px; color: var(--mute); font-size: 13.5px; }
.pd-trail a:hover { color: var(--gold); }
.pd-film-scores { display: flex; flex-wrap: wrap; gap: 14px; }
.pd-film-scores > div { display: flex; align-items: center; gap: 12px; padding: 10px 16px 10px 12px; border-radius: 16px; background: rgb(21 19 28 / .75); box-shadow: inset 0 0 0 1px var(--line); }
.pd-film-scores span { display: grid; }
.pd-film-scores small { color: var(--mute); font-size: 12.5px; }
.pd-film-quote { margin: 0; max-width: 640px; padding-inline-start: 14px; border-inline-start: 3px solid var(--gold); color: #fff; font-size: 17px; line-height: 1.9; }
@media (min-width: 800px) {
  .pd-film-top { padding: 54px 0 40px; }
  .pd-film-in { grid-template-columns: 260px 1fr; gap: 36px; align-items: end; }
  .pd-film-poster { width: 100%; }
}
.pd-film-body { display: grid; gap: 18px; margin-top: 10px; }
@media (min-width: 980px) { .pd-film-body { grid-template-columns: 1fr 340px; align-items: start; } }
.pd-film-main, .pd-film-side { display: grid; gap: 18px; min-width: 0; }
.pd-box { padding: 20px; border-radius: 20px; background: var(--panel); box-shadow: inset 0 0 0 1px var(--line); }
.pd-box h2 { margin: 0 0 14px; font-size: 19px; font-weight: 900; }
.pd-box h2 small { color: var(--mute); font-weight: 400; }
.pd-box h3 { margin: 18px 0 10px; font-size: 15px; }
.pd-box > p { margin: 0 0 12px; color: var(--soft); line-height: 2; }
.pd-stills { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 10px; }
.pd-stills img { width: 100%; aspect-ratio: 16 / 9; object-fit: cover; border-radius: 12px; }
.pd-facts { display: grid; gap: 0; margin: 0; }
.pd-facts div { display: flex; justify-content: space-between; gap: 10px; padding: 10px 0; border-bottom: 1px dashed var(--line); }
.pd-facts dt { color: var(--mute); }
.pd-facts dd { margin: 0; font-weight: 700; text-align: end; }
.pd-cast { display: grid; gap: 8px; margin: 0; padding: 0; list-style: none; }
.pd-cast li { display: flex; align-items: center; gap: 10px; }
.pd-av { display: grid; place-items: center; width: 34px; height: 34px; flex: none; border-radius: 50%; background: linear-gradient(135deg, #3b2f5c, #5a2f4a); color: #fff; font-weight: 800; }
.pd-where { display: grid; gap: 8px; }
.pd-where a { display: flex; align-items: center; gap: 10px; padding: 12px 14px; border-radius: 14px; background: var(--panel2); font-weight: 700; }
.pd-where a:hover { box-shadow: inset 0 0 0 1px var(--gold); }
.pd-audience { display: grid; gap: 16px; margin-bottom: 18px; padding: 16px; border-radius: 16px; background: var(--panel2); }
@media (min-width: 600px) { .pd-audience { grid-template-columns: 140px 1fr; align-items: center; } }
.pd-audience-big { display: grid; justify-items: center; }
.pd-audience-big b { font-size: 44px; font-weight: 900; color: var(--coral); line-height: 1.1; }
.pd-audience-big small { color: var(--mute); }
.pd-bars { display: grid; gap: 6px; }
.pd-bars > div { display: grid; grid-template-columns: 40px 1fr 30px; align-items: center; gap: 10px; font-size: 13px; color: var(--soft); }
.pd-bars i { height: 8px; border-radius: 4px; background: rgb(255 255 255 / .08); overflow: hidden; }
.pd-bars i b { display: block; height: 100%; border-radius: 4px; background: linear-gradient(90deg, var(--gold), var(--coral)); }
.pd-reviews { display: grid; gap: 12px; }
.pd-review { padding: 14px 16px; border-radius: 16px; background: var(--panel2); }
.pd-review header { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 10px; margin-bottom: 8px; }
.pd-review header small { margin-inline-start: auto; color: var(--mute); font-size: 12.5px; }
.pd-review p { margin: 0; color: var(--soft); line-height: 1.9; }
.pd-reply { margin-top: 10px !important; padding: 10px 12px; border-radius: 12px; background: rgb(244 196 90 / .08); border-inline-start: 3px solid var(--gold); }
.pd-reply b { color: var(--gold); }
.pd-review-form { display: grid; gap: 12px; margin-top: 18px; padding-top: 18px; border-top: 1px solid var(--line); }
.pd-review-form h3 { margin: 0; }
.pd-two { display: grid; gap: 12px; }
@media (min-width: 600px) { .pd-two { grid-template-columns: 1fr 1fr; } }
.pd-review-form label, .pd-form label { display: grid; gap: 6px; color: var(--mute); font-size: 13px; font-weight: 700; }
.pd-review-form input, .pd-review-form textarea, .pd-form input, .pd-form textarea { width: 100%; box-sizing: border-box; padding: 12px 14px; border: 0; border-radius: 12px; background: var(--panel2); color: var(--text); font: inherit; font-size: 14.5px; box-shadow: inset 0 0 0 1px var(--line); }
.pd-review-form textarea, .pd-form textarea { resize: vertical; }
.pd-review-form > .pd-btn { justify-self: start; }
.pd-rate { display: flex; flex-direction: row-reverse; justify-content: flex-end; gap: 2px; margin: 0; padding: 0; border: 0; }
.pd-rate legend { float: right; margin-inline-end: 10px; color: var(--mute); font-size: 13px; font-weight: 700; }
.pd-rate label { cursor: pointer; font-size: 28px; line-height: 1; color: rgb(255 255 255 / .2); }
.pd-rate input { position: absolute; opacity: 0; pointer-events: none; }
.pd-rate label:has(input:checked), .pd-rate label:has(input:checked) ~ label, .pd-rate label:hover, .pd-rate label:hover ~ label { color: var(--gold); }

/* top list */
.pd-top-list { display: grid; gap: 12px; margin: 0; padding: 0; list-style: none; }
.pd-top-list li { position: relative; display: grid; grid-template-columns: auto 64px 1fr auto; align-items: center; gap: 14px; padding: 12px 14px; border-radius: 18px; background: var(--panel); box-shadow: inset 0 0 0 1px var(--line); }
.pd-top-list li:nth-child(-n + 3) { box-shadow: inset 0 0 0 1px rgb(244 196 90 / .35); }
.pd-top-n { width: 34px; font-style: normal; font-family: "Escape Lalezar", Vazirmatn, sans-serif; font-size: 32px; color: var(--gold); text-align: center; }
.pd-top-pic img { width: 64px; height: 96px; border-radius: 10px; object-fit: cover; }
.pd-top-text { display: grid; gap: 3px; min-width: 0; }
.pd-top-text b { font-size: 17px; }
.pd-top-text small { color: var(--mute); }
.pd-top-text p { display: none; margin: 4px 0 0; color: var(--soft); font-size: 14px; }
.pd-top-scores { display: flex; gap: 8px; }
.pd-top-list .pd-watch { position: absolute; top: 10px; inset-inline-end: 10px; display: none; }
@media (min-width: 760px) {
  .pd-top-list li { grid-template-columns: auto 80px 1fr auto 40px; }
  .pd-top-pic img { width: 80px; height: 120px; }
  .pd-top-text p { display: block; }
  .pd-top-list .pd-watch { position: static; display: inline-grid; }
}
@media (max-width: 520px) { .pd-top-scores .pd-score.audience { display: none; } }

/* watchlist, article, contact */
.pd-empty-box { display: grid; justify-items: center; gap: 12px; padding: 40px 16px; border-radius: 20px; background: var(--panel); text-align: center; color: var(--soft); }
.pd-empty-box > .pd-ico { width: 44px; height: 44px; color: var(--gold); }
.pd-article { max-width: 820px; }
.pd-article h1 { margin: 12px 0 8px; font-size: clamp(26px, 4vw, 38px); font-weight: 900; line-height: 1.5; }
.pd-article-pic { width: 100%; margin: 20px 0; border-radius: 20px; }
.pd-article-body p { margin: 0 0 16px; color: var(--soft); font-size: 16.5px; line-height: 2.1; }
.pd-contact { display: grid; gap: 18px; }
@media (min-width: 900px) { .pd-contact { grid-template-columns: 1fr 340px; align-items: start; } }
.pd-form { display: grid; gap: 12px; }
@media (min-width: 600px) { .pd-form { grid-template-columns: 1fr 1fr; } .pd-form .full { grid-column: 1 / -1; } }
.pd-form .pd-btn { justify-self: start; }
.pd-contact-side p { margin: 0 0 10px; color: var(--soft); }
.pd-contact-side a { color: var(--gold) !important; }

/* account and info pages: the shared shop pieces on dark */
.pd-light .sk-card, .pd-light .sk-account form, .pd-light .sk-form { background: var(--panel); color: var(--text); }
.pd-light input, .pd-light textarea, .pd-light select { background: var(--panel2); color: var(--text); border-color: var(--line); }
.pd-light .sk-btn { background: linear-gradient(135deg, var(--coral), var(--rose)); border: 0; color: #fff; }

/* footer */
.pd-foot { margin-top: 70px; border-top: 1px solid var(--line); background: #09080c; }
.pd-news { display: grid; gap: 16px; align-items: center; padding: 30px 0; border-bottom: 1px solid var(--line); }
.pd-news h3 { margin: 0 0 6px; font-size: 21px; font-weight: 900; }
.pd-news p { margin: 0; color: var(--mute); }
.pd-news-form { display: flex; gap: 8px; }
.pd-news-form input { flex: 1; min-width: 0; padding: 12px 16px; border: 0; border-radius: 999px; background: var(--panel2); color: var(--text); font: inherit; box-shadow: inset 0 0 0 1px var(--line); }
@media (min-width: 800px) { .pd-news { grid-template-columns: 1fr 420px; } }
.pd-foot-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; padding: 34px 0; }
.pd-foot-cols > div { display: grid; align-content: start; gap: 8px; }
.pd-foot-cols h4 { margin: 0 0 4px; font-size: 15px; }
.pd-foot-cols a { color: var(--mute); font-size: 14px; }
.pd-foot-cols a:hover { color: var(--gold); }
.pd-foot-about { grid-column: 1 / -1; }
.pd-foot-about p { margin: 0; color: var(--mute); line-height: 1.9; font-size: 14px; }
@media (min-width: 800px) { .pd-foot-cols { grid-template-columns: 2fr 1fr 1fr 1fr; } .pd-foot-about { grid-column: auto; } }
.pd-socials { display: flex; gap: 8px; }
.pd-copy { margin: 0 auto; padding: 16px 0 22px; border-top: 1px solid var(--line); color: var(--mute); font-size: 12.5px; }
`;
