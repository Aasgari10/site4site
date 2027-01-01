// Site workspace: the live website with click-to-edit, page and device switches, and the side panel
// (settings and the assistant). "Show" turns the same workspace into a full-screen view.
// Empty content is filled with sample text and pictures; publishing uses only the user's own content.

import { SHOWCASE_COLORS } from "../hub/showcase";
import { useEffect, useMemo, useRef, useState, type FormEvent, type MouseEvent, type ReactNode } from "react";
import { useBackStep } from "../lib/backStep";
import { createPortal } from "react-dom";
import { applyHiddenFields, changeCart, emptyVisitor, toggleWishlist, variantKey, type ResumeData, type Theme, type Visitor } from "@rb/schema";
import { getTemplate, isDummyUrl, pageTitle, resolvePage, siteTheme, withPlaceholders } from "@rb/templates";
import { newId } from "./editor/list";
import { EditPopover, type EditTarget } from "./site-edit/EditPopover";
import { PreviewGuard } from "./PreviewGuard";
import { SitePanel, type PanelTab } from "./site-edit/SitePanel";
import { AI_ENABLED } from "../features";
import { getAt, isItemPath, removeItem, setAt } from "./site-edit/paths";
import { SiteInbox } from "./shop/SiteInbox";
import { ShopManager } from "./shop/ShopManager";
import { SeoPanel } from "./shop/SeoPanel";
import { onSampleChange, resetSampleInbox, sampleAccountAction, sampleBookingVisitor, sampleMessagesApi, sampleOrder, sampleShopFor, sampleSiteForm, sampleVisitor, touchSample } from "./shop/sampleData";
import { ShopApiContext } from "./shop/shopApi";
import { TryTour, tourIsOff } from "./TryTour";
import { trackVisit } from "../lib/visit";
import { api } from "../api";
import { useLang } from "../site4site/lang";
import { P, setPanelLang } from "./shop/panelLang";

type Device = "desktop" | "mobile";

const MOBILE_WIDTH = 390;

/** Fields that must keep a value: the name, and the main title of every item. */
const REQUIRED = /^basics\.fullName$|\.(title|position|company|institution|name|period)$/;
/** Templates show these fields in place of an empty one, so clearing one clears its stand-in too. */
const STAND_IN: Record<string, string> = { "site.aboutText": "basics.summary", "site.aboutImage": "basics.avatarUrl", "site.address": "basics.location" };

/** Remembers (or forgets) that a top-level field was emptied on purpose, so no sample fills it. */
function markCleared(data: ResumeData, path: string, empty: boolean): ResumeData {
  if (path.includes("[")) return data; // fields of items are never filled with samples one by one
  const paths = [path, ...(STAND_IN[path] ? [STAND_IN[path]!] : [])];
  const now = (data.site?.clearedFields ?? []).filter((p) => !paths.includes(p));
  const clearedFields = empty ? [...now, ...paths] : now;
  return { ...data, site: { gallery: [], ...data.site, clearedFields } };
}

type Props = {
  data: ResumeData;
  theme: Theme;
  onThemeChange: (theme: Theme) => void;
  onDataChange: (data: ResumeData) => void;
  /** Publishing controls for the panel's last tab. */
  /** Shown at the start of the workspace bar (title, save state, …). */
  /** Shown at the start of the bar; a function gets the edit switch to place among its own buttons. */
  bar?: ReactNode | ((editSwitch: ReactNode) => ReactNode);
  /** A template being tried: puts everything back as the template comes (the managers' reset button). */
  onRestart?: () => void;
  /** Saved resume id (absent for an unsaved draft); the shop panel needs it to list orders. */
  resumeId?: string;
};

