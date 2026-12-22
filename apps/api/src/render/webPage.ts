// The pages of site4site itself (the web app), as sent to the browser: the built index.html with each
// page's own title, description, canonical address, share tags and structured data written in, and the
// page's text in a <noscript> block. The app still draws the page in the browser; this is what search
// engines and link previews (Telegram, WhatsApp, Instagram) read without running it.
//
// What is a public page, an app page (sent as it is, but kept out of search results) or not a page at all
// (404) is decided here too, along with robots.txt and the sitemap of the main site.

import {
  PAGE_META,
  PUBLIC_PAGE_PATHS,
  NO_CONTACT,
  type Site4siteContact,
  SITE4SITE_DEPOSIT_PERCENT,
  SITE4SITE_PACKAGES,
  parseBlogBody,
  type PublicPagePath,
} from "@rb/schema";
import { escapeHtml, jsonForScript } from "./sitePage";

export type BlogCardData = { slug: string; title: string; summary: string; coverUrl: string | null; publishedAt: Date | null; updatedAt?: Date };
export type BlogPostData = BlogCardData & { body: string };

/** What the server knows about the address asked for. */
export type WebRoute =
  | { kind: "public"; path: PublicPagePath }
  | { kind: "post"; slug: string }
  | { kind: "app" }
  | { kind: "missing" };

/** Pages of the app that only make sense to a signed-in visitor or in the middle of a task. */
const APP_PAGES = /^\/(login|dashboard|products|account(\/(orders|tickets|profile))?|payment\/result|soon\/[^/]+|admin(\/.*)?|resume(\/.*)?|resumes\/.+)$/;

/** The kind of page at a path (without the query). */
export function classify(rawPath: string): WebRoute {
  let path: string;
  try {
    path = decodeURIComponent(rawPath);
  } catch {
    return { kind: "missing" };
  }
  path = path.replace(/\/+$/, "") || "/";
  if ((PUBLIC_PAGE_PATHS as readonly string[]).includes(path)) return { kind: "public", path: path as PublicPagePath };
  const post = /^\/blog\/([^/]+)$/.exec(path);
  if (post) return { kind: "post", slug: post[1]! };
  if (APP_PAGES.test(path)) return { kind: "app" };
  return { kind: "missing" };
}

/** The address of a page on the main site: no trailing slash except for the home page; Persian slugs encoded. */
export function pageUrl(base: string, path: string): string {
  return base + (path === "/" ? "/" : path.split("/").map((s) => encodeURIComponent(s)).join("/"));
}

/* ───────────── Text of the pages ───────────── */

const NAV: [string, string][] = [
  ["/", "صفحه‌ی اصلی"],
  ["/templates", "قالب‌ها"],
  ["/pricing", "تعرفه‌ها"],
  ["/about", "درباره‌ی ما"],
  ["/blog", "بلاگ"],
  ["/contact", "تماس با ما"],
  ["/support", "پشتیبانی"],
  ["/terms", "قوانین و بازگشت وجه"],
];

const fa = (n: number) => n.toLocaleString("fa-IR");
const p = (text: string) => `<p>${escapeHtml(text)}</p>`;
const ul = (items: string[]) => `<ul>${items.map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul>`;
const link = (href: string, text: string) => `<a href="${escapeHtml(href)}">${escapeHtml(text)}</a>`;

function contactItems(c: Site4siteContact): string[] {
  return [
    c.phone && `<li>تلفن و واتس‌اپ: <a href="tel:+98${c.phone.replace(/^0/, "")}">${escapeHtml(c.phone)}</a></li>`,
    c.telegram && `<li>تلگرام: <a href="https://t.me/${escapeHtml(c.telegram)}">@${escapeHtml(c.telegram)}</a></li>`,
    c.instagram && `<li>اینستاگرام: <a href="https://instagram.com/${escapeHtml(c.instagram)}">${escapeHtml(c.instagram)}</a></li>`,
  ].filter((x): x is string => Boolean(x));
}

const STEPS = [
  "قالب و بسته: قالب را امتحان کنید، سفارش دهید و بسته را انتخاب کنید.",
  `تماس و بیعانه: قیمت نهایی را تلفنی مشخص می‌کنیم و ${fa(SITE4SITE_DEPOSIT_PERCENT)} درصد آن را به‌عنوان بیعانه می‌پردازید.`,
  "ساخت: سایت را با محتوای شما می‌سازیم؛ پیشرفت کار را در داشبوردتان می‌بینید.",
  "بررسی سایت آماده: سایت کامل را روی آدرس پیش‌نمایش می‌بینید، قبل از اینکه منتشر شود.",
  "تأیید و انتشار: تأیید کردید، باقی مبلغ را می‌پردازید و سایت منتشر می‌شود. نپسندیدید، بیعانه برمی‌گردد.",
];

