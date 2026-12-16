// Tabs of the escape room's manager: gift cards, the events (birthdays, team days…) and where the
// hero picture keeps its subject when a phone crops it.

import { useState } from "react";
import { addDay, formatToman, todayTehran, type ResumeData, type Shop } from "@rb/schema";
import { newId } from "../editor/list";
import { Field, ImagePicker, MoneyInput, readNumber, showNumber } from "./fields";
import { P, Pf, dateLocale, numLocale, panelLang, pnum } from "./panelLang";

type Card = NonNullable<NonNullable<Shop["giftCards"]>["cards"]>[number];

/** Amounts offered on the site when the owner has set none (the same as the template's). */
const DEFAULT_AMOUNTS = [1_000_000, 1_500_000, 2_000_000];

/** A code that is easy to read out on the phone: no 0/O or 1/I. */
function newCode(taken: Set<string>): string {
  const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  for (;;) {
    let c = "GZ-";
    for (let i = 0; i < 6; i++) c += abc[Math.floor(Math.random() * abc.length)];
    if (!taken.has(c)) return c;
  }
}

const faDay = (iso?: string) => (iso ? new Date(`${iso.slice(0, 10)}T12:00:00Z`).toLocaleDateString(dateLocale(), { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" }) : "");

/** Gift cards: what the site's gift page offers, and the cards issued (marked used when a booking spends one). */
export function GiftCards({ shop, setShop }: { shop: Shop; setShop: (s: Partial<Shop>) => void }) {
  const g = shop.giftCards ?? {};
  const cards = g.cards ?? [];
  const amounts = g.amounts?.length ? g.amounts : DEFAULT_AMOUNTS;
  const months = g.months ?? 3;
  const save = (patch: Partial<NonNullable<Shop["giftCards"]>>) => setShop({ giftCards: { ...g, ...patch } });
  const saveCards = (next: Card[]) => save({ cards: next });
  const [draft, setDraft] = useState<{ amount?: number; to: string; from: string; phone: string; note: string }>({ to: "", from: "", phone: "", note: "" });
  const [q, setQ] = useState("");
  const today = todayTehran();
  const status = (c: Card) => (c.usedAt ? "used" : c.expiresAt && c.expiresAt < today ? "expired" : "active");
  const shown = cards.filter((c) => !q.trim() || `${c.code} ${c.to ?? ""} ${c.from ?? ""} ${c.phone ?? ""}`.toLowerCase().includes(q.trim().toLowerCase()));
  const issue = () => {
    const amount = draft.amount ?? amounts[0]!;
    const expires = new Date(`${today}T12:00:00Z`);
    expires.setUTCMonth(expires.getUTCMonth() + months);
    const card: Card = {
      id: newId(),
      code: newCode(new Set(cards.map((c) => c.code))),
      amount,
      to: draft.to.trim() || undefined,
      from: draft.from.trim() || undefined,
      phone: draft.phone.trim() || undefined,
      note: draft.note.trim() || undefined,
      issuedAt: new Date().toISOString(),
      expiresAt: addDay(expires.toISOString().slice(0, 10), 0),
    };
    saveCards([card, ...cards]);
    setDraft({ to: "", from: "", phone: "", note: "" });
  };
  const active = cards.filter((c) => status(c) === "active");
  return (
    <div className="shm-studio shm-gifts">
      <p className="muted">
        {P("درخواست‌های خرید از صفحه‌ی «کارت هدیه» سایت با موضوع «کارت هدیه …» در «📥 پیام‌ها و نوبت‌ها» می‌آیند. بعد از پرداخت، کارت را این‌جا صادر کنید و کدش را به خریدار بدهید. کدی که مشتری هنگام رزرو بنویسد کنار همان رزرو دیده می‌شود؛ بعد از بازی، کارت را «استفاده شد» بزنید.")}
      </p>

      <section className="shm-pack">
        <h3>{P("صفحه‌ی کارت هدیه در سایت")}</h3>
        <div className="shm-pack-lines">
          <span className="muted">{P("مبلغ‌هایی که مشتری انتخاب می‌کند (تا ۶ مبلغ):")}</span>
          {amounts.map((a, i) => (
            <div key={i} className="shm-row">
              <MoneyInput value={a} onChange={(n) => save({ amounts: amounts.map((x, j) => (j === i ? (n ?? 0) : x)).filter((x) => x > 0) })} />
              <button type="button" className="btn ghost small" aria-label={P("حذف مبلغ")} disabled={amounts.length < 2} onClick={() => save({ amounts: amounts.filter((_, j) => j !== i) })}>
                ✕
              </button>
            </div>
          ))}
          {amounts.length < 6 && (
            <button type="button" className="btn ghost small" onClick={() => save({ amounts: [...amounts, (amounts[amounts.length - 1] ?? 1_000_000) + 500_000] })}>
              {P("+ مبلغ")}
            </button>
          )}
        </div>
        <div className="shm-row">
          <Field label={P("مدت اعتبار هر کارت (ماه)")}>
            <input inputMode="numeric" value={showNumber(months)} onChange={(e) => save({ months: Math.max(1, Math.min(36, readNumber(e.target.value) ?? 3)) })} />
          </Field>
        </div>
        <Field label={P("توضیح پرداخت و تحویل (بالای فرم)")} wide>
          <textarea rows={2} maxLength={400} placeholder={P("بعد از ثبت درخواست، برای پرداخت و تحویل کارت با شما تماس می‌گیریم.")} value={g.note ?? ""} onChange={(e) => save({ note: e.target.value || undefined })} />
        </Field>
      </section>

      <section className="shm-pack">
        <h3>{P("صدور کارت تازه")}</h3>
        <div className="shm-row">
          <Field label={P("مبلغ")}>
            <select value={draft.amount ?? amounts[0]} onChange={(e) => setDraft({ ...draft, amount: Number(e.target.value) })}>
              {amounts.map((a) => (
                <option key={a} value={a}>
                  {formatToman(a, panelLang())}
                </option>
              ))}
            </select>
          </Field>
          <Field label={P("برای (گیرنده)")}>
            <input value={draft.to} maxLength={60} onChange={(e) => setDraft({ ...draft, to: e.target.value })} />
          </Field>
          <Field label={P("از طرف (خریدار)")}>
            <input value={draft.from} maxLength={60} onChange={(e) => setDraft({ ...draft, from: e.target.value })} />
          </Field>
          <Field label={P("موبایل خریدار")}>
            <input value={draft.phone} maxLength={20} dir="ltr" inputMode="tel" onChange={(e) => setDraft({ ...draft, phone: e.target.value })} />
          </Field>
        </div>
        <Field label={P("یادداشت (فقط برای شما)")} wide>
          <input value={draft.note} maxLength={200} onChange={(e) => setDraft({ ...draft, note: e.target.value })} />
        </Field>
        <div className="shm-row">
          <button type="button" className="btn small" onClick={issue}>
            {P("🎁 صدور کارت (")}{showNumber(months)} {P("ماه اعتبار)")}
          </button>
        </div>
      </section>

      <section className="shm-pack">
        <div className="shm-row shm-gift-head">
          <h3>{P("کارت‌های صادرشده")}</h3>
          <span className="muted">
            {showNumber(active.length)} {P("کارت فعال به ارزش")} {formatToman(active.reduce((n, c) => n + c.amount, 0), panelLang())}
          </span>
        </div>
        {cards.length > 0 && <input className="shm-search" placeholder={P("جست‌وجو با کد، نام یا موبایل")} value={q} onChange={(e) => setQ(e.target.value)} />}
        {cards.length === 0 && <p className="muted">{P("هنوز کارتی صادر نشده است.")}</p>}
        <ul className="shm-gift-list">
          {shown.map((c) => {
            const st = status(c);
            return (
              <li key={c.id} className={`shm-gift ${st}`}>
                <div>
                  <b dir="ltr">{c.code}</b>
                  <span className={`shm-chip ${st}`}>{st === "used" ? P("استفاده شده") : st === "expired" ? P("منقضی") : P("فعال")}</span>
                </div>
                <div className="muted">
                  {formatToman(c.amount, panelLang())}
                  {c.to ? Pf(" · برای {0}", c.to) : ""}
                  {c.from ? Pf(" · از طرف {0}", c.from) : ""}
                  {c.phone ? ` · ${c.phone}` : ""}
                </div>
                <div className="muted">
                  {P("صدور:")} {faDay(c.issuedAt)}
                  {c.expiresAt ? Pf(" · اعتبار تا {0}", faDay(c.expiresAt)) : ""}
                  {c.usedAt ? Pf(" · استفاده: {0}", faDay(c.usedAt)) : ""}
                  {c.note ? ` · ${c.note}` : ""}
                </div>
                <div className="shm-row">
                  <button type="button" className="btn ghost small" onClick={() => navigator.clipboard?.writeText(c.code)}>
                    {P("کپی کد")}
                  </button>
                  <button type="button" className="btn ghost small" onClick={() => saveCards(cards.map((x) => (x.id === c.id ? { ...x, usedAt: x.usedAt ? undefined : new Date().toISOString() } : x)))}>
                    {c.usedAt ? P("برگرداندن به فعال") : P("استفاده شد")}
                  </button>
                  <button type="button" className="btn ghost small danger" onClick={() => window.confirm(`کارت ${c.code} حذف شود؟`) && saveCards(cards.filter((x) => x.id !== c.id))}>
                    {P("حذف")}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

/** The events section (team days, birthdays, proposals…): a title, a text and a picture each. */
export function EscapeEvents({ data, onData }: { data: ResumeData; onData: (d: ResumeData) => void }) {
  const list = data.projects;
  const save = (projects: ResumeData["projects"]) => onData({ ...data, projects });
  const update = (id: string, patch: Partial<ResumeData["projects"][number]>) => save(list.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  const move = (k: number, by: number) => {
    const next = [...list];
    const [x] = next.splice(k, 1);
    next.splice(Math.max(0, Math.min(next.length, k + by)), 0, x!);
    save(next);
  };
  return (
    <div className="shm-studio">
      <p className="muted">{P("رویدادها در صفحه‌ی «رویدادها» به همین ترتیب دیده می‌شوند؛ هر کدام با عکس، عنوان و متن. پاراگراف‌ها را با یک خط خالی جدا کنید.")}</p>
      {list.map((p, k) => (
        <article key={p.id} className="shm-pack">
          <div className="shm-pack-top">
            <Field label={P("عنوان رویداد")}>
              <input value={p.title} maxLength={100} onChange={(e) => update(p.id, { title: e.target.value })} />
            </Field>
            <ImagePicker value={p.images[0]} onChange={(url) => update(p.id, { images: url ? [url] : [] })} label={P("عکس رویداد")} />
            {p.images[0] && <img className="shm-thumb" src={p.images[0]} alt="" />}
          </div>
          <Field label={P("متن")} wide>
            <textarea rows={5} maxLength={2000} value={p.description ?? ""} onChange={(e) => update(p.id, { description: e.target.value })} />
          </Field>
          <div className="shm-row">
            <button type="button" className="btn ghost small" disabled={k === 0} onClick={() => move(k, -1)}>
              {P("↑ بالاتر")}
            </button>
            <button type="button" className="btn ghost small" disabled={k === list.length - 1} onClick={() => move(k, 1)}>
              {P("↓ پایین‌تر")}
            </button>
            <button type="button" className="btn ghost small danger" onClick={() => window.confirm(`رویداد «${p.title}» حذف شود؟`) && save(list.filter((x) => x.id !== p.id))}>
              {P("حذف")}
            </button>
          </div>
        </article>
      ))}
      {list.length < 20 && (
        <button type="button" className="btn small" onClick={() => save([...list, { id: newId(), title: P("رویداد تازه"), description: "", technologies: [], images: [] }])}>
          {P("+ رویداد تازه")}
        </button>
      )}
    </div>
  );
}

/** Where the hero picture keeps its subject: a click on the picture sets the point phones and wide screens keep in view. */
export function HeroFocus({ shop, setShop }: { shop: Shop; setShop: (s: Partial<Shop>) => void }) {
  const img = shop.heroImage;
  const f = shop.heroFocus ?? { x: 50, y: 50 };
  const pos = `${f.x}% ${f.y}%`;
  if (!img)
    return (
      <div className="shm-studio">
        <p className="muted">{P("هنوز عکسی برای بالای صفحه‌ی اول انتخاب نشده است؛ در خود سایت روی عکس بزرگ بالای صفحه بزنید و عکس بگذارید.")}</p>
      </div>
    );
  return (
    <div className="shm-studio shm-hero">
      <p className="muted">
        {P("گوشی فقط بخش باریکی از عکس بزرگ بالای صفحه را نشان می‌دهد. روی مهم‌ترین قسمت عکس (مثلاً چهره) بزنید تا همیشه در کادر بماند؛ پیش‌نمایش گوشی و کامپیوتر کنارش است.")}
      </p>
      <div className="shm-hero-row">
        <div
          className="shm-hero-pick"
          role="button"
          tabIndex={0}
          aria-label={P("انتخاب نقطه‌ی مهم عکس")}
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            setShop({ heroFocus: { x: Math.round(((e.clientX - r.left) / r.width) * 100), y: Math.round(((e.clientY - r.top) / r.height) * 100) } });
          }}
        >
          <img src={img} alt="" />
          <i style={{ left: `${f.x}%`, top: `${f.y}%` }} />
        </div>
        <div className="shm-hero-previews">
          <figure>
            <span className="shm-hero-phone">
              <img src={img} alt="" style={{ objectPosition: pos }} />
            </span>
            <figcaption>{P("گوشی")}</figcaption>
          </figure>
          <figure>
            <span className="shm-hero-desk">
              <img src={img} alt="" style={{ objectPosition: pos }} />
            </span>
            <figcaption>{P("کامپیوتر")}</figcaption>
          </figure>
        </div>
      </div>
      {shop.heroFocus && (
        <button type="button" className="btn ghost small" onClick={() => setShop({ heroFocus: undefined })}>
          {P("برگرداندن به حالت خودکار قالب")}
        </button>
      )}
    </div>
  );
}
