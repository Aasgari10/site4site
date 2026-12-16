// The short guide shown when a visitor opens a template to try: a see-through dark layer over the page
// with the button being explained left clear, and a card beside it. It comes back on every visit unless
// the visitor ticks "don't show again" (kept in this browser). On phones some buttons sit in the «ابزارها»
// menu, so the guide opens that menu for the steps that point into it.

import { useCallback, useEffect, useLayoutEffect, useMemo, useState } from "react";
import { useLang } from "../site4site/lang";

const OFF_KEY = "s4s-try-tour-off";

/** Whether the visitor asked a guide (by its key) not to come back. */
export function tourIsOff(key = OFF_KEY): boolean {
  try {
    return localStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}

function turnOff(key: string) {
  try {
    localStorage.setItem(key, "1");
  } catch {
    /* storage blocked: the guide simply shows again next time */
  }
}

export type Step = {
  /** CSS selector of the button to leave clear; none for a card in the middle of the screen. */
  target?: string;
  /** The step points into the phone's «ابزارها» menu, which is opened for it. */
  inTools?: boolean;
  title: string;
  text: string;
};

type Props = {
  /** What a visitor can do on this kind of site, for the first card ("یک سانس رزرو کنید"). */
  firstTry: string;
  /** What the manager panel holds on this kind of site. */
  manages: string;
  /** Open or close the phone tools menu. */
  onTools: (open: boolean) => void;
  onClose: () => void;
};

type TourProps = {
  steps: Step[];
  /** The localStorage key that «دیگر نمایش نده» sets. */
  offKey: string;
  label: string;
  /** Open or close the phone tools menu, for steps marked inTools. */
  onTools?: (open: boolean) => void;
  onClose: () => void;
};

const isPhone = () => window.matchMedia("(max-width: 760px)").matches;

/** The first matching element that is actually on screen. */
function visible(selector: string): HTMLElement | null {
  for (const el of document.querySelectorAll<HTMLElement>(selector)) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) return el;
  }
  return null;
}

/** The guide for a template being tried: the site's own buttons, one by one. */
export function TryTour({ firstTry, manages, onTools, onClose }: Props) {
  const phone = isPhone();
  const { t: tr } = useLang();
  const steps = useMemo<Step[]>(
    () => [
      { title: tr("Welcome to the live demo 👋", "به نسخه‌ی آزمایشی خوش آمدید 👋"), text: tr(`Everything here really works. Look around and ${firstTry}; anything you change stays in this browser only.`, `این سایت کاملاً کار می‌کند. صفحه‌ها را بگردید و ${firstTry}؛ هر چیزی که این‌جا تغییر دهید فقط در همین مرورگر می‌ماند.`) },
      ...(phone
        ? [{ target: ".ws-bar .ws-more", title: tr("🧰 Tools", "🧰 ابزارها"), text: tr("The site's tools live here: other pages, the admin panel, editing, and phone or desktop view. We'll show them one by one.", "ابزارهای سایت این‌جا جمع شده‌اند: رفتن به صفحه‌های دیگر، پنل مدیریت، ویرایش و نمای موبایل و کامپیوتر. در مرحله‌های بعد یکی‌یکی نشانتان می‌دهیم.") }]
        : []),
      { target: ".ws-bar .ws-try-manage", inTools: true, title: tr("⚙️ Admin panel", "⚙️ پنل مدیریت"), text: tr(`See the site the way its owner does. ${manages}.`, `سایت را از دید صاحب کسب‌وکار ببینید: ${manages}.`) },
      { target: phone ? ".ws-tools .ws-edit-tools" : ".ws-bar .ws-edit-bar", inTools: phone, title: tr("✏️ Edit", "✏️ ویرایش"), text: tr("Switch it on and tap any text or picture to change it in place; switch it off to try buttons and links.", "روشنش کنید و روی هر متن یا عکس بزنید تا همان‌جا تغییرش دهید؛ برای امتحان دکمه‌ها و لینک‌ها خاموشش کنید.") },
      { target: ".ws-bar .ws-seg", inTools: true, title: tr("📱 Phone & desktop", "📱 موبایل و کامپیوتر"), text: tr("See the site at phone and desktop size.", "سایت را در اندازه‌ی گوشی و کامپیوتر ببینید.") },
      { target: phone ? ".ws-bar .ws-show-m" : ".ws-tools .ws-show-full", title: tr("👁 View", "👁 نمایش"), text: tr("See the site full screen with no toolbar — just as visitors will.", "سایت را در کل صفحه، بدون نوار ابزار، ببینید؛ درست مثل بازدیدکننده‌های سایت.") },
      { target: ".ws-bar .so-order-btn", title: tr("🛒 Order", "🛒 ثبت سفارش"), text: tr("Like it? Order this template with your own business name, colours and content.", "پسندیدید؟ همین قالب را با اسم، رنگ و محتوای کسب‌وکار خودتان سفارش دهید.") },
    ],
    [firstTry, manages, phone, tr],
  );
  return <Tour steps={steps} offKey={OFF_KEY} label={tr("Demo guide", "راهنمای امتحان قالب")} onTools={onTools} onClose={onClose} />;
}

