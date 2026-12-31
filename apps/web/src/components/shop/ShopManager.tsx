// Shop management for shop templates: products, categories, orders and shop settings, in a
// full-screen window over the site editor. Products, categories and settings are part of the
// site's content, so they save with the editor's autosave and reach the site on the next publish;
// orders, customers, comments and tickets come from the server. Until the shop has a customer or an
// order of its own, those tabs show sample activity instead (sampleData.ts), kept in this browser
// tab only.

import { EscapeEvents, GiftCards, HeroFocus } from "./EscapePanel";
import { StayRooms, StaySchedule } from "./StayPanel";
import { SeoPanel } from "./SeoPanel";
import type { TemplateDefinition } from "@rb/templates";
import { GoldRateTab } from "./GoldPanel";
import { CategoryRoles, GymSchedule } from "./GymPanel";
import { CakeSchedule } from "./CakePanel";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { type Product, type ResumeData, type Shop } from "@rb/schema";
import { api, type ShopSummary } from "../../api";
import { newId } from "../editor/list";
import { Field, ImagePicker, MoneyInput, readNumber, showNumber } from "./fields";
import { AdBanners, Coupons } from "./ShopManagerMore";
import { TrashTabs } from "./ShopTrash";
import { Reports } from "./ShopReports";
import { Pages, Quotes } from "./ShopPages";
import { Blog } from "./ShopBlog";
import { Extras } from "./ShopExtras";
import { SiteInbox } from "./SiteInbox";
import { EventsEditor, ScheduleEditor, StudioCalendar, StudioClients, StudioDashboard, StudioPackages, StudioReports, type BookingKind } from "./StudioPanel";
import { MenuQr } from "./MenuQr";
import { Customers, Reviews, Tickets } from "./ShopPeople";
import { Dashboard, Orders } from "./ShopOrders";
import { Products, stockOf } from "./ShopProducts";
import { resetSample, sampleShopApi, sampleShopFor } from "./sampleData";
import { ShopApiContext } from "./shopApi";
import { Tour, tourIsOff, type Step } from "../TryTour";
import { P, Pf, dateLocale, numLocale, panelLang, pnum } from "./panelLang";

type Tab = "gifts" | "escape-events" | "hero" | "gold" | "schedule" | "events" | "studio" | "calendar" | "clients" | "studio-reports" | "inbox" | "qr" | "dashboard" | "quotes" | "pages" | "blog" | "extras" | "products" | "categories" | "banners" | "coupons" | "orders" | "reports" | "reviews" | "tickets" | "customers" | "trash" | "seo" | "settings";

type Props = {
  data: ResumeData;
  /** The template's sample content, offered as a starting point for an empty shop. */
  sample?: ResumeData;
  onData: (data: ResumeData) => void;
  /** A films site: films and genres, members and their comments; nothing is sold. */
  cinema?: boolean;
  /** The site's template: the SEO tab lists its pages and names its kind of business. */
  template?: TemplateDefinition;
  /** Saved resume id; orders can only be listed for a saved (and published) site. */
  resumeId?: string;
  /** A template being tried: puts its content back as the template comes, with the sample activity. */
  onRestart?: () => void;
  /** Opens the products tab on this product (a click on a product in the site preview). */
  focusProductId?: string;
  /** Whether the site's template has a blog page (the blog tab says so when it has not). */
  hasBlog?: boolean;
  /** A menu site (cafe): only the menu, the page texts and pictures and the QR code; no orders or accounts. */
  menu?: boolean;
  /** A menu site that also sells some categories online: the full shop tabs, plus the QR code. */
  sells?: boolean;
  /** A service business (salon): services with price lists, plus products sold online; no menu QR code. */
  services?: boolean;
  /** The site has a booking form: the inbox opens on the bookings. */
  bookings?: boolean;
  /** A photo studio: price packages instead of a menu, a blog, no QR code. */
  studio?: boolean;
  /** A practice with online booking (therapist, clinic): working hours, sessions, events. */
  clinic?: boolean;
  /** An escape room: rooms booked one group at a time, with working hours. */
  escape?: boolean;
  /** Studios rented by the hour (a recording studio): each studio on its own, a booking runs for hours. */
  rental?: boolean;
  /** A guesthouse: rooms booked by the night, with paid extras and discount codes. */
  stay?: boolean;
  /** A gold shop: the day's gold rate tab, and products priced from weight, karat and wage. */
  gold?: boolean;
  /** A pastry shop: custom cakes are bookings with a number of cakes a day. */
  cake?: boolean;
  /** A gym: classes with weekly sessions, plans and events. */
  gym?: boolean;
  /** A pet shop: services and price packages are categories the owner picks. */
  pet?: boolean;
  /** An architecture studio: projects, consultations by appointment, services band. */
  arch?: boolean;
  estate?: boolean;
  wheel?: boolean;
  /** What the template shows of the manager's content (unused tabs are left out). */
  panel?: { extras?: { perks?: string; stats?: string; brands?: string; trust?: string }; hide?: string[]; faqCategories?: boolean };
  onClose: () => void;
};

/** Tabs of a menu site, in this order. */
const MENU_TABS: Tab[] = ["products", "categories", "inbox", "customers", "qr", "banners", "extras", "quotes", "pages", "seo", "trash"];

/** Tabs only templates with a booking form have. */
const STUDIO_ONLY: Tab[] = ["studio", "calendar", "clients", "studio-reports", "schedule", "events"];
/** Tab order of a shop: the inbox and the booking tabs (when it has them) come right after the orders. */
const SHOP_ORDER: Tab[] = ["dashboard", "gold", "products", "categories", "orders", "inbox", ...STUDIO_ONLY, "customers", "reviews", "tickets", "coupons", "banners", "quotes", "extras", "pages", "blog", "reports", "seo", "trash", "settings", "qr"];
const bookingRank = (t: Tab) => SHOP_ORDER.indexOf(t);
/** Tabs of a photo studio, in this order. */
const CLINIC_TABS_ALL: Tab[] = ["studio", "inbox", "calendar", "schedule", "products", "clients", "customers", "studio-reports", "events", "categories", "extras", "blog", "pages", "seo", "trash"];
const ESCAPE_TABS: Tab[] = ["studio", "inbox", "calendar", "schedule", "products", "gifts", "escape-events", "clients", "customers", "studio-reports", "hero", "quotes", "extras", "blog", "pages", "seo", "trash"];
/** Tabs only the escape room has. */
const ESCAPE_ONLY: Tab[] = ["gifts", "escape-events", "hero"];
const STAY_TABS: Tab[] = ["studio", "inbox", "calendar", "products", "schedule", "clients", "customers", "studio-reports", "coupons", "categories", "banners", "quotes", "extras", "blog", "pages", "seo", "trash"];
const RENTAL_TABS: Tab[] = ["studio", "inbox", "calendar", "schedule", "products", "categories", "clients", "customers", "studio-reports", "quotes", "extras", "blog", "pages", "seo", "trash"];
const ARCH_TABS: Tab[] = ["studio", "inbox", "calendar", "schedule", "products", "categories", "clients", "customers", "studio-reports", "banners", "extras", "blog", "pages", "seo", "trash"];
const STUDIO_TABS: Tab[] = ["studio", "inbox", "calendar", "products", "clients", "customers", "studio-reports", "categories", "banners", "extras", "quotes", "blog", "pages", "seo", "trash"];

