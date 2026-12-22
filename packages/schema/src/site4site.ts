// The public pages of site4site itself (not the customers' sites): their titles and descriptions for
// search engines and link previews, the ways to reach us, and the format of blog posts. Shared by the web
// app (which sets them in the browser) and the API (which writes them into the page it sends, so search
// engines and previews see them without running the app).

/**
 * How to reach site4site: phone "09…" (also used for WhatsApp), telegram and instagram as usernames (without @).
 * The real values are kept only in the server's env file (SITE4SITE_PHONE, SITE4SITE_TELEGRAM,
 * SITE4SITE_INSTAGRAM), not in this public code; the server writes them into each page it sends. An empty
 * value is not shown.
 */
export type Site4siteContact = { phone: string; telegram: string; instagram: string };
export const NO_CONTACT: Site4siteContact = { phone: "", telegram: "", instagram: "" };

/**
 * Short addresses for sharing (in captions and stories): each opens one template, ready to try, as the
 * "try and order" button does. The key is the path, the value the template id.
 */
export const SITE4SITE_SHORT_LINKS: Record<string, string> = {
  "/escape": "escape-site",
  "/gym": "pulad-site",
  "/cafe": "kafe-site",
};

/** Where a short address leads, or null when the path is not one. */
export function shortLinkTarget(path: string): string | null {
  const id = SITE4SITE_SHORT_LINKS[path.toLowerCase().replace(/\/+$/, "")];
  return id ? `/resume/new?site=${encodeURIComponent(id)}` : null;
}

/**
 * The three site packages: the same site, differing only in how long it is supported. Starting prices in
 * million tomans (the final price is agreed on the phone). Keys match SiteOrderTier on the server.
 */
export const SITE4SITE_PACKAGES = [
  { key: "STAIRS", name: "پایه", nameEn: "Basic", from: 15, supportMonths: 1 },
  { key: "LIFT", name: "حرفه‌ای", nameEn: "Pro", from: 18, supportMonths: 3 },
  { key: "BELL", name: "ویژه", nameEn: "Premium", from: 22, supportMonths: 6 },
] as const;

/** The deposit, as a share of the agreed price; paid after the call, by card transfer. */
export const SITE4SITE_DEPOSIT_PERCENT = 30;

/** The public pages, in sitemap order. */
export const PUBLIC_PAGE_PATHS = ["/", "/templates", "/pricing", "/about", "/blog", "/contact", "/support", "/terms"] as const;
export type PublicPagePath = (typeof PUBLIC_PAGE_PATHS)[number];

type Meta = { title: string; description: string };

