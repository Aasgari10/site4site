// The booking side of a site manager: an overview, a week calendar, the clients (people who booked)
// and reports, for every template with a booking form — a photo studio (sessions for a package), a
// salon (appointments for a service) and a restaurant (tables for a number of guests). The studio also
// gets a plain editor for its price packages. Everything is read from the bookings saved by the site's
// forms (see SiteInbox); before the site has any, the sample inbox (sampleData.ts) shows what each tab does.

import { useEffect, useMemo, useState } from "react";
import { useBackStep } from "../../lib/backStep";
import { addDay, defaultSchedule, slotsOf, todayTehran, type Product, type Schedule, type Shop } from "@rb/schema";
import type { SiteMessage, SiteMessageStatus } from "../../api";
import { useShopApi } from "./shopApi";
import { newId } from "../editor/list";
import { Field, ImagePicker, MoneyInput, readNumber, showNumber } from "./fields";
import { errorText } from "./ShopOrders";
import { P, Pf, dateLocale, numLocale, panelLang, pnum } from "./panelLang";

const STATUS = (): Record<SiteMessageStatus, string> => ({ NEW: P("جدید"), SEEN: P("در حال بررسی"), CONFIRMED: P("تأییدشده"), DONE: P("انجام‌شده"), CANCELED: P("لغوشده") });
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const faDay = (d: Date, o: Intl.DateTimeFormatOptions) => d.toLocaleDateString(numLocale(), o);
const toman = (n: number) => Pf("{0} تومان", showNumber(Math.round(n)));
const live = (shop: Shop) => shop.products.filter((p) => !p.trashed);

/** What is booked: a photo session (studio), an appointment (salon) or a table (restaurant). */
export type BookingKind = "studio" | "salon" | "table" | "clinic" | "room" | "space" | "stay" | "cake" | "gym" | "consult";
const WORDS = (): Record<BookingKind, { one: string; many: string; who: string; what: string }> => ({
  studio: { one: P("نوبت"), many: P("نوبت‌ها"), who: P("مشتری"), what: P("پکیج") },
  salon: { one: P("نوبت"), many: P("نوبت‌ها"), who: P("مشتری"), what: P("خدمت") },
  table: { one: P("رزرو"), many: P("رزروها"), who: P("مهمان"), what: P("تعداد نفرات") },
  clinic: { one: P("نوبت"), many: P("نوبت‌ها"), who: P("مراجع"), what: P("نوع جلسه") },
  room: { one: P("رزرو"), many: P("رزروها"), who: P("مشتری"), what: P("اتاق") },
  space: { one: P("رزرو"), many: P("رزروها"), who: P("مشتری"), what: P("استودیو") },
  stay: { one: P("رزرو"), many: P("رزروها"), who: P("مهمان"), what: P("اتاق") },
  consult: { one: P("جلسه‌ی مشاوره"), many: P("جلسه‌های مشاوره"), who: P("کارفرما"), what: P("جلسه") },
  gym: { one: P("رزرو کلاس"), many: P("رزروهای کلاس"), who: P("ورزشکار"), what: P("کلاس") },
  cake: { one: P("سفارش کیک"), many: P("سفارش‌های کیک"), who: P("مشتری"), what: P("طرح کیک") },
});
/** What a booking is for, as shown in lists: the package or service, or the number of guests. */
const subject = (b: SiteMessage, kind: BookingKind) =>
  kind === "table" ? (b.guests ? Pf("{0} نفر", showNumber(b.guests)) : P("میز"))
  : kind === "room" && b.guests ? `${b.service || "—"} (${Pf("{0} نفر", showNumber(b.guests))})`
  : kind === "space" && b.guests ? `${b.service || "—"} (${Pf("{0} ساعت", showNumber(b.guests))})`
  : kind === "stay" ? `${b.service || "—"} (${showNumber(b.nights ?? 1)} شب${b.guests ? `، ${showNumber(b.guests)} نفر` : ""})`
  : kind === "cake" ? `${b.service || "کیک"}${b.guests ? ` (${showNumber(b.guests)} کیلو)` : ""}`
  : b.service || "—";

/** The studio's bookings (or the sample ones), shared by the tabs below. */
export function useBookings(resumeId: string | undefined, _shop: Shop, _kind: BookingKind) {
  const source = useShopApi();
  const [rows, setRows] = useState<SiteMessage[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (!resumeId) return setRows([]);
    source.siteMessages(resumeId).then(
      (r) => setRows(r.messages.filter((m) => m.kind === "BOOKING")),
      (e) => setError(errorText(e, "دریافت رزروها ممکن نشد")),
    );
  }, [resumeId, source]);
  return { bookings: rows, error };
}

/** The price of what was booked: the package's price, or the lowest price of the service's items; tables have none. */
const priceOf = (shop: Shop, service: string | null) => {
  if (!service) return 0;
  const p = live(shop).find((x) => x.name === service);
  if (p) return p.salePrice ?? p.price;
  const cat = shop.categories.find((c) => c.name === service);
  const prices = cat ? live(shop).filter((x) => x.categoryId === cat.id && !x.hidden).map((x) => x.salePrice ?? x.price).filter((n) => n > 0) : [];
  return prices.length ? Math.min(...prices) : 0;
};

/* ───────────── 1. Overview ───────────── */