const packageLines = () =>
  SITE4SITE_PACKAGES.map((k) => `بسته‌ی ${k.name}: از ${fa(k.from)} میلیون تومان، با ${fa(k.supportMonths)} ماه پشتیبانی`);

/** "More than N templates", N rounded down to a multiple of 5, so the claim stays true as templates come and go. */
const moreThan = (count: number) => `بیش از ${fa(Math.max(5, Math.floor((count - 1) / 5) * 5))}`;

/** The text of each public page (Persian, the site's default language). */
function pageBody(path: PublicPagePath, ctx: { templates: string[]; posts: BlogCardData[]; contact?: Site4siteContact }): string {
  const m = PAGE_META[path].fa;
  switch (path) {
    case "/":
      return [
        `<h1>طراحی سایت آماده با پنل مدیریت؛ پیش از سفارش امتحانش کنید</h1>`,
        p(m.description),
        ul([
          `${moreThan(ctx.templates.length)} قالب آماده برای کسب‌وکارهای مختلف`,
          "امتحان رایگان هر قالب، بدون ثبت‌نام: متن و عکس را همان‌جا عوض کنید",
          "پنل مدیریت کامل: محصولات، سفارش‌ها، نوبت‌ها، بلاگ و سئو",
          "فروشگاه اینترنتی و نوبت‌دهی آنلاین",
          "شخصی‌سازی رنگ، متن، تصاویر و بخش‌ها؛ یا طراحی اختصاصی",
          "دیدن سایت کامل پیش از انتشار و بازگشت بیعانه اگر نپسندید",
        ]),
        `<h2>قالب‌ها</h2>`,
        ul(ctx.templates),
        p("سفارش از همین سایت یا دایرکت اینستاگرام."),
      ].join("");
    case "/templates":
      return [`<h1>قالب‌های آماده سایت</h1>`, p(m.description), ul(ctx.templates), p("هر قالب با رنگ، محتوا و چیدمان دلخواه شما تنظیم می‌شود؛ یا طرح خودتان را بفرستید تا اختصاصی بسازیم.")].join("");
    case "/pricing":
      return [
        `<h1>تعرفه طراحی سایت</h1>`,
        p("سایت در هر سه بسته یکی است؛ فرقشان فقط مدت پشتیبانی است. پشتیبانی شامل اصلاح و تغییرات، رفع اشکال، پاسخ به سؤال‌ها و آموزش کار با پنل است، بدون محدودیت تعداد."),
        ul(packageLines()),
        `<h2>از سفارش تا انتشار</h2>`,
        `<ol>${STEPS.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}</ol>`,
        p("سایت آماده را نپسندیدید؟ بیعانه برمی‌گردد. قبل از انتشار، سایت کامل را می‌بینید و تصمیم با شماست."),
      ].join("");
    case "/about":
      return [
        `<h1>درباره‌ی site4site</h1>`,
        p("چند برنامه‌نویس و طراح که شب‌ها هم چراغشان روشن است. سایت آماده با پنل مدیریت برای کسب‌وکارها می‌سازیم."),
        ul([
          `${moreThan(ctx.templates.length)} قالب آماده`,
          "امتحان قالب با پنل، رایگان و بدون ثبت‌نام",
          `تا ${fa(Math.max(...SITE4SITE_PACKAGES.map((k) => k.supportMonths)))} ماه پشتیبانی بعد از تحویل`,
          "قبل از خرید، یک روز صاحب سایت باشید",
        ]),
      ].join("");
    case "/blog":
      return [
        `<h1>بلاگ site4site</h1>`,
        p(m.description),
        ctx.posts.length
          ? `<ul>${ctx.posts.map((x) => `<li>${link(`/blog/${encodeURIComponent(x.slug)}`, x.title)}: ${escapeHtml(x.summary)}</li>`).join("")}</ul>`
          : "",
      ].join("");
    case "/contact":
      return [
        `<h1>تماس با site4site</h1>`,
        p("هر راهی که برایتان راحت‌تر است؛ ما همین‌جا هستیم."),
        `<ul>${contactItems(ctx.contact ?? NO_CONTACT).join("")}</ul>`,
        p("قالب اختصاصی می‌خواهید؟ طرح یا سایتی که می‌پسندید را بفرستید؛ با هم بررسی‌اش می‌کنیم و برایتان می‌سازیم."),
        p("پیگیری سفارش یا مشکل فنی دارید؟ از بخش پشتیبانی تیکت بفرستید؛ پاسخ ما در حسابتان می‌ماند."),
      ].join("");
    case "/support":
      return [`<h1>پشتیبانی site4site</h1>`, p(m.description), p("برای فرستادن تیکت وارد حسابتان شوید.")].join("");
    case "/terms":
      return [
        `<h1>قوانین و بازگشت وجه</h1>`,
        p("ساده و روشن: چطور سفارش می‌دهید، چطور پرداخت می‌کنید و اگر نپسندید چه می‌شود."),
        `<h2>سفارش و پرداخت</h2>`,
        ul([
          `با دریافت بیعانه (${fa(SITE4SITE_DEPOSIT_PERCENT)} درصد) سفارش تأیید می‌شود و ساخت شروع می‌شود.`,
          "باقی مبلغ را وقتی می‌پردازید که سایت آماده را دیده و تأیید کرده‌اید.",
        ]),
        `<h2>بررسی سایت آماده و بازگشت بیعانه</h2>`,
        ul([
          "اگر سایت را نپسندید، در داشبورد «نپسندیدم» را می‌زنید و کل بیعانه را برمی‌گردانیم؛ بدون کسر هزینه.",
          "بیعانه حداکثر ظرف ۳ روز کاری به همان کارتی که از آن واریز کرده‌اید برگردانده می‌شود.",
          "اگر پیش از شروع ساخت از سفارش منصرف شوید، کل بیعانه برمی‌گردد.",
        ]),
        `<h2>محتوا و اطلاعات شما</h2>`,
        p("متن‌ها، عکس‌ها و نام تجاری‌ای که برای سایت می‌دهید باید مال خودتان باشد یا اجازه‌ی استفاده‌اش را داشته باشید."),
      ].join("");
  }
}

