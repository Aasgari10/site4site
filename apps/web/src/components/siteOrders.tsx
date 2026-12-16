// Shared pieces of site build orders: status labels, the order form (opened from the editor) and the
// message thread used by the customer's "my orders" page, the admin's orders tab and support tickets.

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ApiError, api, type SiteOrderLine, type SiteOrderStatus, type SiteOrderSummary, type SiteOrderTier } from "../api";
import { DEPOSIT_PERCENT, PACKAGES } from "../packages";
import { useAuth } from "../auth";
import { useLang } from "../site4site/lang";
import { P, Pf, dateLocale, numLocale, panelLang, pnum } from "./shop/panelLang";

export const SITE_ORDER_STATUS = (): Record<SiteOrderStatus, { label: string; tone: "ok" | "wait" | "fail" | "new" }> => ({
  NEW: { label: P("تأیید اولیه"), tone: "wait" },
  CONFIRMED: { label: P("تأیید شده"), tone: "new" },
  BUILDING: { label: P("در حال ساخت"), tone: "wait" },
  PREVIEW: { label: P("آماده‌ی بررسی"), tone: "new" },
  DELIVERED: { label: P("تحویل شد"), tone: "ok" },
  CANCELED: { label: P("لغو شد"), tone: "fail" },
  REFUNDED: { label: P("بیعانه برگشت داده شد"), tone: "fail" },
});

/** The statuses in English, for the English site. */
export const SITE_ORDER_STATUS_EN: Record<SiteOrderStatus, string> = {
  NEW: "First confirmation",
  CONFIRMED: "Confirmed",
  BUILDING: "Building",
  PREVIEW: "Ready for review",
  DELIVERED: "Delivered",
  CANCELED: "Canceled",
  REFUNDED: "Deposit refunded",
};

/** A status's label and tone; an unknown value (an old name in a stored history) shows as itself. */
const statusOf = (status: string) => SITE_ORDER_STATUS()[status as SiteOrderStatus] ?? { label: status, tone: "wait" as const };

/** A status's name in the page's language. */
export function useStatusName() {
  const { t } = useLang();
  return (status: string) => t(SITE_ORDER_STATUS_EN[status as SiteOrderStatus] ?? status, statusOf(status).label);
}

export function StatusPill({ status }: { status: SiteOrderStatus }) {
  const s = statusOf(status);
  const name = useStatusName();
  return <span className={`status-pill so-${s.tone}`}>{name(status)}</span>;
}

/** The order's conversation: messages from both sides and the status changes, oldest first, with a box to write. */
export function OrderThread({
  lines,
  me,
  onSend,
  closed,
  minLength = 1,
}: {
  lines: SiteOrderLine[];
  me: "customer" | "admin";
  onSend: (text: string) => Promise<void>;
  /** When set, the conversation is closed: this note shows instead of the box to write. */
  closed?: string;
  minLength?: number;
}) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const end = useRef<HTMLDivElement>(null);
  const { t, date, fa } = useLang();
  const name = useStatusName();
  const time = (at: string) => new Date(at).toLocaleTimeString(fa ? numLocale() : "en-US", { hour: "2-digit", minute: "2-digit" });
  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
  }, [lines.length]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!text.trim() || busy) return;
    setBusy(true);
    setError(null);
    try {
      await onSend(text.trim());
      setText("");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t("The message was not sent", P("پیام فرستاده نشد")));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="so-thread">
      <div className="so-lines">
        {lines.length === 0 && <p className="muted small center">{t("No messages yet.", P("هنوز پیامی نیست."))}</p>}
        {lines.map((l, i) =>
          l.from === "system" ? (
            <p key={i} className="so-sys">
              {t("Status", P("وضعیت"))}: {l.status ? name(l.status) : "—"} · {date(l.at)}
            </p>
          ) : (
            <div key={i} className={`so-msg ${l.from === me ? "mine" : ""}`}>
              <b>{l.from === "admin" ? t("site4site support", P("پشتیبانی site4site")) : me === "admin" ? t("Customer", P("مشتری")) : t("You", P("شما"))}</b>
              <p dir="auto">{l.text}</p>
              <small>
                {date(l.at)} · {time(l.at)}
              </small>
            </div>
          ),
        )}
        <div ref={end} />
      </div>
      {closed ? (
        <p className="so-closed muted small center">{closed}</p>
      ) : (
        <form className="so-write" onSubmit={submit}>
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} minLength={minLength} maxLength={2000} placeholder={t("Write your message…", P("پیامتان را بنویسید…"))} aria-label={t("Message", P("پیام"))} />
          <button className="btn" disabled={busy || text.trim().length < minLength}>
            {busy ? "…" : t("Send", P("فرستادن"))}
          </button>
        </form>
      )}
      {error && <p className="error small">{error}</p>}
    </div>
  );
}

/**
 * The order form of the editor. `save` saves the editor first and returns the document id, so the order
 * always carries the latest design.
 */