export function StudioDashboard({ resumeId, shop, onTab, kind = "studio" }: { resumeId?: string; shop: Shop; onTab: (tab: string) => void; kind?: BookingKind }) {
  const { bookings, error } = useBookings(resumeId, shop, kind);
  const w = WORDS()[kind];
  if (error) return <p className="error">{error}</p>;
  if (!bookings) return <p className="muted shm-hint">{P("در حال بارگذاری…")}</p>;
  const today = iso(new Date());
  const weekEnd = iso(addDays(new Date(), 7));
  const active = bookings.filter((b) => b.status !== "CANCELED");
  const fresh = bookings.filter((b) => b.status === "NEW");
  const todays = active.filter((b) => b.date === today).sort((a, b) => (a.time ?? "").localeCompare(b.time ?? ""));
  const week = active.filter((b) => (b.date ?? "") >= today && (b.date ?? "") < weekEnd);
  const monthStart = today.slice(0, 8) + "01";
  const doneMonth = bookings.filter((b) => b.status === "DONE" && (b.date ?? "") >= monthStart && (b.date ?? "") <= today);
  const counts = new Map<string, number>();
  active.forEach((b) => b.service && counts.set(b.service, (counts.get(b.service) ?? 0) + 1));
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];
  const guestsToday = todays.reduce((s, b) => s + (b.guests ?? 0), 0);
  return (
    <div className="shm-studio">
      <div className="shm-stats">
        <button type="button" onClick={() => onTab("inbox")}>
          <small>{P("درخواست‌های جدید")}</small>
          <b>{showNumber(fresh.length)}</b>
        </button>
        <button type="button" onClick={() => onTab("calendar")}>
          <small>{w.many}{P("ی امروز")}</small>
          <b>{showNumber(todays.length)}</b>
        </button>
        <button type="button" onClick={() => onTab("calendar")}>
          <small>{w.many}{P("ی ۷ روز آینده")}</small>
          <b>{showNumber(week.length)}</b>
        </button>
        {kind === "table" ? (
          <div>
            <small>{P("مهمان‌های امروز")}</small>
            <b>{showNumber(guestsToday)} {P("نفر")}</b>
          </div>
        ) : (
          <>
            <div>
              <small>{P("درآمد")} {kind === "studio" ? P("جلسه‌های") : P("نوبت‌های")} {P("انجام‌شده‌ی این ماه")}</small>
              <b>{toman(doneMonth.reduce((s, b) => s + priceOf(shop, b.service), 0))}</b>
            </div>
            <div>
              <small>{Pf("پرطرفدارترین {0}", w.what.toLowerCase())}</small>
              <b>{top ? `${top[0]} (${showNumber(top[1])})` : "—"}</b>
            </div>
          </>
        )}
      </div>
      <h3>📅 {w.many}{P("ی امروز")}</h3>
      {todays.length ? (
        <ul className="shm-day-list">
          {todays.map((b) => (
            <li key={b.id}>
              <b dir="ltr">{b.time || "—"}</b>
              <span>
                {b.name} · {subject(b, kind)}
              </span>
              <a href={`tel:${b.phone ?? ""}`} dir="ltr">
                {b.phone}
              </a>
              <i className={`shm-status s-${b.status.toLowerCase()}`}>{STATUS()[b.status]}</i>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">{Pf("امروز {0}ی ثبت نشده است.", w.one)}</p>
      )}
      {fresh.length > 0 && (
        <p>
          <button type="button" className="btn small" onClick={() => onTab("inbox")}>
            {Pf("بررسی {0} درخواست جدید", showNumber(fresh.length))}
          </button>
        </p>
      )}
    </div>
  );
}

/* ───────────── 2. Week calendar ───────────── */

export function StudioCalendar({ resumeId, shop, kind = "studio" }: { resumeId?: string; shop: Shop; kind?: BookingKind }) {
  const { bookings, error } = useBookings(resumeId, shop, kind);
  const w = WORDS()[kind];
  // Weeks start on Saturday, as in the Iranian calendar.
  const [offset, setOffset] = useState(0);
  if (error) return <p className="error">{error}</p>;
  if (!bookings) return <p className="muted shm-hint">{P("در حال بارگذاری…")}</p>;
  const now = new Date();
  const start = addDays(now, -((now.getDay() + 1) % 7) + offset * 7);
  const days = Array.from({ length: 7 }, (_, k) => addDays(start, k));
  const today = iso(now);
  const undated = bookings.filter((b) => !b.date && b.status !== "CANCELED");
  return (
    <div className="shm-studio">
      <div className="shm-row shm-cal-head">
        <button type="button" className="btn ghost small" onClick={() => setOffset((o) => o - 1)}>
          {P("→ هفته‌ی قبل")}
        </button>
        <b>
          {faDay(days[0]!, { day: "numeric", month: "long" })} {P("تا")} {faDay(days[6]!, { day: "numeric", month: "long", year: "numeric" })}
        </b>
        <button type="button" className="btn ghost small" onClick={() => setOffset((o) => o + 1)}>
          {P("هفته‌ی بعد ←")}
        </button>
        {offset !== 0 && (
          <button type="button" className="btn ghost small" onClick={() => setOffset(0)}>
            {P("این هفته")}
          </button>
        )}
      </div>
      <div className="shm-cal">
        {days.map((d) => {
          const key = iso(d);
          const list = bookings.filter((b) => b.date === key).sort((a, b) => (a.time ?? "").localeCompare(b.time ?? ""));
          return (
            <section key={key} className={`shm-cal-day${key === today ? " today" : ""}`}>
              <h4>
                {faDay(d, { weekday: "long" })}
                <small>{faDay(d, { day: "numeric", month: "short" })}</small>
              </h4>
              {list.length === 0 && <p className="muted">—</p>}
              {list.map((b) => (
                <article key={b.id} className={`shm-cal-item s-${b.status.toLowerCase()}`} title={b.text ?? undefined}>
                  <b dir="ltr">{b.time || P("بدون ساعت")}</b>
                  <span>{b.name}</span>
                  <small>{subject(b, kind)}</small>
                  <small>{STATUS()[b.status]}</small>
                </article>
              ))}
            </section>
          );
        })}
      </div>
      <p className="muted shm-hint">{P("رنگ‌ها: زرد جدید، سبز تأییدشده، آبی انجام‌شده، خاکستری لغوشده. وضعیت و ساعت هر")} {w.one} {P("را در «📥 پیام‌ها و نوبت‌ها» عوض کنید.")}</p>
      {undated.length > 0 && <p className="muted">{showNumber(undated.length)} {P("درخواست بدون تاریخ هم هست؛ در «پیام‌ها و نوبت‌ها» ببینیدشان.")}</p>}
    </div>
  );
}

/* ───────────── 4. Packages ───────────── */

/** A plain editor for the price packages: name, price, a row per feature, the highlighted one. */
export function StudioPackages({ shop, setShop, rooms, spaces }: { shop: Shop; setShop: (s: Partial<Shop>) => void; rooms?: boolean; spaces?: boolean }) {
  if (spaces) return <StudioSpaces shop={shop} setShop={setShop} />;
  // An escape room's rooms: a picture each, and short facts (players, time, difficulty) as the lines.
  const word = rooms ? P("اتاق") : P("پکیج");
  const list = live(shop);
  const save = (next: Product[]) => setShop({ products: [...next, ...shop.products.filter((p) => p.trashed)] });
  const update = (id: string, patch: Partial<Product>) => save(list.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  const lines = (p: Product) => (p.description ?? "").split("\n");
  const setLines = (p: Product, next: string[]) => update(p.id, { description: next.join("\n") });
  const move = (k: number, by: number) => {
    const next = [...list];
    const [x] = next.splice(k, 1);
    next.splice(Math.max(0, Math.min(next.length, k + by)), 0, x!);
    save(next);
  };
  return (
    <div className="shm-studio">
      <p className="muted">
        {rooms
          ? P("اتاق‌ها در صفحه‌ی اول (شش اتاق اول)، صفحه‌ی «اتاق‌ها» و فرم «رزرو اتاق» دیده می‌شوند. هر اتاق جدا رزرو می‌شود و هر رزرو در «پیام‌ها و نوبت‌ها» می‌آید.")
          : P("پکیج‌ها در صفحه‌ی «خدمات ما» با دکمه‌ی «سفارش این پکیج» دیده می‌شوند؛ سه پکیج اول نمایش داده می‌شود. هر سفارش یک رزرو در «پیام‌ها و نوبت‌ها» است.")}
      </p>
      {list.map((p, k) => (
        <article key={p.id} className="shm-pack">
          <div className="shm-pack-top">
            <Field label={Pf("نام {0}", word)}>
              <input value={p.name} maxLength={120} onChange={(e) => update(p.id, { name: e.target.value })} />
            </Field>
            <Field label={rooms ? P("قیمت هر سانس") : P("قیمت")}>
              <MoneyInput value={p.price} onChange={(n) => update(p.id, { price: n ?? 0 })} />
            </Field>
            {rooms && <ImagePicker value={p.images[0]} onChange={(url) => update(p.id, { images: url ? [url] : [] })} label={P("عکس اتاق")} />}
            <label className="shm-sell">
              <input type="checkbox" checked={!p.hidden} onChange={(e) => update(p.id, { hidden: e.target.checked ? undefined : true })} />
              {P("نمایش در سایت")}
            </label>
          </div>
          <div className="shm-pack-lines">
            <span className="muted">{rooms ? P("مشخصات (هر کدام یک ردیف، مثلاً «۲ تا ۶ نفر»):") : P("ویژگی‌ها (هر کدام یک ردیف):")}</span>
            {lines(p).map((x, i) => (
              <div key={i} className="shm-row">
                <input value={x} maxLength={80} placeholder={rooms ? P("مثلاً ۶۰ دقیقه") : P("مثلاً ۲ بار تعویض لباس")} onChange={(e) => setLines(p, lines(p).map((y, j) => (j === i ? e.target.value : y)))} />
                <button type="button" className="btn ghost small" aria-label={P("حذف ردیف")} onClick={() => setLines(p, lines(p).filter((_, j) => j !== i))}>
                  ✕
                </button>
              </div>
            ))}
            <button type="button" className="btn ghost small" onClick={() => setLines(p, [...lines(p).filter((x) => x.trim()), ""])}>
              {P("+ ویژگی")}
            </button>
          </div>
          {rooms && <GroupPrices p={p} update={update} />}
          {rooms && <RoomHours p={p} shop={shop} update={update} />}
          <div className="shm-row">
            <button type="button" className="btn ghost small" disabled={k === 0} onClick={() => move(k, -1)}>
              {P("↑ بالاتر")}
            </button>
            <button type="button" className="btn ghost small" disabled={k === list.length - 1} onClick={() => move(k, 1)}>
              {P("↓ پایین‌تر")}
            </button>
            <button
              type="button"
              className="btn ghost small danger"
              onClick={() => window.confirm(`${word} «${p.name}» به سطل زباله برود؟`) && setShop({ products: shop.products.map((x) => (x.id === p.id ? { ...x, trashed: true } : x)) })}
            >
              {P("حذف")}
            </button>
          </div>
        </article>
      ))}
      <button
        type="button"
        className="btn small"
        onClick={() => save([...list, rooms ? { id: newId(), name: P("اتاق جدید"), price: 0, images: [], description: P("۲ تا ۶ نفر\\n۶۰ دقیقه\\nسختی: متوسط") } : { id: newId(), name: P("پکیج جدید"), price: 0, images: [], description: P("حداکثر یک نفر\\n۲ ساعت عکاسی\\n۲۰ عکس روتوش‌شده") }])}
      >
        + {word} {P("جدید")}
      </button>
    </div>
  );
}

/** An escape room's prices by group size: rows of «players → price»; empty, the room's price stands. */
function GroupPrices({ p, update }: { p: Product; update: (id: string, patch: Partial<Product>) => void }) {
  const rows = p.groupPrices ?? [];
  const set = (next: NonNullable<Product["groupPrices"]>) => update(p.id, { groupPrices: next.length ? next : undefined });
  return (
    <div className="shm-pack-lines">
      <span className="muted">{P("قیمت بر اساس تعداد نفرات (اختیاری؛ اگر خالی باشد «قیمت هر سانس» برای همه است):")}</span>
      {rows.map((g, i) => (
        <div key={i} className="shm-row shm-group">
          <input
            inputMode="numeric"
            aria-label={P("تعداد نفرات")}
            value={showNumber(g.players)}
            onChange={(e) => {
              const n = readNumber(e.target.value);
              set(rows.map((x, j) => (j === i ? { ...x, players: Math.max(1, Math.min(50, n ?? 1)) } : x)));
            }}
          />
          <span className="muted">{P("نفر")}</span>
          <MoneyInput value={g.price} onChange={(n) => set(rows.map((x, j) => (j === i ? { ...x, price: n ?? 0 } : x)))} />
          <button type="button" className="btn ghost small" aria-label={P("حذف ردیف")} onClick={() => set(rows.filter((_, j) => j !== i))}>
            ✕
          </button>
        </div>
      ))}
      <button
        type="button"
        className="btn ghost small"
        onClick={() => {
          const last = rows[rows.length - 1];
          set([...rows, { players: last ? Math.min(50, last.players + 1) : 2, price: last?.price ?? p.price }]);
        }}
      >
        {P("+ قیمت برای تعداد نفرات")}
      </button>
    </div>
  );
}

/** Weekdays in the order Iranians read them, as JavaScript counts them (0 Sunday … 6 Saturday). */
const WEEK = (): [number, string][] => ([[6, P("شنبه")], [0, P("یکشنبه")], [1, P("دوشنبه")], [2, P("سه‌شنبه")], [3, P("چهارشنبه")], [4, P("پنجشنبه")], [5, P("جمعه")]]);

/** An escape room's own sessions: days, first and last time and length, instead of the site's. */
function RoomHours({ p, shop, update }: { p: Product; shop: Shop; update: (id: string, patch: Partial<Product>) => void }) {
  const base = shop.schedule ?? defaultSchedule();
  const h = p.hours;
  const set = (patch: NonNullable<Product["hours"]>) => update(p.id, { hours: { ...h, ...patch } });
  return (
    <div className="shm-pack-lines">
      <label className="shm-sell">
        <input type="checkbox" checked={Boolean(h)} onChange={(e) => update(p.id, { hours: e.target.checked ? { days: base.days, start: base.start, end: base.end, slot: base.slot } : undefined })} />
        {P("سانس‌های جدا برای این اتاق")}
      </label>
      {h ? (
        <>
          <div className="shm-row">
            {WEEK().map(([d, name]) => (
              <label key={d} className="shm-sell">
                <input
                  type="checkbox"
                  checked={(h.days ?? base.days).includes(d)}
                  onChange={(e) => {
                    const days = h.days ?? base.days;
                    set({ days: e.target.checked ? [...days, d] : days.filter((x) => x !== d) });
                  }}
                />
                {name}
              </label>
            ))}
          </div>
          <div className="shm-row">
            <Field label={P("اولین سانس")}>
              <input type="time" value={h.start ?? base.start} onChange={(e) => e.target.value && set({ start: e.target.value })} />
            </Field>
            <Field label={P("پایان آخرین سانس")}>
              <input type="time" value={h.end ?? base.end} onChange={(e) => e.target.value && set({ end: e.target.value })} />
            </Field>
            <Field label={P("طول هر سانس (دقیقه)")}>
              <input
                inputMode="numeric"
                value={showNumber(h.slot ?? base.slot)}
                onChange={(e) => {
                  const n = readNumber(e.target.value);
                  if (n) set({ slot: Math.max(10, Math.min(480, n)) });
                }}
              />
            </Field>
          </div>
        </>
      ) : (
        <span className="muted">
          {P("این اتاق از «ساعت کاری و ظرفیت» پیروی می‌کند (")}{base.start} {P("تا")} {base.end}{P("، هر سانس")} {showNumber(base.slot)} {P("دقیقه).")}
        </span>
      )}
    </div>
  );
}

/** A recording studio's rooms rented by the hour: a picture, the hourly price, a short text, area and capacity. */
function StudioSpaces({ shop, setShop }: { shop: Shop; setShop: (s: Partial<Shop>) => void }) {
  const list = live(shop);
  const save = (next: Product[]) => setShop({ products: [...next, ...shop.products.filter((p) => p.trashed)] });
  const update = (id: string, patch: Partial<Product>) => save(list.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  const spec = (p: Product, label: string) => p.specs?.find((x) => x.label === label)?.value ?? "";
  const setSpec = (p: Product, label: string, value: string) =>
    update(p.id, { specs: [...(p.specs ?? []).filter((x) => x.label !== label), ...(value.trim() ? [{ label, value }] : [])] });
  const move = (k: number, by: number) => {
    const next = [...list];
    const [x] = next.splice(k, 1);
    next.splice(Math.max(0, Math.min(next.length, k + by)), 0, x!);
    save(next);
  };
  return (
    <div className="shm-studio">
      <p className="muted">{P("استودیوها در بخش «استودیوی‌تان را انتخاب کنید» و فرم رزرو دیده می‌شوند. هر استودیو جدا و ساعتی رزرو می‌شود و هر رزرو در «پیام‌ها و نوبت‌ها» می‌آید. اگر نام را با « - » بنویسید (مثلاً «استودیو ۱ - ضبط»)، بخش دوم رنگی نمایش داده می‌شود.")}</p>
      {list.map((p, k) => (
        <article key={p.id} className="shm-pack">
          <div className="shm-pack-top">
            <Field label={P("نام استودیو")}>
              <input value={p.name} maxLength={120} onChange={(e) => update(p.id, { name: e.target.value })} />
            </Field>
            <Field label={P("قیمت هر ساعت")}>
              <MoneyInput value={p.price} onChange={(n) => update(p.id, { price: n ?? 0 })} />
            </Field>
            <ImagePicker value={p.images[0]} onChange={(url) => update(p.id, { images: url ? [url] : [] })} label={P("عکس استودیو")} />
            <label className="shm-sell">
              <input type="checkbox" checked={!p.hidden} onChange={(e) => update(p.id, { hidden: e.target.checked ? undefined : true })} />
              {P("نمایش در سایت")}
            </label>
          </div>
          <Field label={P("معرفی کوتاه")}>
            <textarea rows={3} maxLength={600} value={p.description ?? ""} onChange={(e) => update(p.id, { description: e.target.value })} />
          </Field>
          <div className="shm-row">
            <Field label={P("متراژ")}>
              <input value={spec(p, P("متراژ"))} maxLength={40} placeholder={P("۴۵ متر مربع")} onChange={(e) => setSpec(p, P("متراژ"), e.target.value)} />
            </Field>
            <Field label={P("ظرفیت")}>
              <input value={spec(p, P("ظرفیت"))} maxLength={40} placeholder={P("تا ۸ نفر")} onChange={(e) => setSpec(p, P("ظرفیت"), e.target.value)} />
            </Field>
          </div>
          <div className="shm-row">
            <button type="button" className="btn ghost small" disabled={k === 0} onClick={() => move(k, -1)}>
              {P("↑ بالاتر")}
            </button>
            <button type="button" className="btn ghost small" disabled={k === list.length - 1} onClick={() => move(k, 1)}>
              {P("↓ پایین‌تر")}
            </button>
            <button
              type="button"
              className="btn ghost small danger"
              onClick={() => window.confirm(`استودیوی «${p.name}» به سطل زباله برود؟`) && setShop({ products: shop.products.map((x) => (x.id === p.id ? { ...x, trashed: true } : x)) })}
            >
              {P("حذف")}
            </button>
          </div>
        </article>
      ))}
      <button type="button" className="btn small" onClick={() => save([...list, { id: newId(), name: P("استودیوی جدید"), price: 0, images: [], description: "", specs: [{ label: P("متراژ"), value: P("۳۰ متر مربع") }, { label: P("ظرفیت"), value: P("تا ۶ نفر") }] }])}>
        {P("+ استودیوی جدید")}
      </button>
    </div>
  );
}

/* ───────────── 5. Clients ───────────── */

export function StudioClients({ resumeId, shop, kind = "studio" }: { resumeId?: string; shop: Shop; kind?: BookingKind }) {
  const { bookings, error } = useBookings(resumeId, shop, kind);
  const w = WORDS()[kind];
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  useBackStep(open !== null, () => setOpen(null)); // Back returns to the list
  if (error) return <p className="error">{error}</p>;
  if (!bookings) return <p className="muted shm-hint">{P("در حال بارگذاری…")}</p>;
  // One client per phone number (or name, when there is no phone).
  const groups = new Map<string, SiteMessage[]>();
  bookings.forEach((b) => {
    const key = (b.phone ?? "").replace(/\D/g, "") || b.name || b.id;
    groups.set(key, [...(groups.get(key) ?? []), b]);
  });
  const clients = [...groups.entries()]
    .map(([key, list]) => {
      const sorted = [...list].sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
      return {
        key,
        name: sorted[0]!.name ?? P("بی‌نام"),
        phone: sorted[0]!.phone,
        email: sorted.find((b) => b.email)?.email ?? null,
        list: sorted,
        done: list.filter((b) => b.status === "DONE").length,
        spent: list.filter((b) => b.status === "DONE").reduce((s, b) => s + priceOf(shop, b.service), 0),
        last: sorted[0]!.date,
      };
    })
    .filter((c) => !q.trim() || [c.name, c.phone, c.email].some((x) => x?.includes(q.trim())))
    .sort((a, b) => (b.last ?? "").localeCompare(a.last ?? ""));
  return (
    <div className="shm-studio">
      <p className="muted">{P("هر کسی که از سایت")} {kind === "table" ? P("میز رزرو کرده") : P("نوبت گرفته")}{P("، با همه‌ی")} {w.many}{P("یش؛ با شماره‌ی تلفن از هم جدا می‌شوند.")}</p>
      <div className="shm-toolbar">
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={P("جستجو در نام، تلفن یا ایمیل…")} aria-label={P("جستجو")} />
        <span className="muted">
          {showNumber(clients.length)} {w.who}
        </span>
      </div>
      <ul className="shm-msgs">
        {clients.map((c) => (
          <li key={c.key} className="shm-msg">
            <div className="shm-msg-head">
              <button type="button" className="shm-msg-sum" onClick={() => setOpen(open === c.key ? null : c.key)} aria-expanded={open === c.key}>
                <b>{c.name}</b>
                <span dir="ltr">{c.phone}</span>
                <span>
                  {showNumber(c.list.length)} {w.one} · {Pf("{0} انجام‌شده", showNumber(c.done))}{c.spent ? ` · ${toman(c.spent)}` : ""}
                </span>
              </button>
              {c.phone && (
                <a className="btn ghost small" href={`tel:${c.phone.replace(/[^\d+]/g, "")}`}>
                  {P("تماس")}
                </a>
              )}
            </div>
            {open === c.key && (
              <div className="shm-msg-body">
                {c.email && (
                  <p>
                    ایمیل: <a href={`mailto:${c.email}`} dir="ltr">{c.email}</a>
                  </p>
                )}
                <ul className="shm-day-list">
                  {c.list.map((b) => (
                    <li key={b.id}>
                      <b>{b.date ? faDay(new Date(`${b.date}T12:00:00`), { day: "numeric", month: "long", year: "numeric" }) : P("بدون تاریخ")}</b>
                      <span>
                        {b.time ? `${b.time} · ` : ""}
                        {subject(b, kind)}
                      </span>
                      <i className={`shm-status s-${b.status.toLowerCase()}`}>{STATUS()[b.status]}</i>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ───────────── 6. Reports ───────────── */

export function StudioReports({ resumeId, shop, kind = "studio" }: { resumeId?: string; shop: Shop; kind?: BookingKind }) {
  const { bookings, error } = useBookings(resumeId, shop, kind);
  const w = WORDS()[kind];
  const priced = kind !== "table";
  if (error) return <p className="error">{error}</p>;
  if (!bookings) return <p className="muted shm-hint">{P("در حال بارگذاری…")}</p>;
  // The last six months, by the booked day (or the day of the request when there is none).
  const now = new Date();
  const months = Array.from({ length: 6 }, (_, k) => new Date(now.getFullYear(), now.getMonth() - 5 + k, 1));
  const monthOf = (b: SiteMessage) => (b.date ?? b.createdAt).slice(0, 7);
  const rows = months.map((m) => {
    const key = iso(m).slice(0, 7);
    const list = bookings.filter((b) => monthOf(b) === key);
    const done = list.filter((b) => b.status === "DONE");
    return { label: faDay(m, { month: "long", year: "numeric" }), all: list.length, done: done.length, canceled: list.filter((b) => b.status === "CANCELED").length, income: done.reduce((s, b) => s + priceOf(shop, b.service), 0) };
  });
  const max = Math.max(1, ...rows.map((r) => r.all));
  // Per package (studio), per service (salon) or per party size (restaurant).
  const groups = kind === "studio" || kind === "room" || kind === "space" || kind === "stay" ? live(shop).map((p) => p.name) : kind === "salon" ? shop.categories.filter((c) => !c.sell).map((c) => c.name) : [...new Set(bookings.map((b) => subject(b, kind)))].sort();
  const byPack = groups.map((name) => {
    const list = bookings.filter((b) => (kind === "table" ? subject(b, kind) : b.service) === name);
    const done = list.filter((b) => b.status === "DONE");
    return { name, all: list.length, done: done.length, income: done.reduce((s, b) => s + priceOf(shop, b.service), 0) };
  });
  const guests = bookings.filter((b) => b.status !== "CANCELED").reduce((s, b) => s + (b.guests ?? 0), 0);
  const total = bookings.length;
  const canceled = bookings.filter((b) => b.status === "CANCELED").length;
  return (
    <div className="shm-studio">
      <div className="shm-stats">
        <div>
          <small>{P("همه‌ی")} {w.many}</small>
          <b>{showNumber(total)}</b>
        </div>
        <div>
          <small>{P("انجام‌شده")}</small>
          <b>{showNumber(bookings.filter((b) => b.status === "DONE").length)}</b>
        </div>
        <div>
          <small>{P("نرخ لغو")}</small>
          <b>{total ? `${showNumber(Math.round((canceled / total) * 100))}${P("٪")}` : "—"}</b>
        </div>
        {priced ? (
          <div>
            <small>{P("درآمد انجام‌شده‌ها")}</small>
            <b>{toman(bookings.filter((b) => b.status === "DONE").reduce((s, b) => s + priceOf(shop, b.service), 0))}</b>
          </div>
        ) : (
          <div>
            <small>{P("همه‌ی مهمان‌ها (بدون لغوشده‌ها)")}</small>
            <b>{showNumber(guests)} {P("نفر")}</b>
          </div>
        )}
      </div>
      <h3>{w.many} {P("در شش ماه اخیر")}</h3>
      <div className="shm-bars">
        {rows.map((r) => (
          <div key={r.label} className="shm-bar-row">
            <span>{r.label}</span>
            <i style={{ width: `${(r.all / max) * 100}%` }} />
            <small>
              {showNumber(r.all)} {w.one} · {Pf("{0} انجام‌شده", showNumber(r.done))}{r.canceled ? ` · ${Pf("{0} لغو", showNumber(r.canceled))}` : ""}
              {priced ? ` · ${toman(r.income)}` : ""}
            </small>
          </div>
        ))}
      </div>
      <h3>{P("به تفکیک")} {w.what}</h3>
      <table className="shm-table">
        <thead>
          <tr>
            <th>{w.what}</th>
            <th>{w.one}</th>
            <th>{P("انجام‌شده")}</th>
            {priced && <th>{P("درآمد")}</th>}
          </tr>
        </thead>
        <tbody>
          {byPack.map((p) => (
            <tr key={p.name}>
              <td>{p.name}</td>
              <td>{showNumber(p.all)}</td>
              <td>{showNumber(p.done)}</td>
              {priced && <td>{toman(p.income)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
      {priced && <p className="muted shm-hint">{P("درآمد از قیمت فعلی")} {kind === "studio" ? P("پکیج‌ها") : P("خدمات (کمترین قیمت هر خدمت)")} {P("و")} {w.many}{P("یی حساب می‌شود که در «پیام‌ها و نوبت‌ها» «انجام‌شده» زده‌اید.")}</p>}
    </div>
  );
}

/* ───────────── Working hours and capacity ───────────── */

/** The browser's date box shows the Gregorian date; this shows the same day in the Persian calendar. */
export const jalaliHint = (d?: string) => (d ? new Date(`${d}T12:00:00Z`).toLocaleDateString(dateLocale(), { timeZone: "UTC", weekday: "long", day: "numeric", month: "long", year: "numeric" }) : undefined);

export const WEEKDAYS = (): [number, string][] => ([
  [6, P("شنبه")],
  [0, P("یکشنبه")],
  [1, P("دوشنبه")],
  [2, P("سه‌شنبه")],
  [3, P("چهارشنبه")],
  [4, P("پنجشنبه")],
  [5, P("جمعه")],
]);

/** The online booking rules: working days and hours, session length, places at a time, days off. */
export function ScheduleEditor({ shop, setShop, seats, rooms, spaces }: { shop: Shop; setShop: (s: Partial<Shop>) => void; seats?: boolean; rooms?: boolean; spaces?: boolean }) {
  // A restaurant counts seats: each booking takes as many as its guests. An escape room books each
  // room on its own: the capacity is for one room.
  // A studio for rent: each studio on its own, booked by the hour (a booking takes several slots).
  const fixed = seats ? { seats: true } : spaces ? { byService: true, span: true } : rooms ? { byService: true } : {};
  const s = shop.schedule ?? { ...defaultSchedule(), ...(seats ? { capacity: 40, slot: 90 } : rooms ? { capacity: 1, slot: 90 } : spaces ? { capacity: 1, slot: 60 } : {}), ...fixed };
  const save = (patch: Partial<Schedule>) => setShop({ schedule: { ...s, ...patch, ...fixed } });
  const [closedDay, setClosedDay] = useState("");
  const today = todayTehran();
  // A look at the next working day, to show the owner the times visitors will see.
  let sampleDay = today;
  for (let k = 0; k < 14 && slotsOf(s, sampleDay).length === 0; k++) sampleDay = addDay(today, k + 1);
  const sample = slotsOf(s, sampleDay);
  const per = (n: number) => Pf("{0} دقیقه", showNumber(n));
  return (
    <div className="shm-studio">
      <p className="muted">{P("صفحه‌ی نوبت یا رزرو فقط روزها و ساعت‌هایی را نشان می‌دهد که این‌جا تعیین کنید و هنوز پر نشده‌اند؛ سرور هم موقع ثبت دوباره بررسی می‌کند. تغییرها بعد از «انتشار» در سایت اعمال می‌شود.")}</p>
      <h3>{P("روزهای کاری")}</h3>
      <div className="shm-row">
        {WEEKDAYS().map(([d, label]) => (
          <label key={d} className="shm-sell">
            <input type="checkbox" checked={s.days.includes(d)} onChange={(e) => save({ days: e.target.checked ? [...s.days, d] : s.days.filter((x) => x !== d) })} />
            {label}
          </label>
        ))}
      </div>
      <div className="shm-sched">
        <Field label={P("ساعت شروع")}>
          <input type="time" value={s.start} onChange={(e) => e.target.value && save({ start: e.target.value })} />
        </Field>
        <Field label={P("ساعت پایان")}>
          <input type="time" value={s.end} onChange={(e) => e.target.value && save({ end: e.target.value })} />
        </Field>
        <Field label={seats ? P("فاصله‌ی نوبت‌های رزرو") : spaces ? P("واحد رزرو (هر بلوک)") : P("طول هر جلسه")}>
          <select value={s.slot} onChange={(e) => save({ slot: Number(e.target.value) })}>
            {[15, 20, 30, 45, 60, 75, 90, 120].map((n) => (
              <option key={n} value={n}>
                {per(n)}
              </option>
            ))}
          </select>
        </Field>
        <Field
          label={seats ? P("صندلی در هر نوبت") : rooms ? P("گروه هم‌زمان در هر اتاق") : spaces ? P("رزرو هم‌زمان در هر استودیو") : P("ظرفیت هر نوبت")}
          hint={seats ? P("هر رزرو به تعداد مهمان‌هایش صندلی کم می‌کند") : rooms ? P("هر اتاق جدا حساب می‌شود؛ معمولاً ۱ گروه در هر سانس") : spaces ? P("هر استودیو جدا حساب می‌شود؛ رزرو چندساعته همه‌ی ساعت‌هایش را می‌گیرد") : P("چند نفر هم‌زمان (مثلاً چند آرایشگر یا درمانگر)")}
        >
          <input type="number" min={1} max={500} value={s.capacity} onChange={(e) => save({ capacity: Math.max(1, Math.min(500, Number(e.target.value) || 1)) })} />
        </Field>
        <Field label={P("نوبت‌دهی تا چند روز آینده")}>
          <input type="number" min={1} max={180} value={s.ahead} onChange={(e) => save({ ahead: Math.max(1, Math.min(180, Number(e.target.value) || 30)) })} />
        </Field>
        <Field label={P("استراحت (اختیاری)")} hint={P("مثلاً ناهار؛ این بازه نوبت ندارد")}>
          <span className="shm-row">
            <input type="time" value={s.breakStart ?? ""} onChange={(e) => save({ breakStart: e.target.value || undefined })} aria-label={P("شروع استراحت")} />
            <input type="time" value={s.breakEnd ?? ""} onChange={(e) => save({ breakEnd: e.target.value || undefined })} aria-label={P("پایان استراحت")} />
          </span>
        </Field>
      </div>
      <h3>{P("روزهای تعطیل و مرخصی")}</h3>
      <div className="shm-row">
        <input type="date" value={closedDay} min={today} onChange={(e) => setClosedDay(e.target.value)} aria-label={P("روز تعطیل")} />
        {closedDay && <span className="muted">{jalaliHint(closedDay)}</span>}
        <button type="button" className="btn small" disabled={!closedDay || s.closed.includes(closedDay)} onClick={() => (save({ closed: [...s.closed, closedDay].sort() }), setClosedDay(""))}>
          {P("+ افزودن روز تعطیل")}
        </button>
      </div>
      <div className="shm-row">
        {s.closed.filter((d) => d >= today).map((d) => (
          <span key={d} className="shm-chip">
            {jalaliHint(d)}
            <button type="button" aria-label={P("حذف")} onClick={() => save({ closed: s.closed.filter((x) => x !== d) })}>
              ✕
            </button>
          </span>
        ))}
        {!s.closed.some((d) => d >= today) && <span className="muted">{P("روز تعطیلی ثبت نشده است.")}</span>}
      </div>
      <h3>{P("پیش‌نمایش")}</h3>
      <p className="muted">
        {sample.length
          ? `${new Date(`${sampleDay}T12:00:00Z`).toLocaleDateString(dateLocale(), { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" })}: ${showNumber(sample.length)} ${rooms ? P("سانس برای هر اتاق") : P("نوبت")}${P("، هر کدام")} ${showNumber(s.capacity)} ${seats ? P("صندلی") : rooms ? P("گروه") : P("نفر")} — ${sample.join(P("، "))}`
          : P("با این تنظیم‌ها در دو هفته‌ی آینده نوبتی نمایش داده نمی‌شود؛ روزها و ساعت‌ها را بررسی کنید.")}
      </p>
    </div>
  );
}

/* ───────────── Events ───────────── */

type Ev = NonNullable<Shop["events"]>[number];

/** Dated events with a price (workshops, conferences); the site shows the ones not over yet. */
export function EventsEditor({ shop, setShop }: { shop: Shop; setShop: (s: Partial<Shop>) => void }) {
  const list = shop.events ?? [];
  const save = (next: Ev[]) => setShop({ events: next.length ? next : undefined });
  const update = (id: string, patch: Partial<Ev>) => save(list.map((e) => (e.id === id ? { ...e, ...patch } : e)));
  const today = todayTehran();
  return (
    <div className="shm-studio">
      <p className="muted">{P("رویدادهایی که تاریخشان نگذشته در صفحه‌ی اول نمایش داده می‌شوند (دو رویداد نزدیک‌تر)؛ رویدادهای گذشته خودشان پنهان می‌شوند.")}</p>
      {[...list]
        .sort((a, b) => a.start.localeCompare(b.start))
        .map((e) => (
          <article key={e.id} className={`shm-pack${(e.end || e.start) < today ? " shm-past" : ""}`}>
            <div className="shm-pack-top">
              <Field label={P("عنوان")}>
                <input value={e.title} maxLength={160} onChange={(x) => update(e.id, { title: x.target.value })} />
              </Field>
              <Field label={P("هزینه‌ی شرکت (خالی یعنی رایگان)")}>
                <MoneyInput value={e.price} onChange={(n) => update(e.id, { price: n })} />
              </Field>
              <label className="shm-sell">
                <input type="checkbox" checked={!e.hidden} onChange={(x) => update(e.id, { hidden: x.target.checked ? undefined : true })} />
                {P("نمایش در سایت")}
              </label>
            </div>
            <div className="shm-sched">
              <Field label={P("تاریخ شروع")} hint={jalaliHint(e.start)}>
                <input type="date" value={e.start} onChange={(x) => x.target.value && update(e.id, { start: x.target.value })} />
              </Field>
              <Field label={P("تاریخ پایان (اختیاری)")} hint={jalaliHint(e.end)}>
                <input type="date" value={e.end ?? ""} onChange={(x) => update(e.id, { end: x.target.value || undefined })} />
              </Field>
              <Field label={P("لینک ثبت‌نام (اختیاری)")}>
                <input value={e.link ?? ""} dir="ltr" placeholder="https://…" onChange={(x) => update(e.id, { link: x.target.value || undefined })} />
              </Field>
            </div>
            <div className="shm-row">
              <ImagePicker value={e.image} onChange={(url) => update(e.id, { image: url })} />
              {(e.end || e.start) < today && <span className="muted">{P("برگزار شده (در سایت نمایش داده نمی‌شود)")}</span>}
              <button type="button" className="btn ghost small danger" onClick={() => window.confirm(`رویداد «${e.title}» حذف شود؟`) && save(list.filter((x) => x.id !== e.id))}>
                {P("حذف")}
              </button>
            </div>
          </article>
        ))}
      <button type="button" className="btn small" onClick={() => save([...list, { id: newId(), title: P("رویداد جدید"), start: addDay(today, 14), image: "" }])}>
        {P("+ رویداد جدید")}
      </button>
    </div>
  );
}