function postBody(post: BlogPostData): string {
  const blocks = parseBlogBody(post.body)
    .map((b) => {
      switch (b.kind) {
        case "h2":
        case "h3":
          return `<${b.kind} id="${b.id}">${escapeHtml(b.text)}</${b.kind}>`;
        case "quote":
          return `<blockquote>${escapeHtml(b.text)}</blockquote>`;
        case "ul":
        case "ol":
          return `<${b.kind}>${b.items.map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</${b.kind}>`;
        default:
          return p(b.text);
      }
    })
    .join("");
  const date = post.publishedAt ? `<p><time datetime="${post.publishedAt.toISOString()}">${escapeHtml(new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium" }).format(post.publishedAt))}</time></p>` : "";
  return `<article><h1>${escapeHtml(post.title)}</h1>${date}${p(post.summary)}${blocks}</article><p>${link("/blog", "همه‌ی نوشته‌های بلاگ")}</p>`;
}

/* ───────────── The page ───────────── */

export type WebPageInput = {
  /** The built index.html of the web app. */
  shell: string;
  /** The site's address, e.g. "https://site4site.ir" (no trailing slash). */
  base: string;
  route: WebRoute;
  templates: string[];
  posts: BlogCardData[];
  /** The post, for a post route (undefined: not found). */
  post?: BlogPostData;
  /** How to reach site4site, from the server's env file (empty when not set). */
  contact?: Site4siteContact;
};