/** Title and description of each public page, in Persian and English. */
export const PAGE_META: Record<PublicPagePath, { fa: Meta; en: Meta }> = {
  "/": {
    fa: {
      title: "site4site | طراحی سایت آماده با پنل مدیریت",
      description: "سایت کسب‌وکارتان را پیش از سفارش امتحان کنید: بیش از ۲۵ قالب آماده با پنل مدیریت کامل، فروشگاه اینترنتی و نوبت‌دهی آنلاین، شخصی‌سازی و امکان بازگشت بیعانه.",
    },
    en: {
      title: "site4site | Ready-made websites with a management panel",
      description: "Try your business website before you order: over 30 ready-made templates with a full management panel, online shop and booking, made yours, with the deposit back if you don't like it.",
    },
  },
  "/templates": {
    fa: {
      title: "قالب‌های آماده سایت | site4site",
      description: "بیش از ۲۵ قالب سایت آماده برای فروشگاه، کافه، رستوران، آرایشگاه، باشگاه، کتاب‌فروشی و کسب‌وکارهای دیگر؛ هر قالب را رایگان و بدون ثبت‌نام امتحان کنید.",
    },
    en: {
      title: "Ready-made website templates | site4site",
      description: "Over 30 ready-made website templates for shops, cafés, restaurants, salons, gyms, bookshops and more; try any of them free, without signing up.",
    },
  },
  "/pricing": {
    fa: {
      title: "تعرفه طراحی سایت | site4site",
      description: "تعرفه‌ی طراحی سایت در site4site: سه بسته با سایت یکسان که فقط در مدت پشتیبانی فرق دارند. قبل از انتشار سایت کامل را می‌بینید و اگر نپسندید بیعانه برمی‌گردد.",
    },
    en: {
      title: "Website pricing | site4site",
      description: "site4site pricing: three packages, the same site, differing only in how long it is supported. You see the finished site before it goes live, and get the deposit back if you don't like it.",
    },
  },
  "/about": {
    fa: {
      title: "درباره‌ی ما | site4site",
      description: "site4site تیمی از برنامه‌نویس‌ها و طراح‌هاست که سایت آماده با پنل مدیریت برای کسب‌وکارها می‌سازد؛ قالب را پیش از خرید امتحان می‌کنید.",
    },
    en: {
      title: "About us | site4site",
      description: "site4site is a team of developers and designers building ready-made websites with a management panel for businesses; you try the template before you buy.",
    },
  },
  "/blog": {
    fa: {
      title: "بلاگ | site4site",
      description: "درباره‌ی ساختن، راه انداختن و رشد سایت کسب‌وکار؛ راهنماهای کوتاه و کاربردی از تیم site4site.",
    },
    en: {
      title: "Blog | site4site",
      description: "On building, launching and growing a business website: short, practical guides from the site4site team.",
    },
  },
  "/contact": {
    fa: {
      title: "تماس با ما | site4site",
      description: "تماس با site4site از راه تلفن، واتس‌اپ، تلگرام یا اینستاگرام؛ برای سفارش سایت، طراحی اختصاصی یا هر سؤالی.",
    },
    en: {
      title: "Contact | site4site",
      description: "Reach site4site by phone, WhatsApp, Telegram or Instagram: to order a site, ask for a custom design or ask anything.",
    },
  },
  "/support": {
    fa: {
      title: "پشتیبانی | site4site",
      description: "پشتیبانی site4site: سؤال یا مشکلتان را با تیکت بفرستید؛ پاسخ در حسابتان می‌ماند.",
    },
    en: {
      title: "Support | site4site",
      description: "site4site support: send your question or problem as a ticket; the answer stays in your account.",
    },
  },
  "/terms": {
    fa: {
      title: "قوانین و بازگشت وجه | site4site",
      description: "قوانین سفارش سایت در site4site: سفارش، پرداخت بیعانه، بررسی سایت آماده پیش از انتشار و بازگشت کامل بیعانه اگر سایت را نپسندید.",
    },
    en: {
      title: "Terms and refunds | site4site",
      description: "How ordering a site from site4site works: the order, the deposit, checking the finished site before it goes live, and the full deposit back if you don't like it.",
    },
  },
};

/* ───────────── Blog posts ───────────── */

export type BlogBlock =
  | { kind: "h2" | "h3"; text: string; id: string }
  | { kind: "p" | "quote"; text: string }
  | { kind: "ul" | "ol"; items: string[] };

/**
 * A post body (plain text) to blocks: paragraphs split by blank lines, "## " or "### " starts a heading
 * (with an id for the table of contents), "> " a quote, and lines starting "- " or "1. " make a list.
 */
export function parseBlogBody(body: string): BlogBlock[] {
  let n = 0;
  return body
    .replace(/\r/g, "")
    .split(/\n\s*\n/)
    .map((block): BlogBlock | null => {
      const t = block.trim();
      if (!t) return null;
      if (t.startsWith("### ")) return { kind: "h3", text: t.slice(4), id: `s${++n}` };
      if (t.startsWith("## ")) return { kind: "h2", text: t.slice(3), id: `s${++n}` };
      const lines = t.split("\n").map((l) => l.trim());
      if (lines.every((l) => l.startsWith("> "))) return { kind: "quote", text: lines.map((l) => l.slice(2)).join("\n") };
      if (lines.every((l) => l.startsWith("- "))) return { kind: "ul", items: lines.map((l) => l.slice(2)) };
      if (lines.every((l) => /^\d+[.)]\s/.test(l))) return { kind: "ol", items: lines.map((l) => l.replace(/^\d+[.)]\s/, "")) };
      return { kind: "p", text: t };
    })
    .filter((b): b is BlogBlock => b !== null);
}