export function Preview({ data: raw, theme, onThemeChange, onDataChange, bar, resumeId, onRestart }: Props) {
  const { t, lang, dir } = useLang();
  // the template manager and its dialogs speak the visitor's language too (a customer's real panel is RTL)
  setPanelLang(lang);
  const site = getTemplate(theme.templateId);
  const [inboxOpen, setInboxOpen] = useState(false);
  const [formNote, setFormNote] = useState<string | null>(null);
  // Each template may bring its own example persona and pictures.
  const templateSample = useMemo(() => site.sample?.(raw.locale), [site, raw.locale]);
  const shown = withPlaceholders(raw, templateSample);
  // The content before the last change, for "undo" when a change breaks the preview.
  const current = useRef(raw);
  const before = useRef<ResumeData | null>(null);
  useEffect(() => {
    if (current.current !== raw) {
      before.current = current.current;
      current.current = raw;
    }
  }, [raw]);
  const data = applyHiddenFields(shown, theme.hiddenFields);
  // The colors the site is drawn with: the template's own page colors until the user picks others.
  const effective = siteTheme(theme);
  const changeTheme = (next: Theme) => {
    const page = ["background", "surface", "text", "mutedText"] as const;
    if (page.some((k) => next.colors[k] !== effective.colors[k])) return onThemeChange({ ...next, colorsFor: next.templateId });
    // Untouched page colors stay as stored (the template's own colors are not copied into the theme).
    const { background, surface, text, mutedText } = theme.colors;
    onThemeChange({ ...next, colors: { ...next.colors, background, surface, text, mutedText } });
  };
  // Editing starts off: the template is first seen and used as the real site; the switch turns it on.
  const [editing, setEditing] = useState(false);
  // The template's page script (a song player, tabs that follow the pointer) runs on the preview too.
  const frame = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!site.script || !frame.current) return;
    try {
      new Function("document", site.script)(frame.current);
    } catch {
      // The preview still works without it, as the published page does.
    }
  });
  const [full, setFull] = useState(false);
  // In full-screen view the bar hides behind a small button.
  const [barOpen, setBarOpen] = useState(false);
  useEffect(() => setBarOpen(false), [full]);
  const [panel, setPanel] = useState(AI_ENABLED);
  const [tab, setTab] = useState<PanelTab>("assistant");
  const [target, setTarget] = useState<EditTarget | null>(null);
  const [device, setDevice] = useState<Device>("desktop");
  const [requestedPage, setPage] = useState("/");
  // Shop templates: the preview keeps its own cart and wishlist, as a visitor's browser would.
  const [visitor, setVisitor] = useState<Visitor>(emptyVisitor);
  const [shopOpen, setShopOpen] = useState(false);
  const [seoOpen, setSeoOpen] = useState(false);
  /** Phones: the tools fold into one menu under the bar. */
  const [toolsOpen, setToolsOpen] = useState(false);
  /** Sites without a shop manager: SEO and messages sit under one "Manage" button. */
  // Back closes what is open over the template (the manager, SEO, messages, full view, the phone tools menu)
  useBackStep(shopOpen, () => {
    setShopOpen(false);
    setShopFocus(undefined);
  });
  useBackStep(seoOpen, () => setSeoOpen(false));
  useBackStep(inboxOpen, () => setInboxOpen(false));
  useBackStep(full, () => setFull(false));
  useBackStep(toolsOpen, () => setToolsOpen(false));
  useBackStep(target !== null, () => setTarget(null));
  const [manageOpen, setManageOpen] = useState<{ top: number; left: number } | null>(null);
  const [shopFocus, setShopFocus] = useState<string | undefined>();
  const pages = site.pages?.(data) ?? ["/"];
  const page = resolvePage(site, data, requestedPage) ?? "/";
  // A new page opens at its top, as on the published site; a link to a place on the page (#…) keeps it.
  const keepScroll = useRef(false);
  useEffect(() => {
    if (keepScroll.current) {
      keepScroll.current = false;
      return;
    }
    frame.current?.closest(".ws-view")?.scrollTo({ top: 0 });
  }, [page]);

  // Back steps through the pages (and filters, booking days…) visited in the preview, one at a time, as
  // on the published site, instead of leaving the template: each visit owns a history entry. A template's
  // phone menu (a <details> with a menu, burger or drawer class) owns one too, so Back closes it first;
  // a page opened from the menu takes the menu's entry, and the menu closes.
  type SiteState = { sitePage?: string; siteQuery?: Record<string, string>; siteMenu?: boolean };
  const here = useRef({ page: requestedPage, query: visitor.query });
  here.current = { page: requestedPage, query: visitor.query };
  const fromHistory = useRef(false);
  const openMenu = useRef<HTMLDetailsElement | null>(null);
  const skipPop = useRef(0);
  const isMenu = (d: HTMLDetailsElement) => /menu|burger|drawer|-side\b/i.test(d.className);
  useEffect(() => {
    window.history.replaceState({ ...(window.history.state ?? {}), sitePage: requestedPage, siteQuery: visitor.query }, "");
    const onPop = (e: PopStateEvent) => {
      if (skipPop.current > 0) {
        skipPop.current--;
        return;
      }
      const st = e.state as SiteState | null;
      const menu = openMenu.current;
      if (menu && !st?.siteMenu) {
        openMenu.current = null;
        menu.open = false;
        return;
      }
      if (!st || typeof st.sitePage !== "string") return;
      const query = st.siteQuery ?? {};
      const cur = here.current;
      if (st.sitePage === cur.page && JSON.stringify(query) === JSON.stringify(cur.query)) return; // a panel closed: same page
      fromHistory.current = true;
      setPage(st.sitePage);
      setVisitor((v) => ({ ...v, query }));
    };
    // ("toggle" does not bubble, so it is caught on its way down, in the capture phase.)
    const el = frame.current;
    const onToggle = (e: Event) => {
      const d = e.target;
      if (!(d instanceof HTMLDetailsElement) || !isMenu(d)) return;
      if (d.open && openMenu.current !== d) {
        openMenu.current = d;
        window.history.pushState({ ...(window.history.state ?? {}), siteMenu: true }, "");
      } else if (!d.open && openMenu.current === d) {
        openMenu.current = null;
        if ((window.history.state as SiteState | null)?.siteMenu) {
          skipPop.current++;
          window.history.back();
        }
      }
    };
    // A menu link to the page already shown changes nothing, so the menu is closed here.
    const onMenuLink = (e: Event) => {
      const menu = openMenu.current;
      const a = (e.target as Element).closest?.("a");
      if (!menu || !a || !menu.contains(a)) return;
      setTimeout(() => {
        if (openMenu.current === menu) menu.open = false;
      }, 60);
    };
    window.addEventListener("popstate", onPop);
    el?.addEventListener("toggle", onToggle, true);
    el?.addEventListener("click", onMenuLink, true);
    return () => {
      window.removeEventListener("popstate", onPop);
      el?.removeEventListener("toggle", onToggle, true);
      el?.removeEventListener("click", onMenuLink, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (fromHistory.current) {
      fromHistory.current = false;
      return;
    }
    const st = (window.history.state ?? {}) as SiteState;
    if (!st.siteMenu && st.sitePage === requestedPage && JSON.stringify(st.siteQuery ?? {}) === JSON.stringify(visitor.query)) return;
    const next = { sitePage: requestedPage, siteQuery: visitor.query };
    if (st.siteMenu) window.history.replaceState(next, "");
    else window.history.pushState(next, "");
    // Another page closes the phone menu.
    const menu = openMenu.current;
    openMenu.current = null;
    if (menu) menu.open = false;
  }, [requestedPage, visitor.query]);

  // Some templates have their own color (HomeMart burgundy, Zarin gold): a site still on the starting
  // navy gets it (a color the user picked stays).
  useEffect(() => {
    // (any other template: the color it is shown with in the gallery, e.g. Gorizgah's red)
    const own = ({ "homemart-shop": "#800E2F", "zarin-shop": "#B08D57", "shirin-shop": "#F2474B", "pulad-site": "#F5094B", "papo-shop": "#FF782D", "arka-site": "#141414" } as Record<string, string>)[theme.templateId] ?? SHOWCASE_COLORS[theme.templateId];
    if (own && theme.colors.primary.toUpperCase() === "#1E3A5F") onThemeChange({ ...theme, colors: { ...theme.colors, primary: own } });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [theme.templateId, theme.colors.primary]);

  // Shop templates: the customer's side (signing in, orders, tickets, comments) runs on the sample
  // shop activity that the shop manager shows too, kept in this browser only.
  const sampleShop = sampleShopFor(raw.site?.shop, templateSample?.site?.shop);
  // The site's forms (bookings, messages, sign-ups) go into a sample inbox that follows the site's own hours.
  const demoShop = { ...sampleShop, schedule: data.site?.shop?.schedule };
  const hasBookings = Boolean(site.bookings || site.studio || site.clinic || site.escape || site.rental || site.stay);
  const [, setSampleRound] = useState(0);
  useEffect(() => {
    const stop = onSampleChange(() => setSampleRound((n) => n + 1));
    touchSample();
    const timer = setInterval(touchSample, 60000);
    return () => {
      stop();
      clearInterval(timer);
    };
  }, [site.shop]);
  const shownVisitor: Visitor = site.shop
    ? { ...visitor, ...sampleVisitor(sampleShop, page), ...(hasBookings ? sampleBookingVisitor(demoShop, page, visitor.query, true) : {}) }
    : visitor;

  // Esc leaves the full-screen view (an open popover closes first).
  useEffect(() => {
    if (!full) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !target && setFull(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [full, target]);

  /**
   * What of a product was clicked, when it can be edited on the page: the nearest element whose text is one
   * of the product's texts (its name, description, a film's director or line from the review), or one of its
   * pictures. Null for anything else (a price, a button), which the manager edits.
   */
  const productTarget = (el: Element, card: HTMLElement): EditTarget | null => {
    const id = card.dataset.product!;
    const p = (shown.site?.shop?.products ?? []).find((x) => x.id === id);
    if (!p) return null;
    const base = `site.shop.products[${id}]`;
    const at = (n: Element) => {
      const r = n.getBoundingClientRect();
      return { top: r.top, bottom: r.bottom, left: r.left, right: r.right };
    };
    const img = el.closest("img");
    if (img) {
      const src = img.getAttribute("src") ?? "";
      const i = p.images.findIndex((u) => u && (src === u || src.endsWith(u) || u.endsWith(src)));
      if (i >= 0) return { path: `${base}.images.${i}`, kind: "image", label: P("عکس"), rect: at(img) };
      if (p.film?.backdrop && (src === p.film.backdrop || src.endsWith(p.film.backdrop))) return { path: `${base}.film.backdrop`, kind: "image", label: P("تصویر پس\u200cزمینه"), rect: at(img) };
    }
    // compared without spaces: a name drawn in two lines (two spans) reads as one word in textContent
    const norm = (t: string | null | undefined) => (t ?? "").replace(/[«»"“”\s]/g, "");
    const fields: { key: string; value?: string; kind: EditTarget["kind"]; label: string; part?: boolean }[] = [
      { key: "name", value: p.name, kind: "text", label: site.cinema ? P("نام فیلم") : P("نام") },
      { key: "badge", value: p.badge, kind: "text", label: P("برچسب") },
      { key: "film.director", value: p.film?.director, kind: "text", label: P("کارگردان") },
      { key: "film.country", value: p.film?.country, kind: "text", label: P("کشور") },
      { key: "film.quote", value: p.film?.quote, kind: "multiline", label: P("جمله\u200cی نقد"), part: true },
      { key: "description", value: p.description, kind: "multiline", label: P("توضیح"), part: true },
    ];
    for (let n: Element | null = el; n; n = n === card ? null : n.parentElement) {
      const t = norm(n.textContent);
      if (!t) continue;
      const short = t.replace(/[….]+$/, "");
      const f = fields.find(({ value, part }) => {
        const v = norm(value);
        return Boolean(v) && (v === t || (part === true && short.length >= 10 && v.includes(short)));
      });
      if (f) return { path: `${base}.${f.key}`, kind: f.kind, label: f.label, rect: at(n) };
      if (n.children.length > 3) break; // past the text, into the whole card
    }
    return null;
  };

  // In edit mode a click on a marked text or picture opens its editor; links switch pages.
  const onFrameClick = (e: MouseEvent) => {
    // A product (a film, a service, a room…): its name, text and pictures are edited right where they are;
    // what has no place on the page to edit (price, stock, options) opens it in the manager.
    const el = e.target as Element;
    const product = editing && site.shop && !el.closest("button, input, select, label, textarea") ? el.closest<HTMLElement>("[data-product]") : null;
    if (product) {
      e.preventDefault();
      const inline = productTarget(el, product);
      if (inline) {
        setTarget(inline);
        return;
      }
      setShopFocus(product.dataset.product!);
      setShopOpen(true);
      return;
    }
    // The nearest marked element or link decides: a plain link inside an editable area still navigates.
    const hit = editing ? (e.target as Element).closest<HTMLElement>("[data-edit], a") : null;
    const marked = hit?.hasAttribute("data-edit") ? hit : null;
    if (marked) {
      e.preventDefault();
      const r = marked.getBoundingClientRect();
      setTarget({
        path: marked.dataset.edit!,
        kind: (marked.dataset.editKind as EditTarget["kind"]) ?? "text",
        label: marked.dataset.editLabel ?? "",
        rect: { top: r.top, bottom: r.bottom, left: r.left, right: r.right },
      });
      return;
    }
    // Buttons and links work as on the published site: pages switch here, "#" scrolls,
    // and outside links (email, phone, other sites) open in a new tab so the editor stays open.
    const a = (e.target as Element).closest("a");
    if (!a) return;
    e.preventDefault();
    const to = a.getAttribute("data-page");
    const href = a.getAttribute("href") ?? "";
    // A page link may carry a query (a room or a studio chosen on the booking page): open that page with it.
    if (to?.includes("?")) {
      const url = new URL(to, "http://site");
      setVisitor((v) => ({ ...v, query: Object.fromEntries(url.searchParams) }));
      setPage(url.pathname);
      window.setTimeout(() => frameTop(a), 60);
    } else if (to) {
      // A plain page link starts clean, as on the published site: filters and messages of the last page do not follow.
      setVisitor((v) => (Object.keys(v.query).length ? { ...v, query: {} } : v));
      setPage(to);
    }
    // Links inside the site with a query (a booking day, a month, a blog category or page): open that
    // page with the query, as the published site does, then go to its anchor or the top.
    else if (href.startsWith("/") && !href.startsWith("//")) {
      const url = new URL(href, "http://site");
      setVisitor((v) => ({ ...v, query: Object.fromEntries(url.searchParams) }));
      setPage(url.pathname);
      const anchor = url.hash.slice(1);
      keepScroll.current = Boolean(anchor);
      window.setTimeout(() => (anchor ? document.getElementById(anchor)?.scrollIntoView({ behavior: "smooth", block: "start" }) : frameTop(a)), 60);
    }
    // Project rule: a placeholder link ("#", example.com) takes the visitor to the top of the page.
    else if (isDummyUrl(href)) a.closest(".ws-view")?.scrollTo({ top: 0, behavior: "smooth" });
    else if (href.startsWith("#")) document.getElementById(href.slice(1))?.scrollIntoView({ behavior: "smooth" });
    else if (/^(https?:|mailto:|tel:)/i.test(href)) window.open(href, "_blank", "noopener,noreferrer");
  };

  // Shop forms (cart, wishlist, search, checkout) are answered here instead of by the server.
  /** Scrolls the preview to the top, as a new page would open. */
  const frameTop = (from: Element) => from.closest(".ws-view")?.scrollTo({ top: 0, behavior: "smooth" });

  const onFrameSubmit = (e: FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const action = form.getAttribute("action") ?? "";
    // The pressed button's own name and value count too (a "buy now" button that goes to the checkout).
    const submitter = (e.nativeEvent as SubmitEvent).submitter;
    const fields = Object.fromEntries(new FormData(form, submitter ?? null)) as Record<string, string>;
    if (action.endsWith("/_cart")) {
      const qty = Math.max(0, Math.floor(Number(fields.qty ?? 1)) || 0);
      // Choices come as opt0/opt1 from a product page, or as the stored key from the cart.
      const size = (fields.opt0 ? variantKey([fields.opt0, fields.opt1]) : fields.size) || undefined;
      setVisitor((v) => {
        if (fields.op === "coupon") return { ...v, coupon: fields.code?.trim() || undefined };
        if (fields.op === "wish") return { ...v, wishlist: toggleWishlist(v.wishlist, fields.id!) };
        // As on the published site, the next page is told what went into the cart (?added=<id>), except the cart page itself.
        if (fields.op === "add") return { ...v, cart: changeCart(v.cart, "add", fields.id!, Math.max(1, qty), size), query: (fields.back || page) !== "/cart" ? { added: fields.id! } : v.query };
        if (fields.op === "set") return { ...v, cart: changeCart(v.cart, "set", fields.id!, qty, size) };
        if (fields.op === "remove") return { ...v, cart: changeCart(v.cart, "remove", fields.id!, 0, size) };
        return v;
      });
      if (fields.back && fields.back !== page) setPage(fields.back);
    } else if (action.endsWith("/_account")) {
      // The preview signs in sample customers; their tickets and comments join the sample the manager shows.
      const r = sampleAccountAction(sampleShop, fields, Boolean(raw.site?.shop?.reviewsAutoApprove));
      const query: Record<string, string> = { ...r.query, ...(r.error ? { error: r.error } : r.msg ? { msg: r.msg } : {}) };
      setVisitor((v) => ({ ...v, query }));
      if (r.page) setPage(r.page);
      frameTop(form);
    } else if (action.endsWith("/_order")) {
      // The order joins the sample: the manager shows it as a new order (nothing reaches the server).
      const r = sampleOrder(sampleShop, visitor.cart, visitor.coupon, fields);
      const query: Record<string, string> = r.code ? { code: r.code } : { error: r.error ?? "" };
      setVisitor((v) => (r.code ? { ...v, cart: [], coupon: undefined, query } : { ...v, query }));
      if (r.page) setPage(r.page);
      frameTop(form);
    } else if (action.endsWith("/_form")) {
      // Demo: bookings, messages and sign-ups join the sample inbox (with the server's checks), so the
      // manager shows them right away; nothing reaches the real site.
      const r = sampleSiteForm(demoShop, fields, Boolean(site.shop), hasBookings);
      const where = site.shop ? t("“⚙️ Manage”", "«⚙️ مدیریت»") : t("“📥 Messages”", "«📥 پیام‌ها»");
      setFormNote(
        r.sent === "booking"
          ? t(`Booking sent — code ${r.code}. Find it under ${where} to confirm or cancel it.`, `درخواست نوبت ثبت شد؛ کد پیگیری ${r.code}. آن را در ${where} ببینید و تأیید یا لغو کنید.`)
          : r.sent === "full"
            ? t("That time was just taken — please pick another.", "این زمان دیگر خالی نیست؛ لطفاً زمان دیگری انتخاب کنید.")
            : r.sent === "error"
              ? t("Not sent — please fill in the required fields.", "فرستاده نشد؛ لطفاً فیلدهای لازم را کامل کنید.")
              : r.sent === "newsletter"
                ? t(`Newsletter sign-up saved — see it under ${where}.`, `عضویت خبرنامه ثبت شد؛ در ${where} می‌بینیدش.`)
                : t(`Message sent — see it under ${where}.`, `پیام فرستاده شد؛ در ${where} می‌بینیدش.`),
      );
      window.setTimeout(() => setFormNote(null), 7000);
      if (r.sent === "booking" || r.sent === "contact" || r.sent === "newsletter") {
        form.reset();
        // A booking page starts again from the calendar, as after the published site's redirect.
        if (r.sent === "booking") {
          setVisitor((v) => ({ ...v, query: {} }));
          if (fields.back) setPage(fields.back);
        }
      }
    } else if ((form.getAttribute("method") ?? "get").toLowerCase() === "get" && action.startsWith("/")) {
      // Search boxes and shop filters: open that page with the filled-in fields as its query.
      const query = Object.fromEntries(Object.entries(fields).filter(([, v]) => typeof v === "string" && v.trim()));
      setVisitor((v) => ({ ...v, query }));
      setPage(action);
    }
  };

  const openPanel = (next: PanelTab) => {
    setTab(next);
    setPanel(true);
  };

  /**
   * The edit switch: in the bar's own place when the page asks for it, else among the tools. With a bar of
   * its own, phones get it among the tools instead (the bar keeps "View" in its place there).
   */
  const makeEdit = (where: string) => (
    <button
      type="button"
      role="switch"
      aria-checked={editing}
      className={`ws-edit${where ? ` ${where}` : ""}${editing ? " on" : ""}`}
      title={editing ? t("Editing is on: click any text or image. Turn it off to try buttons and links.", "ویرایش روشن است: روی هر متن یا تصویر کلیک کنید. برای امتحان دکمه‌ها و لینک‌ها خاموشش کنید.") : t("Editing is off: buttons and links work like the real site.", "ویرایش خاموش است: دکمه‌ها و لینک‌ها مثل سایت واقعی کار می‌کنند.")}
      onClick={() => setEditing(!editing)}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4z" />
        <path d="M13.5 6.5l4 4" />
      </svg>
      {t("Edit", "ویرایش")}
      <i aria-hidden="true" />
    </button>
  );
  const barTakesEdit = typeof bar === "function";
  // what the manager holds, for its button and for the guide
  const manageTitleFa = site.shop
    ? site.cinema ? "مدیریت سایت: فیلم‌ها، ژانرها، نظر تماشاگران، اعضا، مقاله‌ها و سئو" : site.stay ? "مدیریت اقامتگاه: رزروها، اتاق‌ها، خدمات اضافه، کدهای تخفیف و بلاگ" : site.rental ? "مدیریت استودیو: رزروها، ساعت کاری، استودیوها، خدمات و بلاگ" : site.escape ? "مدیریت اتاق فرار: رزروها، تقویم سانس‌ها، اتاق‌ها، کارت‌های هدیه و گزارش‌ها" : site.clinic ? "مدیریت مطب: نوبت‌ها، ساعت کاری، تعرفه‌ها، رویدادها و بلاگ" : site.studio ? "مدیریت آتلیه: پیام‌ها و رزروها، پکیج‌ها، تیم، بلاگ" : site.services ? "مدیریت سایت: خدمات، فروشگاه، سفارش‌ها و بلاگ" : site.menu && site.sells ? "مدیریت سایت: منو، فروشگاه، سفارش‌ها و QR کد" : site.menu ? "مدیریت سایت: منو، QR کد و محتوای صفحه‌ها" : site.gym ? "مدیریت باشگاه: رزرو کلاس‌ها، برنامه‌ی هفتگی، اشتراک‌ها، فروشگاه، رویدادها و بلاگ" : site.cake ? "مدیریت شیرینی‌پزی: سفارش‌ها، کیک‌های سفارشی، محصولات، کدهای تخفیف و بلاگ" : site.gold ? "مدیریت طلافروشی: نرخ روز طلا، محصولات، سفارش‌ها، کدهای تخفیف و گزارش‌ها" : "مدیریت فروشگاه: سفارش‌ها، محصولات، تیکت‌ها و گزارش‌ها"
    : "مدیریت سایت: سئو و پیام‌های فرم تماس";
  const manageTitle = t(site.shop ? "Manage the site: bookings, orders, items, content and reports" : "Manage the site: SEO and contact-form messages", manageTitleFa);
  const firstTry = site.escape ? t("book a session", "یک سانس رزرو کنید") : site.cinema ? t("browse the films and leave a review", "فیلم‌ها را ببینید و نظر بدهید") : site.clinic || site.studio || site.rental || site.stay || site.gym || site.bookings ? t("make a booking", "یک نوبت یا رزرو ثبت کنید") : site.shop ? t("add something to the cart and order it", "محصولی به سبد اضافه کنید و سفارش دهید") : t("try the contact form", "فرم تماس را امتحان کنید");
  // the guide for a template being tried: every visit, until the visitor asks it not to come back
  const [tour, setTour] = useState(() => !resumeId && !tourIsOff());
  // trying a template counts as a visit to it (the admin overview lists the templates people try)
  useEffect(() => {
    if (!resumeId) trackVisit(`/try/${theme.templateId}`);
  }, [resumeId, theme.templateId]);
  const showButton = (where: string) => (
    <button type="button" className={`ws-chip primary ${where}`} title={t("See the site full screen", "دیدن سایت در کل صفحه")} onClick={() => setFull(true)}>
      {icon("M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z M12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z")}
      {t("View", "نمایش")}
    </button>
  );

  const icon = (d: string) => (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} />
    </svg>
  );
  const workspace = (
    <div className={`ws${full ? " full" : ""}${full && barOpen ? " bar-open" : ""}`} dir={dir}>
      {full && !barOpen && (
        <button type="button" className="ws-float" title={t("Show tools", "نمایش ابزارها")} aria-label={t("Show tools", "نمایش ابزارها")} onClick={() => setBarOpen(true)}>
          {icon("M4 7h16 M4 12h16 M4 17h16")}
        </button>
      )}
      {(!full || barOpen) && (
      <div className="ws-bar">
        {full ? (
          <>
            <button type="button" className="ws-icon" title={t("Exit full view", "پایان نمایش")} aria-label={t("Exit full view", "پایان نمایش")} onClick={() => setFull(false)}>
              {icon("M9 6l6 6-6 6")}
            </button>
            <button type="button" className="ws-icon" title={t("Hide tools", "پنهان کردن ابزارها")} aria-label={t("Hide tools", "پنهان کردن ابزارها")} onClick={() => setBarOpen(false)}>
              {icon("M6 6l12 12 M18 6L6 18")}
            </button>
          </>
        ) : (
          typeof bar === "function" ? bar(makeEdit("ws-edit-bar")) : bar
        )}
        {!full && showButton("ws-show-m")}
        <span className="ws-gap" />
        <button type="button" className="ws-chip ws-more" aria-expanded={toolsOpen} onClick={() => setToolsOpen(!toolsOpen)}>
          {icon(toolsOpen ? "M6 6l12 12 M18 6L6 18" : "M4 7h16 M4 12h16 M4 17h16")}
          {t("Tools", "ابزارها")}
        </button>
        {/* a chosen tool closes the phone menu (the page list and the edit switch keep it open) */}
        <div
          className={`ws-tools${toolsOpen ? " open" : ""}`}
          onClick={(e) => {
            const b = (e.target as Element).closest("button");
            if (b && !b.matches(".ws-edit, .ws-seg button, .ws-manage")) setToolsOpen(false);
          }}
        >
        {pages.length > 1 && (
          <select className="ws-select" value={page} onChange={(e) => setPage(e.target.value)} aria-label={t("Page", "صفحه")}>
            {pages.map((p) => (
              <option key={p} value={p}>
                {p === "/" ? t("Home page", "صفحه‌ی اصلی") : pageTitle(data, p) || p}
              </option>
            ))}
          </select>
        )}
        <div className="ws-seg" role="group" aria-label={t("Screen size", "اندازه‌ی نمایش")}>
          <button type="button" aria-pressed={device === "desktop"} title={t("Desktop", "دسکتاپ")} aria-label={t("Desktop", "دسکتاپ")} onClick={() => setDevice("desktop")}>
            {icon("M3.5 5h17v11h-17z M9 20h6 M12 16v4")}
          </button>
          <button type="button" aria-pressed={device === "mobile"} title={t("Phone", "موبایل")} aria-label={t("Phone", "موبایل")} onClick={() => setDevice("mobile")}>
            {icon("M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z M11 18h2")}
          </button>
        </div>
        {!barTakesEdit ? makeEdit("") : !full && makeEdit("ws-edit-tools")}
        {AI_ENABLED && (
        <button
          type="button"
          className="ws-chip"
          aria-pressed={panel}
          title={panel ? t("Close the AI assistant", "بستن کشوی دستیار هوشمند") : t("Open the AI assistant", "باز کردن کشوی دستیار هوشمند")}
          onClick={() => (panel ? setPanel(false) : openPanel("assistant"))}
        >
          {icon("M4 4.5h16v15H4z M9.5 4.5v15 M6 8h1.5 M6 11h1.5")}
          {t("Assistant", "دستیار")}
        </button>
        )}
        {site.shop && (
          <button type="button" className="ws-chip ws-try-manage" title={manageTitle} onClick={() => { setShopFocus(undefined); setShopOpen(true); }}>
            {t("⚙️ Manage", "⚙️ مدیریت")}
          </button>
        )}
        {!site.shop && (site.pages || site.kind === "PORTFOLIO") && (
          <span className="ws-pop">
            <button type="button" className="ws-chip ws-manage ws-try-manage" aria-expanded={Boolean(manageOpen)} title={manageTitle} onClick={(e) => {
                // placed on the page, so the bar's sideways scrolling does not cut it off
                const r = e.currentTarget.getBoundingClientRect();
                setManageOpen(manageOpen ? null : { top: r.bottom + 6, left: r.left });
              }}>
              {t("⚙️ Manage", "⚙️ مدیریت")}
            </button>
            {manageOpen && (
              <span className="ws-menu" role="menu" style={{ top: manageOpen.top, left: manageOpen.left }} onClick={() => setManageOpen(null)}>
                {site.pages && (
                  <button type="button" role="menuitem" title={P("عنوان و توضیح در گوگل، عکس اشتراک‌گذاری و کد Search Console")} onClick={() => setSeoOpen(true)}>
                    {P("🔎 سئو")}
                  </button>
                )}
                {site.kind === "PORTFOLIO" && (
                  <button type="button" role="menuitem" title={P("پیام‌هایی که بازدیدکننده‌ها از فرم تماس سایت فرستاده‌اند")} onClick={() => setInboxOpen(true)}>
                    {P("📥 پیام‌ها")}
                  </button>
                )}
              </span>
            )}
          </span>
        )}
        {!full && showButton("ws-show-full")}
        </div>
      </div>
      )}
      <div className="ws-body">
        <div className="ws-view">
          <div
            ref={frame}
            className={`preview-frame${editing ? " editing" : ""}${device === "mobile" ? " mobile" : ""}`}
            style={{ width: device === "mobile" ? MOBILE_WIDTH : "100%" }}
            onClick={onFrameClick}
            onSubmit={onFrameSubmit}
          >
            <PreviewGuard resetKey={`${page}|${theme.templateId}|${JSON.stringify(raw).length}`} onUndo={before.current ? () => before.current && onDataChange(before.current) : undefined}>
              <site.component data={data} theme={effective} page={page} editing={editing} visitor={shownVisitor} />
            </PreviewGuard>
          </div>
        </div>
        {AI_ENABLED && panel && (!full || barOpen) && (
          <SitePanel
            tab={tab}
            onTab={setTab}
            data={raw}
            theme={effective}
            template={site}
            onData={onDataChange}
            onTheme={changeTheme}
            onClose={() => setPanel(false)}
          />
        )}
      </div>
    </div>
  );

  return (
    <>
      {full ? createPortal(workspace, document.body) : workspace}
      {tour && !full && <TryTour firstTry={firstTry} manages={manageTitle.split(": ")[1] ?? manageTitle} onTools={setToolsOpen} onClose={() => setTour(false)} />}
      {formNote && (
        <div className="ws-form-note" role="status">
          <b>{t("Preview:", "پیش‌نمایش:")}</b> {formNote}
        </div>
      )}
      {inboxOpen &&
        createPortal(
          <div className="shm" dir={dir} role="dialog" aria-label={t("Messages", "پیام‌ها")}>
            <header className="shm-head">
              <h2>{t("📥 Site messages", "📥 پیام‌های سایت")}</h2>
              <button type="button" className="btn small" onClick={() => setInboxOpen(false)}>
                {t("Close and back to the site", "بستن و برگشت به سایت")}
              </button>
            </header>
            <PortfolioInbox resumeId={resumeId} shop={demoShop} onRestart={onRestart} />
          </div>,
          document.body,
        )}
      {seoOpen &&
        createPortal(
          <div className="shm" dir={dir} role="dialog" aria-label={t("SEO & Google", "سئو و گوگل")}>
            <header className="shm-head">
              <h2>{t("🔎 SEO & Google", "🔎 سئو و گوگل")}</h2>
              <button type="button" className="btn small" onClick={() => setSeoOpen(false)}>
                {t("Close and back to the site", "بستن و برگشت به سایت")}
              </button>
            </header>
            <div className="shm-body seo-alone">
              <SeoPanel data={raw} onData={onDataChange} template={site} />
            </div>
          </div>,
          document.body,
        )}
      {shopOpen &&
        createPortal(
          <ShopManager data={raw} sample={templateSample} onData={onDataChange} template={site} cinema={Boolean(site.cinema)} resumeId={resumeId} onRestart={onRestart} focusProductId={shopFocus} menu={Boolean(site.menu)} sells={Boolean(site.sells)} services={Boolean(site.services)} bookings={Boolean(site.bookings)} studio={Boolean(site.studio)} clinic={Boolean(site.clinic)} escape={Boolean(site.escape)} rental={Boolean(site.rental)} stay={Boolean(site.stay)} gold={Boolean(site.gold)} cake={Boolean(site.cake)} gym={Boolean(site.gym)} pet={Boolean(site.pet)} arch={Boolean(site.arch || site.estate)} estate={Boolean(site.estate)} wheel={Boolean(site.wheel)} panel={site.panel} hasBlog={Boolean(site.escape || site.rental || site.stay || site.optionalPages?.some((p) => p.path === "/blog"))} onClose={() => { setShopOpen(false); setShopFocus(undefined); }} />,
          document.body,
        )}
      {target &&
        createPortal(
          <EditPopover
            key={target.path}
            target={target}
            value={getAt(raw, target.path)}
            shown={getAt(shown, target.path)}
            canRemove={isItemPath(target.path)}
            canClear={!REQUIRED.test(target.path)}
            onSave={(value) => {
              if (target.kind === "newlink") {
                // A new way to be reached is added to the user's own links (sample links are replaced).
                const link = value as { type: ResumeData["basics"]["links"][number]["type"]; url: string };
                onDataChange({ ...raw, basics: { ...raw.basics, links: [...raw.basics.links, { id: newId(), ...link }] } });
                setTarget(null);
                return;
              }
              if (target.kind === "newimage") {
                // A new picture joins the user's own list (sample pictures are replaced): a client
                // logo, or by default a gallery picture / certificate.
                const site = raw.site ?? { gallery: [] };
                const image = String(value);
                if (target.path === "projects") {
                  // A new item of the template's list (an event, a record…): the sample ones stay, the new one joins them.
                  const list = raw.projects.length ? raw.projects : shown.projects;
                  onDataChange({ ...raw, projects: [...structuredClone(list), { id: newId(), title: target.label, description: P("متن را این\u200cجا بنویسید."), technologies: [], images: [image] }] });
                  setTarget(null);
                  return;
                }
                if (target.path === "site.shop.banners") {
                  // A new team member (music studio): name, role and a short text are written on the page.
                  const shop = raw.site?.shop ?? shown.site?.shop ?? { categories: [], products: [] };
                  const list = raw.site?.shop?.banners ?? shown.site?.shop?.banners ?? [];
                  onDataChange({ ...raw, site: { ...site, shop: { ...shop, banners: [...structuredClone(list), { id: newId(), title: P("عضو تازه"), kicker: P("سمت"), text: P("معرفی کوتاه"), image }] } } });
                  setTarget(null);
                  return;
                }
                if (target.path === "site.gallery.store") {
                  // A new store of the contact page (bookshop): its name and lines are written on the page.
                  const list = raw.site?.gallery?.length ? raw.site.gallery : (shown.site?.gallery ?? []);
                  onDataChange({ ...raw, site: { ...site, gallery: [...structuredClone(list), { id: newId(), title: P("شعبه\u200cی تازه"), image, description: P("نشانی\\nتلفن\\nساعت کاری") }] } });
                  setTarget(null);
                  return;
                }
                onDataChange({
                  ...raw,
                  site:
                    target.path === "site.clients"
                      ? { ...site, clients: [...(site.clients ?? []), { id: newId(), name: P("مشتری"), image }] }
                      : { ...site, gallery: [...site.gallery, { id: newId(), title: P("مدرک جدید"), image }] },
                });
                setTarget(null);
                return;
              }
              // An emptied extra picture is removed rather than kept as an empty slot.
              const drop = value === "" && target.kind === "image" && /\.\d+$/.test(target.path);
              const empty = value === "" || value === undefined || (Array.isArray(value) && value.length === 0);
              onDataChange(markCleared(setAt(raw, shown, target.path, drop ? undefined : value), target.path, empty));
              setTarget(null);
            }}
            onRemove={() => {
              onDataChange(removeItem(raw, shown, target.path));
              setTarget(null);
            }}
            onClose={() => setTarget(null)}
          />,
          document.body,
        )}
    </>
  );
}


/** The inbox of a site without a manager: the real one once visitors wrote, the sample (demo) one before. */
function PortfolioInbox({ resumeId, shop, onRestart }: { resumeId?: string; shop: Parameters<typeof sampleMessagesApi>[0]; onRestart?: () => void }) {
  const [real, setReal] = useState<boolean | null>(resumeId ? null : false);
  const [round, setRound] = useState(0);
  useEffect(() => {
    if (!resumeId) return setReal(false);
    api.siteMessages(resumeId).then(
      (r) => setReal(r.messages.length > 0),
      () => setReal(false),
    );
  }, [resumeId]);
  const sample = useMemo(() => ({ ...api, ...sampleMessagesApi(shop, false) }), [shop]);
  if (real === null) return <p className="muted shm-hint">{P("در حال بارگذاری…")}</p>;
  return (
    <ShopApiContext.Provider value={real ? api : sample}>
      <div className="shm-body">
        {!real && (
          <p className="shm-sample">
            <span>
              🧪 <b>{P("حالت دمو:")}</b> {P("این پیام‌ها نمونه‌اند؛ از فرم تماس سایت (پیش‌نمایش) هم پیام بفرستید تا این‌جا بیاید. تغییرها فقط در همین مرورگر است و بعد از ۱۰ دقیقه دوری به حالت اول برمی‌گردد.")}
            </span>
            <button
              type="button"
              className="btn ghost small"
              onClick={() => {
                if (!window.confirm(onRestart ? P("همه‌چیز به حالت اول قالب برگردد؟ متن‌ها، عکس‌ها و رنگ‌ها، و پیام‌های نمونه.") : P("همه‌ی تغییرهای دمو پاک شود و پیام‌های نمونه از اول ساخته شوند؟"))) return;
                resetSampleInbox(shop, false);
                onRestart?.();
                setRound((n) => n + 1);
              }}
            >
              {P("↺ ریست داده‌های دمو")}
            </button>
          </p>
        )}
        <SiteInbox key={round} resumeId={real ? resumeId : `sample-${round}`} />
      </div>
    </ShopApiContext.Provider>
  );
}