/** The page to send and its status. */
export function renderWebPage(input: WebPageInput): { status: number; html: string } {
  const { base, route } = input;
  const contact = input.contact ?? NO_CONTACT;
  // the web app reads the contact details from here (they are not in its code)
  const shell = withHead(input.shell, [`<script>window.__S4S_CONTACT__=${jsonForScript(contact)}</script>`]);
  const logo = `${base}/icon-512.png`;
  const image = `${base}/og.jpg`;

  if (route.kind === "app") return { status: 200, html: withHead(shell, [`<meta name="robots" content="noindex">`]) };
  if (route.kind === "missing" || (route.kind === "post" && !input.post)) {
    return { status: 404, html: withHead(shell, [`<title>صفحه پیدا نشد | site4site</title>`, `<meta name="robots" content="noindex">`], true) };
  }

  let title: string, description: string, path: string, body: string, type = "website", img = image;
  const ld: object[] = [];
  if (route.kind === "post") {
    const post = input.post!;
    title = `${post.title} | بلاگ site4site`;
    description = post.summary;
    path = `/blog/${post.slug}`;
    body = postBody(post);
    type = "article";
    if (post.coverUrl) img = new URL(post.coverUrl, base + "/").href;
    ld.push({
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: post.title,
      description: post.summary,
      image: img,
      ...(post.publishedAt ? { datePublished: post.publishedAt.toISOString() } : {}),
      ...(post.updatedAt ? { dateModified: post.updatedAt.toISOString() } : {}),
      mainEntityOfPage: pageUrl(base, path),
      inLanguage: "fa",
      author: { "@type": "Organization", name: "site4site", url: base + "/" },
      publisher: { "@type": "Organization", name: "site4site", logo: { "@type": "ImageObject", url: logo } },
    });
    ld.push(breadcrumbs(base, [["/blog", "بلاگ"], [path, post.title]]));
  } else {
    ({ title, description } = PAGE_META[route.path].fa);
    path = route.path;
    body = pageBody(route.path, input);
    if (path === "/") {
      const c = contact;
      ld.push({
        "@context": "https://schema.org",
        "@type": "Organization",
        name: "site4site",
        url: base + "/",
        logo,
        description,
        sameAs: [c.instagram && `https://instagram.com/${c.instagram}`, c.telegram && `https://t.me/${c.telegram}`].filter(Boolean),
        ...(c.phone ? { contactPoint: { "@type": "ContactPoint", telephone: `+98${c.phone.replace(/^0/, "")}`, contactType: "customer service", availableLanguage: ["fa", "en"] } } : {}),
      });
      ld.push({ "@context": "https://schema.org", "@type": "WebSite", name: "site4site", url: base + "/", inLanguage: "fa" });
    } else {
      ld.push(breadcrumbs(base, [[path, NAV.find(([h]) => h === path)?.[1] ?? title]]));
    }
  }

  const url = pageUrl(base, path);
  const head = [
    `<title>${escapeHtml(title)}</title>`,
    `<meta name="description" content="${escapeHtml(description)}">`,
    `<link rel="canonical" href="${escapeHtml(url)}">`,
    `<meta property="og:type" content="${type}">`,
    `<meta property="og:site_name" content="site4site">`,
    `<meta property="og:locale" content="fa_IR">`,
    `<meta property="og:title" content="${escapeHtml(title)}">`,
    `<meta property="og:description" content="${escapeHtml(description)}">`,
    `<meta property="og:url" content="${escapeHtml(url)}">`,
    `<meta property="og:image" content="${escapeHtml(img)}">`,
    ...(img === image ? [`<meta property="og:image:width" content="1200">`, `<meta property="og:image:height" content="630">`] : []),
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:image" content="${escapeHtml(img)}">`,
    ...ld.map((x) => `<script type="application/ld+json">${jsonForScript(x)}</script>`),
  ];
  const nav = `<nav><ul>${NAV.map(([h, t]) => `<li>${link(h, t)}</li>`).join("")}</ul></nav>`;
  const noscript = `<noscript><div dir="rtl" lang="fa">${nav}<main>${body}</main></div></noscript>`;
  return { status: 200, html: withHead(shell, head, true).replace(/<div id="root"><\/div>/, `${noscript}<div id="root"></div>`) };
}

function breadcrumbs(base: string, trail: [string, string][]): object {
  const items: [string, string][] = [["/", "site4site"], ...trail];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map(([h, name], i) => ({ "@type": "ListItem", position: i + 1, name, item: pageUrl(base, h) })),
  };
}

/** The shell with tags added to its head; `replace` first removes its default title, description and share tags. */
function withHead(shell: string, tags: string[], replace = false): string {
  let html = shell;
  if (replace) {
    html = html
      .replace(/<title>[\s\S]*?<\/title>\s*/i, "")
      .replace(/<meta\s+(name="description"|property="og:[^"]+"|name="twitter:[^"]+")[^>]*>\s*/gi, "");
  }
  return html.replace(/<\/head>/i, `  ${tags.join("\n    ")}\n  </head>`);
}

/* ───────────── robots.txt and the sitemap ───────────── */

export function renderMainRobots(base: string): string {
  return [
    "User-agent: *",
    // Private and task pages; everything the public pages need (API, pictures, scripts) stays open.
    "Disallow: /admin",
    "Disallow: /account",
    "Disallow: /login",
    "Disallow: /dashboard",
    "Disallow: /payment/",
    "Disallow: /resume",
    "Disallow: /resumes/",
    "",
    `Sitemap: ${base}/sitemap.xml`,
    "",
  ].join("\n");
}

export function renderMainSitemap(base: string, posts: BlogCardData[]): string {
  const latest = posts.reduce<Date | null>((d, x) => {
    const t = x.updatedAt ?? x.publishedAt;
    return t && (!d || t > d) ? t : d;
  }, null);
  const urls = [
    ...PUBLIC_PAGE_PATHS.map((path) => ({ loc: pageUrl(base, path), lastmod: path === "/blog" ? latest : null })),
    ...posts.map((x) => ({ loc: pageUrl(base, `/blog/${x.slug}`), lastmod: x.updatedAt ?? x.publishedAt })),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${escapeHtml(u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod.toISOString().slice(0, 10)}</lastmod>` : ""}</url>`).join("\n")}
</urlset>
`;
}