const EMPTY_SHOP: Shop = { categories: [], products: [] };

/** Discount codes a template being tried starts with, when its sample has none. */
const TRY_COUPONS: NonNullable<Shop["coupons"]> = [
  { id: "try-c1", code: "WELCOME10", percent: 10, maxDiscount: 200_000 },
  { id: "try-c2", code: "YALDA", amount: 150_000, minTotal: 1_000_000 },
];
/** Customer quotes for the home page of a template being tried, when its sample has none. */
const TRY_QUOTES = (): NonNullable<NonNullable<ResumeData["site"]>["testimonials"]> => ([
  { id: "try-q1", name: P("مریم احمدی"), text: P("سفارشم خیلی زود رسید و دقیقاً همانی بود که در عکس دیدم. حتماً دوباره خرید می‌کنم."), rating: 5 },
  { id: "try-q2", name: P("علی رضایی"), text: P("پشتیبانی عالی بود؛ سؤالم را همان روز جواب دادند."), rating: 5 },
  { id: "try-q3", name: P("سارا کریمی"), text: P("کیفیت خوب و قیمت مناسب. بسته‌بندی هم خیلی مرتب بود."), rating: 4 },
]);

/**
 * One line at the top of the tabs that have no introduction of their own: what the tab is for. (The
 * other tabs open with their own explanation.)
 */
const TAB_HINTS = (): Partial<Record<Tab, string>> => ({
  studio: P("خلاصه‌ی رزروها در یک نگاه: درخواست‌های تازه، رزروهای امروز و روزهای پیش رو، و درآمد این ماه."),
  dashboard: P("خلاصه‌ی فروشگاه در یک نگاه: فروش و سفارش‌های تازه، و محصولاتی که موجودی‌شان تمام شده یا رو به اتمام است."),
  products: P("محصولات سایت: عکس، قیمت، موجودی، تخفیف و دسته‌ی هر محصول را این‌جا اضافه یا ویرایش کنید؛ تغییرها همان لحظه در سایت دیده می‌شوند."),
  orders: P("سفارش‌هایی که مشتری‌ها از سایت ثبت کرده‌اند؛ وضعیت هر سفارش را این‌جا عوض کنید تا مشتری در حساب خودش ببیند."),
  customers: P("کسانی که در سایت حساب کاربری ساخته‌اند، با اطلاعات تماس و سفارش‌هایشان."),
  reviews: P("نظرهایی که بازدیدکننده‌ها زیر محصولات می‌گذارند؛ هر نظر بعد از تأیید شما در سایت دیده می‌شود."),
  tickets: P("پرسش‌ها و درخواست‌های پشتیبانی مشتری‌ها؛ همین‌جا جواب بدهید و تیکت را ببندید."),
  coupons: P("کد تخفیف بسازید: درصدی یا مبلغ ثابت، با سقف تخفیف و حداقل مبلغ خرید؛ مشتری کد را هنگام پرداخت وارد می‌کند."),
  quotes: P("نظرهای کوتاهی که در صفحه‌ی اول سایت دیده می‌شوند؛ نام، متن و عکس هر نفر را این‌جا بنویسید."),
  blog: P("نوشته‌های بلاگ سایت: مطلب تازه بنویسید یا قبلی‌ها را ویرایش کنید؛ بلاگ به دیده شدن سایت در گوگل کمک می‌کند."),
  pages: P("متن صفحه‌هایی مثل «درباره‌ی ما» و «قوانین»، و راه‌های تماس (تلفن، آدرس و شبکه‌های اجتماعی) که در سایت نشان داده می‌شوند."),
  reports: P("گزارش فروش: نمودار فروش و پرفروش‌ترین محصولات، در بازه و دسته‌ای که انتخاب کنید."),
  trash: P("چیزهایی که حذف کرده‌اید این‌جا می‌مانند تا اگر لازم شد برشان گردانید."),
});

const PANEL_TOUR_OFF = "s4s-panel-tour-off";
const PANEL_TOUR_SEEN = "s4s-panel-tour-seen";

/** The panel guide comes once per visit (this tab of the browser), until the visitor turns it off. */
function panelTourDue(): boolean {
  if (tourIsOff(PANEL_TOUR_OFF)) return false;
  try {
    return sessionStorage.getItem(PANEL_TOUR_SEEN) !== "1";
  } catch {
    return true;
  }
}