/** A guide: a see-through layer, the explained element left clear, and a card with the steps. */
export function Tour({ steps, offKey, label, onTools, onClose }: TourProps) {
  const { t: tr, dir } = useLang();
  const phone = isPhone();
  const [i, setI] = useState(0);
  const [off, setOff] = useState(false);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const step = steps[i]!;

  // open the phone tools menu for the steps that point into it
  useEffect(() => {
    if (phone) onTools?.(Boolean(step.inTools));
  }, [phone, step, onTools]);

  const measure = useCallback(() => {
    if (!step.target) return setRect(null);
    const el = visible(step.target);
    setRect(el ? el.getBoundingClientRect() : null);
  }, [step]);

  useLayoutEffect(() => {
    measure();
    // the tools menu opens in the same moment: measure again once it is laid out
    const t = window.setTimeout(measure, 60);
    window.addEventListener("resize", measure);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  // a step whose button this site does not have is skipped
  useEffect(() => {
    if (!step.target) return;
    const t = window.setTimeout(() => {
      if (!visible(step.target!)) setI((n) => (n < steps.length - 1 ? n + 1 : n));
    }, 120);
    return () => window.clearTimeout(t);
  }, [step, steps.length]);

  const close = () => {
    if (off) turnOff(offKey);
    if (phone) onTools?.(false);
    onClose();
  };
  const last = i === steps.length - 1;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // the card sits under the button when there is room, else above it; in the middle for the first card
  const pad = 6;
  const cardStyle: React.CSSProperties = {};
  if (rect) {
    const w = Math.min(phone ? 340 : 440, window.innerWidth - 24);
    const H = 260; // about the card's height
    const vh = window.innerHeight;
    cardStyle.width = w;
    if (rect.bottom + 14 + H < vh) {
      cardStyle.top = rect.bottom + 14;
    } else if (rect.top - 14 - H > 0) {
      cardStyle.bottom = vh - rect.top + 14;
    } else {
      // a tall element (the panel's tab list): beside it, level with its top
      cardStyle.top = Math.max(12, Math.min(vh - H - 12, rect.top + 40));
      const side = rect.left > w + 28 ? rect.left - w - 14 : rect.right + 14;
      cardStyle.left = Math.max(12, Math.min(window.innerWidth - w - 12, side));
    }
    if (cardStyle.left === undefined) cardStyle.left = Math.max(12, Math.min(window.innerWidth - w - 12, rect.left + rect.width / 2 - w / 2));
  }

  return (
    <div className={`tt${phone ? "" : " wide"}`} role="dialog" aria-modal="true" aria-label={label} dir={dir}>
      {rect ? (
        <div className="tt-hole" style={{ top: rect.top - pad, left: rect.left - pad, width: rect.width + pad * 2, height: rect.height + pad * 2 }} />
      ) : (
        <div className="tt-dim" />
      )}
      <div className={`tt-card${rect ? "" : " mid"}`} style={cardStyle}>
        <button type="button" className="tt-x" aria-label={tr("Close guide", "بستن راهنما")} onClick={close}>
          ×
        </button>
        <b>{step.title}</b>
        <p>{step.text}</p>
        <div className="tt-dots" aria-label={tr(`Step ${i + 1} of ${steps.length}`, `مرحله‌ی ${i + 1} از ${steps.length}`)}>
          {steps.map((_, k) => (
            <i key={k} className={k === i ? "on" : ""} />
          ))}
        </div>
        <div className="tt-acts">
          <label className="tt-off">
            <input type="checkbox" checked={off} onChange={(e) => setOff(e.target.checked)} />
            {tr("Don't show again", "دیگر نمایش نده")}
          </label>
          {i > 0 && (
            <button type="button" className="tt-btn ghost" onClick={() => setI(i - 1)}>
              {tr("Back", "قبلی")}
            </button>
          )}
          <button type="button" className="tt-btn" onClick={() => (last ? close() : setI(i + 1))}>
            {last ? tr("Let's go", "شروع کنید") : tr("Next", "بعدی")}
          </button>
        </div>
      </div>
    </div>
  );
}