export function OrderDialog({ title, save, onClose, onDone }: { title: string; save: () => Promise<string | null>; onClose: () => void; onDone: (order: SiteOrderSummary) => void }) {
  const { user } = useAuth();
  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [business, setBusiness] = useState(title);
  const [note, setNote] = useState("");
  const [tier, setTier] = useState<SiteOrderTier | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [placed, setPlaced] = useState<SiteOrderSummary | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy && !placed) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, busy, placed]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!tier) return setError(P("یک بسته را انتخاب کنید"));
    setBusy(true);
    setError(null);
    try {
      const resumeId = await save();
      if (!resumeId) throw new ApiError(0, "SAVE", P("طرح ذخیره نشد؛ دوباره تلاش کنید"));
      const { order } = await api.siteOrders.create({ resumeId, name, phone, business: business || undefined, note: note || undefined, tier });
      setPlaced(order);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : P("سفارش ثبت نشد"));
    } finally {
      setBusy(false);
    }
  }

  if (placed)
    return (
      <div className="so-modal" role="dialog" aria-modal="true" aria-label={P("سفارش ثبت شد")}>
        <div className="so-box stack so-placed">
          <span className="so-placed-ic" aria-hidden="true">
            ✓
          </span>
          <h2>{P("سفارش شما ثبت شد")}</h2>
          <p>
            {P("کد پیگیری:")} <b className="ltr">{placed.code}</b>
          </p>
          <p className="muted">
            {P("سفارش در وضعیت «تأیید اولیه» است.")} <b>{P("در اسرع وقت با شما تماس گرفته خواهد شد")}</b> {P("تا جزئیات کار و قیمت نهایی را بگوییم و پرداخت بیعانه")}
            ({DEPOSIT_PERCENT.toLocaleString(numLocale())}{P("٪ قیمت) را هماهنگ کنیم. بعد از دریافت بیعانه، سفارش «تأیید شده» می‌شود.")}
          </p>
          <button type="button" className="btn" onClick={() => onDone(placed)}>
            {P("دیدن سفارش")}
          </button>
        </div>
      </div>
    );

  return (
    <div className="so-modal" role="dialog" aria-modal="true" aria-label={P("ثبت سفارش")} onClick={() => !busy && onClose()}>
      <form className="so-box stack" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <div>
          <h2>{P("ثبت سفارش سایت")}</h2>
          <p className="muted small">{P("همین طرحی که ساخته‌اید برای ما فرستاده می‌شود. در اسرع وقت با شما تماس می‌گیریم؛ پیام‌ها و وضعیت سفارش را در «سفارش‌های من» می‌بینید.")}</p>
        </div>
        <label className="field">
          <span>{P("نام و نام خانوادگی")}</span>
          <input value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={80} autoComplete="name" />
        </label>
        <label className="field">
          <span>{P("شماره‌ی موبایل")}</span>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} required maxLength={20} inputMode="tel" dir="ltr" autoComplete="tel" placeholder="09…" />
        </label>
        <label className="field">
          <span>{P("نام کسب‌وکار")}</span>
          <input value={business} onChange={(e) => setBusiness(e.target.value)} maxLength={120} />
        </label>
        <fieldset className="so-tiers">
          <legend>{P("بسته")}</legend>
          {PACKAGES.map((p) => (
            <label key={p.key} className={tier === p.key ? "on" : ""}>
              <input type="radio" name="tier" value={p.key} checked={tier === p.key} onChange={() => setTier(p.key)} />
              <b>
                {p.name} <small>({p.kind})</small>
              </b>
              <span>
                {pnum(p.supportMonths)} {P("ماه پشتیبانی · از")} {pnum(p.from)} {P("میلیون تومان")}
              </span>
            </label>
          ))}
          <small className="muted">
            {DEPOSIT_PERCENT.toLocaleString(numLocale())}{P("٪ قیمت بیعانه است، بعد از تماس ما و توافق روی قیمت (کارت‌به‌کارت؛ شماره‌ی کارت را تلفنی می‌گوییم). باقی را وقتی می‌پردازید که سایت آماده را دیدید و تأیید کردید؛ اگر نپسندید، بیعانه برمی‌گردد.")}{" "}
            <a href="/terms" target="_blank" rel="noopener">
              {P("قوانین")}
            </a>
          </small>
        </fieldset>
        <label className="field">
          <span>{P("توضیحات (اختیاری)")}</span>
          <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} maxLength={2000} placeholder={P("مثلاً دامنه‌ی دلخواه، بخش‌هایی که لازم دارید یا زمان تحویل")} />
        </label>
        {error && <p className="error">{error}</p>}
        <div className="row gap so-actions">
          <button type="button" className="btn ghost" onClick={onClose} disabled={busy}>
            {P("انصراف")}
          </button>
          <button className="btn" disabled={busy}>
            {busy ? P("در حال ثبت…") : P("ثبت سفارش")}
          </button>
        </div>
      </form>
    </div>
  );
}