export function ShopManager({ data, sample, onData, template, cinema, resumeId, onRestart, focusProductId, hasBlog, menu: menuSite, sells: sellsMenu, services, bookings, studio: studioSite, clinic: clinicSite, escape, rental, stay, gold, cake, gym, pet, arch, estate, wheel, panel, onClose }: Props) {
  // A clinic is managed like a studio (bookings first), plus its working hours and events; an escape
  // room the same, with its rooms and no events.
  const clinic = clinicSite || escape || rental || stay || arch;
  const CLINIC_TABS = arch ? ARCH_TABS : stay ? STAY_TABS : rental ? RENTAL_TABS : escape ? ESCAPE_TABS : CLINIC_TABS_ALL;
  const studio = studioSite || clinic;
  // The panel wears the site's own main colour (Cafeto brown, Pulad red...), unless that colour is too
  // light for white text on its buttons: then it is darkened a little.
  const [accent, setAccent] = useState<string | null>(null);
  useEffect(() => {
    const page = document.querySelector(".w-page");
    const c = page ? getComputedStyle(page).getPropertyValue("--color-primary").trim() : "";
    const m = /^#([0-9a-f]{6})$/i.exec(c);
    if (!m) return;
    let rgb = [0, 8, 16].map((sh) => (parseInt(m[1]!, 16) >> (16 - sh)) & 255);
    const lum = () => (0.299 * rgb[0]! + 0.587 * rgb[1]! + 0.114 * rgb[2]!) / 255;
    for (let i = 0; i < 8 && lum() > 0.5; i++) rgb = rgb.map((v) => Math.round(v * 0.85));
    setAccent(`rgb(${rgb.join(" ")})`);
  }, [template]);
  const sells = sellsMenu || services;
  // Templates with a booking form get the bookings overview, calendar, clients and reports.
  const bookingKind: BookingKind | undefined = arch ? "consult" : gym ? "gym" : cake ? "cake" : stay ? "stay" : rental ? "space" : escape ? "room" : clinic ? "clinic" : studio ? "studio" : bookings ? (services ? "salon" : "table") : undefined;
  const BOOKING_LABELS: Record<BookingKind, [string, string, string, string]> = {
    studio: [P("📊 داشبورد"), P("🗓 تقویم نوبت‌ها"), P("👥 مشتریان"), P("📈 گزارش‌ها")],
    salon: [P("📅 داشبورد نوبت‌ها"), P("🗓 تقویم نوبت‌ها"), P("🙋 نوبت‌گیرندگان"), P("📈 گزارش نوبت‌ها")],
    table: [P("🍽 داشبورد رزروها"), P("🗓 تقویم رزروها"), P("🙋 مهمان‌ها"), P("📈 گزارش رزروها")],
    clinic: [P("📊 داشبورد"), P("🗓 تقویم نوبت‌ها"), P("🙋 مراجعان"), P("📈 گزارش‌ها")],
    room: [P("📊 داشبورد رزروها"), P("🗓 تقویم سانس‌ها"), P("🙋 مشتریان"), P("📈 گزارش‌ها")],
    space: [P("📊 داشبورد رزروها"), P("🗓 تقویم رزروها"), P("🙋 مشتریان"), P("📈 گزارش‌ها")],
    stay: [P("📊 داشبورد رزروها"), P("🗓 تقویم ورودها"), P("🙋 مهمان‌ها"), P("📈 گزارش‌ها")],
    consult: [P("🏛 داشبورد مشاوره‌ها"), P("🗓 تقویم جلسه‌ها"), P("🙋 کارفرماها"), P("📈 گزارش‌ها")],
    gym: [P("🏋️ داشبورد رزروها"), P("🗓 تقویم کلاس‌ها"), P("🙋 ورزشکاران"), P("📈 گزارش رزروها")],
    cake: [P("🎂 سفارش‌های کیک"), P("🗓 تقویم تحویل کیک"), P("🙋 سفارش‌دهندگان کیک"), P("📈 گزارش کیک‌ها")],
  };
  const bl = bookingKind ? BOOKING_LABELS[bookingKind] : BOOKING_LABELS.studio;
  // Only a menu site that sells nothing gets the short menu panel.
  const menu = menuSite && !sells;
  const [tab, setTab] = useState<Tab>(studio ? "studio" : focusProductId || menu || cinema ? "products" : "dashboard");
  // Counts for the "new" marks on the tabs; read again after changes in those tabs.
  const [counts, setCounts] = useState<Pick<ShopSummary, "newOrders" | "openTickets" | "waitingReviews"> | null>(null);
  const shop = data.site?.shop ?? EMPTY_SHOP;

  // Sample activity while the shop has none of its own (no site yet, or no customer and no order).
  const [mode, setMode] = useState<"loading" | "real" | "sample">(resumeId ? "loading" : "sample");
  useEffect(() => {
    if (!resumeId) return setMode("sample");
    api.shopSummary(resumeId).then(
      (r) => setMode(!r.summary || (r.summary.orders === 0 && r.summary.customers === 0 && !r.summary.messages) ? "sample" : "real"),
      () => setMode("real"),
    );
  }, [resumeId]);
  // The sample sells the shop's own products, or the template's sample products while it has none.
  const sampleShop = sampleShopFor(shop, sample?.site?.shop);
  // The sample inbox (bookings, messages, sign-ups) follows the site's own working hours.
  const demoShop: Shop = { ...sampleShop, schedule: shop.schedule };
  const hasBookings = Boolean(bookingKind);
  const sampleKey = `${sampleShop.products.map((p) => p.id).join(",")}|${JSON.stringify(shop.schedule ?? null)}|${hasBookings}`;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const sampleApi = useMemo(() => sampleShopApi(demoShop, hasBookings), [sampleKey]);
  const source = mode === "sample" ? sampleApi : api;
  // "Start again" builds a new sample; the tabs are drawn anew to read it.
  const [round, setRound] = useState(0);
  const rid = mode === "sample" ? `sample-${round}` : resumeId;
  // Comments and reports name the products the orders were made of.
  const namesShop = mode === "sample" ? { ...shop, products: sampleShop.products, categories: sampleShop.categories } : shop;

  // New bookings, messages and sign-ups sent through the site's forms (or the sample inbox's).
  const [inboxNew, setInboxNew] = useState(0);
  const refreshInbox = () => {
    if (rid && mode !== "loading") source.siteMessages(rid).then((r) => setInboxNew(r.newCounts.booking + r.newCounts.contact + r.newCounts.newsletter), () => undefined);
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(refreshInbox, [rid, mode, tab]);
  const refreshCounts = () => {
    if (rid && mode !== "loading") source.shopSummary(rid).then((r) => setCounts(r.summary), () => undefined);
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(refreshCounts, [rid, mode, tab]);
  const setShop = (next: Partial<Shop>) => onData({ ...data, site: { gallery: [], ...data.site, shop: { ...shop, ...next } } });
  const live = shop.products.filter((p) => !p.trashed);
  const trashCount = shop.products.length - live.length;
  const outOfStock = live.filter((p) => stockOf(p) === 0).length;
  const lowStock = live.filter((p) => { const n = stockOf(p); return n !== undefined && n > 0 && n <= 5; }).length;
  const badge = (n?: number) => (n ? <i className="shm-badge">{showNumber(n)}</i> : null);

  // Esc closes the window.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  /** Copies the sample shop (products, categories, texts) into the user's own content. */
  const startFromSample = () => {
    const s = sample?.site?.shop;
    if (!s) return;
    onData({ ...data, site: { gallery: [], ...data.site, shop: { ...s, ...Object.fromEntries(Object.entries(shop).filter(([, v]) => (Array.isArray(v) ? v.length : v !== undefined && v !== ""))), products: s.products, categories: s.categories } } });
  };

  // A template being tried opens its manager full: its sample products, categories, posts and the rest
  // become this try-out's own, so every tab has something to look at and change (reset after 10 minutes away).
  useEffect(() => {
    if (resumeId) return;
    const s = sample?.site?.shop;
    const seedShop = Boolean(s) && shop.products.length === 0;
    const seedQuotes = !data.site?.testimonials?.length;
    // An escape room's events live in projects; seed them so the events tab lists what the site shows.
    const seedEvents = Boolean(escape) && !data.projects.length && Boolean(sample?.projects?.length);
    if (!seedShop && !seedQuotes && !seedEvents) return;
    const own = Object.fromEntries(Object.entries(shop).filter(([, v]) => (Array.isArray(v) ? v.length : v !== undefined && v !== "")));
    const nextShop = seedShop && s ? { ...s, ...own, products: s.products, categories: s.categories } : shop;
    onData({
      ...data,
      ...(seedEvents && sample ? { projects: structuredClone(sample.projects) } : {}),
      site: {
        gallery: [],
        ...data.site,
        shop: { ...nextShop, coupons: nextShop.coupons?.length ? nextShop.coupons : TRY_COUPONS },
        testimonials: data.site?.testimonials?.length ? data.site.testimonials : sample?.site?.testimonials?.length ? structuredClone(sample.site.testimonials) : TRY_QUOTES(),
      },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round]);

  const resetDemo = () => {
    const all = Boolean(onRestart);
    if (!window.confirm(all ? P("همه‌چیز به حالت اول قالب برگردد؟ محصولات، متن‌ها، عکس‌ها و رنگ‌ها، و سفارش‌ها، نوبت‌ها، پیام‌ها و مشتری‌های نمونه.") : P("همه‌ی تغییرهای دمو (سفارش‌ها، نوبت‌ها، پیام‌ها، مشتری‌ها) پاک شود و داده‌های نمونه از اول ساخته شوند؟"))) return;
    resetSample(demoShop, hasBookings);
    onRestart?.();
    setRound((n) => n + 1);
  };
  const DEMO_NOTE = `${onRestart ? P("محصولات و متن‌ها، و ") : ""}${P("سفارش‌ها، مشتری‌ها، نوبت‌ها و پیام‌ها نمونه‌اند تا همه‌چیز را امتحان کنید؛ از خود سایت هم نوبت بگیرید، سفارش بدهید یا پیام بفرستید و این‌جا ببینیدش. تغییرها فقط در همین مرورگر می‌ماند و بعد از ۱۰ دقیقه دوری به حالت اول برمی‌گردد.")}`;
  const [demoInfo, setDemoInfo] = useState(false);
  const [panelTour, setPanelTour] = useState(panelTourDue);
  const closePanelTour = () => {
    try {
      sessionStorage.setItem(PANEL_TOUR_SEEN, "1");
    } catch {
      /* storage blocked */
    }
    setPanelTour(false);
  };
  // products has its own introduction on booking sites
  const ownIntro = (id: Tab) => id === "products" && Boolean(escape || clinic || studio || stay || rental);

  // the tabs this kind of site has, in their order
  const visibleTabs = (
            [
              ["dashboard", P("📊 داشبورد")],
              ["gold", P("💰 نرخ روز طلا")],
              ["studio", bl[0]],
              ["schedule", stay ? P("⏰ ورود، خروج و شب‌های بسته") : cake ? P("🎂 روزهای تحویل و ظرفیت کیک") : gym ? P("🏋️ کلاس‌ها، اشتراک‌ها و روزهای باز") : P("⏰ ساعت کاری و ظرفیت")],
              ["events", P("🎟 رویدادها")],
              ["gifts", P("🎁 کارت‌های هدیه"), shop.giftCards?.cards?.length ? <i key="n" className="shm-count">{showNumber(shop.giftCards.cards.length)}</i> : null],
              ["escape-events", P("🎉 رویدادها و جشن‌ها")],
              ["hero", P("🖼 عکس بالای صفحه‌ی اول")],
              ["calendar", bl[1]],
              ["clients", bl[2]],
              ["studio-reports", bl[3]],
              ["products", cinema ? P("🎬 فیلم‌ها") : estate ? P("🏠 آگهی‌ها") : arch ? P("🏛 پروژه‌ها") : stay ? P("🛏 اتاق‌ها و خدمات اضافه") : rental ? P("🎚 استودیوها") : escape ? P("🚪 اتاق‌ها") : clinic ? P("💳 تعرفه‌ی جلسات") : studio ? P("📸 پکیج‌های عکاسی") : menu ? P("☕ منو") : services ? P("💇 خدمات و محصولات") : menuSite ? P("☕ منو و محصولات") : P("📦 محصولات"), <i key="n" className="shm-count">{showNumber(live.length)}</i>],
              ["qr", P("▦ QR کد منو")],
              ["categories", cinema ? P("🎭 ژانرها") : estate ? P("📂 نوع ملک‌ها") : arch ? P("📂 نوع پروژه‌ها") : stay ? P("🏷 نوع اتاق‌ها") : rental ? P("🎧 خدمات") : clinic ? P("🧩 حوزه‌های درمان") : P("📂 دسته‌ها")],
              ["orders", P("📋 سفارش‌ها"), badge(counts?.newOrders)],
              ["inbox", P("📥 پیام‌ها و نوبت‌ها"), badge(inboxNew)],
              ["customers", cinema ? P("👥 اعضا") : studio || menu ? P("🔐 حساب‌های کاربری سایت") : P("👥 مشتریان")],
              ["reviews", cinema ? P("💬 نظر تماشاگران") : P("💬 نظرات"), badge(counts?.waitingReviews)],
              ["tickets", P("🎫 تیکت‌ها"), badge(counts?.openTickets)],
              ["coupons", P("🏷 کدهای تخفیف")],
              ["banners", estate ? P("🏙 شهرها و محله‌ها") : arch ? P("🖼 خدمات (نوار چهارستونه)") : studio ? P("🖼 اسلایدها و اعضای تیم") : P("🖼 بنرها و اسلایدها")],
              ["quotes", P("⭐ نظرات صفحه‌ی اول")],
              ["extras", estate ? P("✨ خدمات و «چرا ما»") : arch ? P("✨ روند کار و افتخارات") : rental ? P("✨ ویژگی‌ها، آمار و لوگوها") : escape ? P("✨ «مناسب برای» و آمار") : clinic ? P("📚 ویژگی‌های کتاب") : studio ? P("🎯 خدمات و لوگوها") : P("✨ ویژگی‌ها، برندها و آرم‌ها")],
              ["pages", P("📄 صفحه‌ها و تماس")],
              ["blog", P("📰 بلاگ"), shop.posts?.length ? <i key="n" className="shm-count">{showNumber(shop.posts.length)}</i> : null],
              ["reports", P("📈 گزارش‌ها")],
              ["seo", P("🔎 سئو و گوگل")],
              ["trash", P("🗑 سطل زباله"), trashCount ? <i key="n" className="shm-count">{showNumber(trashCount)}</i> : null],
              ["settings", P("⚙️ تنظیمات فروشگاه")],
            ] as [Tab, string, ReactNode?][]
          )
            .filter(([id]) => (clinic ? CLINIC_TABS.includes(id) : studio ? STUDIO_TABS.includes(id) : (bookingKind ? (id !== "events" || gym) && (id !== "schedule" || bookingKind !== "studio") : !STUDIO_ONLY.includes(id)) && (menu ? MENU_TABS.includes(id) : (menuSite && !services) || id !== "qr")))
            // Nothing in the manager the template has no place for: no blog tab without a blog page, no extras without sections.
            .filter(([id]) => id !== "gold" || Boolean(gold))
            .filter(([id]) => !ESCAPE_ONLY.includes(id) || Boolean(escape))
            .filter(([id]) => !(panel?.hide ?? []).includes(id) && (id !== "blog" || hasBlog) && (id !== "extras" || !panel || Boolean(panel.extras && Object.keys(panel.extras).length)))
            .sort(([a], [b]) => (clinic ? CLINIC_TABS.indexOf(a) - CLINIC_TABS.indexOf(b) : studio ? STUDIO_TABS.indexOf(a) - STUDIO_TABS.indexOf(b) : menu ? MENU_TABS.indexOf(a) - MENU_TABS.indexOf(b) : bookingRank(a) - bookingRank(b)));

  // the guide: what the panel is, where its main parts are, and the bar at the top
  const KEY_TABS: Tab[] = ["inbox", "orders", "calendar", "products", "schedule", "pages"];
  const keyTabs = KEY_TABS.map((id) => visibleTabs.find(([t]) => t === id))
    .filter((x): x is NonNullable<typeof x> => Boolean(x))
    .slice(0, 3)
    .map(([, label]) => `«${label.replace(/^\S+\s/, "")}»`);
  const panelSteps: Step[] = [
    { title: P("این پنل مدیریت سایت شماست 👋"), text: P("هر چیزی را این‌جا تغییر دهید، همان لحظه در سایت دیده می‌شود؛ مثلاً یک قیمت یا متن را عوض کنید، پنل را ببندید و نتیجه را در سایت ببینید.") },
    { target: ".shm-tabs", title: P("🗂 بخش‌های پنل"), text: `${P("از این فهرست به هر بخش بروید؛ بالای هر بخش توضیح کوتاهی هست. برای شروع:")} ${keyTabs.slice(0, -1).join(P("، "))}${keyTabs.length > 1 ? P(" و ") : ""}${keyTabs[keyTabs.length - 1] ?? ""}.` },
    { target: ".shm-head-acts", title: P("🧪 دمو، ↺ ریست و بستن"), text: P("داده‌ها نمونه‌اند و تغییرها فقط در همین مرورگر می‌ماند. «ریست» همه‌چیز را به حالت اول برمی‌گرداند و «بستن» شما را به سایت برمی‌گرداند.") },
  ];

  return (
    <div className="shm" style={accent ? ({ "--primary": accent } as React.CSSProperties) : undefined} dir={panelLang() === "en" ? "ltr" : "rtl"} role="dialog" aria-label={menu || cinema ? P("مدیریت سایت") : P("مدیریت فروشگاه")}>
      <header className="shm-head">
        <h2>{estate ? P("🏠 مدیریت املاک") : cinema ? P("🎬 مدیریت سایت") : stay ? P("🏡 مدیریت اقامتگاه") : rental ? P("🎙 مدیریت استودیو") : escape ? P("🔐 مدیریت اتاق فرار") : clinic ? P("🩺 مدیریت مطب") : studio ? P("📸 مدیریت آتلیه") : menu ? P("☕ مدیریت سایت") : gold ? P("💍 مدیریت طلافروشی") : cake ? P("🧁 مدیریت شیرینی‌پزی") : gym ? P("🏋️ مدیریت باشگاه") : P("🛍 مدیریت فروشگاه")}</h2>
        <div className="shm-head-acts">
          {mode === "sample" && (
            <span className="shm-pop">
              <button type="button" className="shm-demo" aria-expanded={demoInfo} title={DEMO_NOTE} onClick={() => setDemoInfo(!demoInfo)}>
                {P("🧪 دمو")}
              </button>
              {demoInfo && (
                <span className="shm-demo-note" role="note" onClick={() => setDemoInfo(false)}>
                  {DEMO_NOTE}
                </span>
              )}
            </span>
          )}
          {mode === "sample" && (
            <button type="button" className="btn ghost small shm-reset" title={P("ریست داده‌های دمو: همه‌چیز به حالت اول برمی‌گردد")} aria-label={P("ریست داده‌های دمو")} onClick={resetDemo}>
              ↺<span> {P("ریست دمو")}</span>
            </button>
          )}
          <button type="button" className="btn small" title={P("بستن و برگشت به سایت")} onClick={onClose}>
            {P("بستن ✕")}
          </button>
        </div>
      </header>
      <div className="shm-main">
        <nav className="shm-tabs" role="tablist" aria-label={P("بخش‌های مدیریت فروشگاه")}>
          {visibleTabs
            .map(([id, label, extra]) => (
            <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)}>
              <span>{label}</span>
              {extra}
            </button>
          ))}
        </nav>
      <ShopApiContext.Provider value={source}>
      <div className="shm-body">
        {mode !== "loading" && TAB_HINTS()[tab] && !ownIntro(tab) && <p className="muted shm-tabhint">{TAB_HINTS()[tab]}</p>}
        {mode === "loading" && <p className="muted shm-hint">{P("در حال بارگذاری…")}</p>}
        {mode !== "loading" && (
          <>
        {tab === "gold" && <GoldRateTab shop={shop} setShop={setShop} />}
        {tab === "dashboard" && <Dashboard resumeId={rid} products={live.length} outOfStock={outOfStock} lowStock={lowStock} onTab={(t) => setTab(t as Tab)} />}
        {tab === "schedule" && stay && <StaySchedule shop={shop} setShop={setShop} />}
        {tab === "schedule" && cake && <CakeSchedule shop={shop} setShop={setShop} />}
        {tab === "schedule" && gym && <GymSchedule shop={shop} setShop={setShop} />}
        {tab === "schedule" && pet && <CategoryRoles shop={shop} setShop={setShop} first={P("دسته‌ی خدمات (آرایش، هتل…)")} firstHint={P("محصولات این دسته کارت خدمات می‌شوند و از «نوبت‌دهی آنلاین» رزرو می‌شوند.")} second={P("دسته‌ی پکیج‌ها (تعرفه‌ها)")} />}
        {tab === "schedule" && !stay && !cake && !gym && <ScheduleEditor shop={shop} setShop={setShop} seats={bookingKind === "table"} rooms={bookingKind === "room"} spaces={bookingKind === "space"} />}
        {tab === "events" && <EventsEditor shop={shop} setShop={setShop} />}
        {tab === "gifts" && <GiftCards shop={shop} setShop={setShop} />}
        {tab === "escape-events" && <EscapeEvents data={data} onData={onData} />}
        {tab === "hero" && <HeroFocus shop={shop} setShop={setShop} />}
        {tab === "studio" && <StudioDashboard resumeId={rid} shop={shop} onTab={(t) => setTab(t as Tab)} kind={bookingKind} />}
        {tab === "calendar" && <StudioCalendar resumeId={rid} shop={shop} kind={bookingKind} />}
        {tab === "clients" && <StudioClients resumeId={rid} shop={shop} kind={bookingKind} />}
        {tab === "studio-reports" && <StudioReports resumeId={rid} shop={shop} kind={bookingKind} />}
        {tab === "products" && stay && <StayRooms shop={shop} setShop={setShop} />}
        {tab === "products" && studio && !stay && !estate && <StudioPackages shop={shop} setShop={setShop} rooms={escape} spaces={rental} />}
        {tab === "products" && estate && <p className="muted shm-tabhint">{P("آگهی‌های سایت: عکس‌ها، قیمت (فروش یا اجاره‌ی ماهانه)، نوع ملک و مشخصات هر ملک (نوع معامله، شهر، نشانی، متراژ، اتاق خواب، سرویس، سال ساخت) را این‌جا وارد کنید. «ویژه» آگهی را در صفحه‌ی اول نشان می‌دهد.")}</p>}
        {tab === "products" && (!studio || estate) && <Products shop={shop} setShop={setShop} onSample={sample?.site?.shop ? startFromSample : undefined} focus={focusProductId} resumeId={rid} gold={gold} gym={gym} cinema={cinema} estate={estate} wheel={wheel} />}
        {tab === "categories" && <Categories shop={shop} setShop={setShop} sells={sells} services={services || studio} />}
        {tab === "banners" && <Banners shop={shop} setShop={setShop} />}
        {tab === "coupons" && <Coupons shop={shop} setShop={setShop} />}
        {tab === "orders" && <Orders resumeId={rid} onChanged={refreshCounts} />}
        {tab === "inbox" && <SiteInbox resumeId={rid} onChanged={refreshInbox} bookings={bookings} />}
        {tab === "quotes" && <Quotes data={data} onData={onData} />}
        {tab === "extras" && <Extras data={data} onData={onData} shop={shop} setShop={setShop} menu={menu} sections={panel?.extras} />}
        {tab === "blog" && <Blog shop={shop} setShop={setShop} hasBlog={Boolean(hasBlog)} />}
        {tab === "pages" && <Pages data={data} onData={onData} shop={shop} setShop={setShop} faqCategories={panel?.faqCategories} textPages={!(panel?.hide ?? []).includes("text-pages")} />}
        {tab === "reports" && <Reports resumeId={rid} shop={namesShop} />}
        {tab === "reviews" && <Reviews resumeId={rid} shop={namesShop} setShop={setShop} onChanged={refreshCounts} />}
        {tab === "tickets" && <Tickets resumeId={rid} onChanged={refreshCounts} />}
        {tab === "customers" && <Customers resumeId={rid} />}
        {tab === "trash" && <TrashTabs shop={shop} setShop={setShop} resumeId={rid} onChanged={refreshCounts} productsOnly={menu} />}
        {tab === "qr" && <MenuQr resumeId={resumeId} name={data.basics.fullName} />}
        {tab === "settings" && <Settings shop={shop} setShop={setShop} />}
        {tab === "seo" && template && <SeoPanel data={data} onData={onData} template={template} />}
          </>
        )}
      </div>
      </ShopApiContext.Provider>
      </div>
      <footer className="shm-foot muted">{resumeId ? P("تغییرات خودکار ذخیره می‌شوند و بعد از «انتشار» در سایت دیده می‌شوند.") : P("حالت امتحانی: تغییرات فقط در همین مرورگر می‌ماند و بعد از ۱۰ دقیقه دوری به حالت اول برمی‌گردد.")}</footer>
      {panelTour && mode === "sample" && <Tour steps={panelSteps} offKey={PANEL_TOUR_OFF} label={P("راهنمای پنل مدیریت")} onClose={closePanelTour} />}
    </div>
  );
}

/* ───────────── Categories ───────────── */

function Categories({ shop, setShop, sells, services }: { shop: Shop; setShop: (s: Partial<Shop>) => void; sells?: boolean; services?: boolean }) {
  const count = (id: string) => shop.products.filter((p) => p.categoryId === id && !p.trashed).length;
  const update = (id: string, patch: Partial<Shop["categories"][number]>) => setShop({ categories: shop.categories.map((c) => (c.id === id ? { ...c, ...patch } : c)) });
  const remove = (id: string) => {
    if (count(id) && !window.confirm(P("محصولات این دسته بدون دسته می‌مانند. ادامه می‌دهید؟"))) return;
    setShop({ categories: shop.categories.filter((c) => c.id !== id), products: shop.products.map((p) => (p.categoryId === id ? { ...p, categoryId: undefined } : p)) });
  };
  const move = (k: number, by: number) => {
    const next = [...shop.categories];
    const [c] = next.splice(k, 1);
    next.splice(Math.max(0, Math.min(next.length, k + by)), 0, c!);
    setShop({ categories: next });
  };
  return (
    <div className="shm-cats">
      <p className="muted">{P("دسته‌ها در منو و صفحه‌ی اول نمایش داده می‌شوند؛ دسته‌ی بدون محصول خودش پنهان می‌شود.")}</p>
      {sells && (
        <p className="muted">
          {services
            ? P("هر دسته یک خدمت است و آیتم‌هایش لیست قیمت آن؛ برای دسته‌هایی که محصولشان را آنلاین می‌فروشید (مثل لاک ناخن) «فروش آنلاین» را روشن کنید.")
            : P("«فروش آنلاین» را برای دسته‌هایی روشن کنید که مشتری می‌تواند از سایت بخرد (مثل دانه‌ی قهوه)؛ بقیه‌ی منو فقط برای دیدن است.")}
        </p>
      )}
      {shop.categories.map((c, k) => (
        <div key={c.id} className="shm-cat">
          <span className="shm-thumb">{c.image ? <img src={c.image} alt="" /> : "🗂"}</span>
          <input value={c.name} maxLength={60} onChange={(e) => update(c.id, { name: e.target.value })} aria-label={P("نام دسته")} />
          <small className="muted">{showNumber(count(c.id))} {P("محصول")}</small>
          <ImagePicker value={c.image} onChange={(url) => update(c.id, { image: url })} />
          {services && !c.sell && (
            <textarea className="shm-cat-text" value={c.text ?? ""} maxLength={1500} rows={2} placeholder={P("توضیح این خدمت (در صفحه‌ی خدمت نمایش داده می‌شود)")} onChange={(e) => update(c.id, { text: e.target.value || undefined })} />
          )}
          {sells && (
            <label className="shm-sell">
              <input type="checkbox" checked={Boolean(c.sell)} onChange={(e) => update(c.id, { sell: e.target.checked || undefined })} />
              {P("فروش آنلاین")}
            </label>
          )}
          <button type="button" className="btn ghost small" disabled={k === 0} onClick={() => move(k, -1)} aria-label={P("بالاتر")}>
            ↑
          </button>
          <button type="button" className="btn ghost small" disabled={k === shop.categories.length - 1} onClick={() => move(k, 1)} aria-label={P("پایین‌تر")}>
            ↓
          </button>
          <button type="button" className="btn ghost small danger" onClick={() => remove(c.id)}>
            {P("حذف")}
          </button>
        </div>
      ))}
      <button type="button" className="btn small" onClick={() => setShop({ categories: [...shop.categories, { id: newId(), name: P("دسته‌ی جدید"), image: "" }] })}>
        {P("+ دسته‌ی جدید")}
      </button>
    </div>
  );
}

/* ───────────── Banners ───────────── */

type Slide = NonNullable<Shop["slides"]>[number];

function Banners({ shop, setShop }: { shop: Shop; setShop: (s: Partial<Shop>) => void }) {
  // A shop made before slides existed has one hero; it becomes the first slide when slides are edited.
  const slides: Slide[] = shop.slides?.length ? shop.slides : shop.heroTitle || shop.heroImage ? [{ id: "hero", title: shop.heroTitle, text: shop.heroText, image: shop.heroImage ?? "" }] : [];
  const save = (next: Slide[]) => setShop({ slides: next });
  const update = (id: string, patch: Partial<Slide>) => save(slides.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const move = (k: number, by: number) => {
    const next = [...slides];
    const [x] = next.splice(k, 1);
    next.splice(Math.max(0, Math.min(next.length, k + by)), 0, x!);
    save(next);
  };
  const remove = (id: string) => window.confirm(P("این اسلاید حذف شود؟")) && save(slides.filter((x) => x.id !== id));
  return (
    <div className="shm-cats">
      <p className="muted">{P("اسلایدهای بالای صفحه‌ی اول (حداکثر ۵). بازدیدکننده با فلش‌ها بینشان جابه‌جا می‌شود. عکس با پس‌زمینه‌ی روشن و ساده بهترین نتیجه را می‌دهد.")}</p>
      {slides.map((x, k) => (
        <div key={x.id} className="shm-slide">
          <span className="shm-thumb wide">{x.image ? <img src={x.image} alt="" /> : "🖼"}</span>
          <div className="shm-slide-fields">
            <input value={x.title ?? ""} maxLength={120} placeholder={P("تیتر اسلاید")} onChange={(e) => update(x.id, { title: e.target.value || undefined })} aria-label={P("تیتر اسلاید")} />
            <textarea rows={2} value={x.text ?? ""} maxLength={400} placeholder={P("متن کوتاه زیر تیتر")} onChange={(e) => update(x.id, { text: e.target.value || undefined })} aria-label={P("متن اسلاید")} />
            <div className="row gap wrap">
              <ImagePicker value={x.image} onChange={(url) => update(x.id, { image: url })} />
              <button type="button" className="btn ghost small" disabled={k === 0} onClick={() => move(k, -1)} aria-label={P("جلوتر")}>
                ↑
              </button>
              <button type="button" className="btn ghost small" disabled={k === slides.length - 1} onClick={() => move(k, 1)} aria-label={P("عقب‌تر")}>
                ↓
              </button>
              <button type="button" className="btn ghost small danger" onClick={() => remove(x.id)}>
                {P("حذف")}
              </button>
            </div>
          </div>
        </div>
      ))}
      {slides.length < 5 && (
        <button type="button" className="btn small" onClick={() => save([...slides, { id: newId(), title: P("تیتر اسلاید جدید"), image: "" }])}>
          {P("+ اسلاید جدید")}
        </button>
      )}
      {(shop.bandItems !== undefined || shop.lookTitle !== undefined) && (
        <>
      <h3>{P("نوار متحرک وسط صفحه")}</h3>
      <Field label={P("متن‌ها (هر خط یکی، حداکثر ۶)")} wide>
        <textarea
          rows={4}
          defaultValue={(shop.bandItems ?? []).join("\n")}
          onBlur={(e) => {
            const list = e.target.value.split("\n").map((t) => t.trim().slice(0, 60)).filter(Boolean).slice(0, 6);
            setShop({ bandItems: list.length ? list : undefined });
          }}
        />
      </Field>
        </>
      )}
      {/* Each template uses some of these sections; show only the ones this shop has. */}
      {(shop.banners !== undefined || shop.showcaseTitle !== undefined || shop.bestTitle !== undefined) && (
        <>
          <h3>{P("بنرهای تبلیغاتی و ویترین")}</h3>
          <AdBanners shop={shop} setShop={setShop} />
        </>
      )}
      {(shop.lookTitle !== undefined || shop.lookImage !== undefined || shop.lookSpots !== undefined) && (
        <>
          <h3>{P("بخش عکس با نقطه‌های محصول")}</h3>
          <LookSpots shop={shop} setShop={setShop} />
        </>
      )}
      <p className="muted">{P("عکس‌ها و متن‌های بقیه‌ی بخش‌ها را مستقیم روی خود سایت ویرایش کنید؛ روی هر کدام بزنید.")}</p>
    </div>
  );
}

type Spot = NonNullable<Shop["lookSpots"]>[number];

/** Points on the big look-book photo; each opens one product in the card beside it. */
function LookSpots({ shop, setShop }: { shop: Shop; setShop: (s: Partial<Shop>) => void }) {
  const spots = shop.lookSpots ?? [];
  const save = (next: Spot[]) => setShop({ lookSpots: next.length ? next : undefined });
  const update = (id: string, patch: Partial<Spot>) => save(spots.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  // Percent with an optional decimal point, typed with Arabic-Indic or Latin digits.
  const percent = (v: string) => {
    const n = Number.parseFloat(v.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).replace(/[٫,]/g, "."));
    return Number.isFinite(n) ? Math.round(Math.max(0, Math.min(100, n)) * 10) / 10 : 50;
  };
  return (
    <div className="shm-spots">
      <p className="muted">
        {P("روی عکس بزرگ این بخش نقطه‌هایی هست که با کلیک روی هر کدام، محصول همان نقطه در کارت کنار عکس نمایش داده می‌شود. جای هر نقطه را با درصد فاصله از چپ و از بالای عکس تعیین کنید.")}
      </p>
      {spots.map((x, k) => (
        <div key={x.id} className="shm-spot">
          <b>{P("نقطه‌ی")} {new Intl.NumberFormat(numLocale()).format(k + 1)}</b>
          <select value={x.productId} onChange={(e) => update(x.id, { productId: e.target.value })} aria-label={P("محصول این نقطه")}>
            {shop.products.filter((p) => !p.trashed).map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <label>
            {P("از چپ ٪")}
            <input inputMode="numeric" defaultValue={String(x.x)} onBlur={(e) => update(x.id, { x: percent(e.target.value) })} />
          </label>
          <label>
            {P("از بالا ٪")}
            <input inputMode="numeric" defaultValue={String(x.y)} onBlur={(e) => update(x.id, { y: percent(e.target.value) })} />
          </label>
          <button type="button" className="btn ghost small danger" onClick={() => save(spots.filter((y) => y.id !== x.id))}>
            {P("حذف")}
          </button>
        </div>
      ))}
      {spots.length < 4 && shop.products.length > 0 && (
        <button type="button" className="btn small" onClick={() => save([...spots, { id: newId(), productId: shop.products[0]!.id, x: 50, y: 50 }])}>
          {P("+ نقطه‌ی جدید")}
        </button>
      )}
      {spots.length < 2 && (
        <Field label={P("محصول کارت (وقتی کمتر از دو نقطه دارید)")}>
          <select value={shop.lookProductId ?? ""} onChange={(e) => setShop({ lookProductId: e.target.value || undefined })}>
            <option value="">{P("خودکار (اولین محصول ویژه)")}</option>
            {shop.products.filter((p) => !p.trashed).map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </Field>
      )}
    </div>
  );
}

/* ───────────── Settings ───────────── */

function Settings({ shop, setShop }: { shop: Shop; setShop: (s: Partial<Shop>) => void }) {
  return (
    <div className="shm-form shm-settings">
      <h3>{P("ارسال")}</h3>
      <div className="shm-grid">
        <Field label={P("هزینه‌ی ارسال هر سفارش")} hint={P("خالی یا صفر: ارسال رایگان")}>
          <MoneyInput value={shop.shippingFee} onChange={(n) => setShop({ shippingFee: n })} />
        </Field>
        <Field label={P("ارسال رایگان برای خریدهای بالای")} hint={P("خالی: همیشه هزینه‌ی ارسال گرفته می‌شود")}>
          <MoneyInput value={shop.freeShippingFrom} onChange={(n) => setShop({ freeShippingFrom: n })} />
        </Field>
      </div>
      <h3>{P("پرداخت و پیام‌ها")}</h3>
      <div className="shm-grid">
        <Field label={P("روش پرداخت (در صفحه‌ی ثبت سفارش نمایش داده می‌شود)")} wide hint={P("درگاه پرداخت اختصاصی فروشگاه در مرحله‌ی بعد اضافه می‌شود. فعلاً روش پرداخت را توضیح دهید.")}>
          <textarea rows={3} maxLength={600} value={shop.paymentNote ?? ""} onChange={(e) => setShop({ paymentNote: e.target.value || undefined })} />
        </Field>
        <Field label={P("پیام بعد از ثبت سفارش")} wide>
          <textarea rows={2} maxLength={300} value={shop.orderNote ?? ""} onChange={(e) => setShop({ orderNote: e.target.value || undefined })} />
        </Field>
        <Field label={P("اطلاعیه‌های نوار بالای سایت (هر خط یکی، حداکثر ۴)")} wide>
          <textarea
            rows={4}
            defaultValue={(shop.announcements ?? []).join("\n")}
            onBlur={(e) => {
              const list = e.target.value.split("\n").map((s) => s.trim().slice(0, 100)).filter(Boolean).slice(0, 4);
              setShop({ announcements: list.length ? list : undefined });
            }}
          />
        </Field>
      </div>
      <p className="muted">{P("تیترها، عکس‌ها و متن‌های صفحه‌ی اول را مستقیم روی خود سایت ویرایش کنید.")}</p>
    </div>
  );
}
