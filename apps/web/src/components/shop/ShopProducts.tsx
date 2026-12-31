// The products tab: a filterable list with actions on many products at once, and the product form.
// Products are part of the site content, so every change saves with the editor's autosave.

import { useEffect, useState } from "react";
import { useBackStep } from "../../lib/backStep";
import { FilmFields } from "./FilmPanel";
import { allVariantKeys, formatToman, unitPrice, type Product, type Shop } from "@rb/schema";
import { type ShopProductStat } from "../../api";
import { useShopApi } from "./shopApi";
import { newId } from "../editor/list";
import { Field, ImagePicker, MoneyInput, readNumber, showNumber } from "./fields";
import { DateTimeInput, OptionsEditor, SaleEndField, SpecsEditor } from "./ProductExtras";
import { Pager, SelectAll, useSelection } from "./ShopOrders";
import { GoldFields } from "./GoldPanel";
import { SessionsEditor } from "./GymPanel";
import { P, Pf, dateLocale, numLocale, panelLang, pnum } from "./panelLang";

type Props = { shop: Shop; setShop: (s: Partial<Shop>) => void; onSample?: () => void; focus?: string; resumeId?: string; /** A gold shop: products get weight, karat and wage, priced from the day's rate. */ gold?: boolean; /** A gym: classes get their weekly sessions. */ gym?: boolean; /** A films site: films with their own fields instead of price and stock. */ cinema?: boolean; /** A real estate site: listings with deal, city and features instead of stock and sales. */ estate?: boolean; /** A pizza wheel: each product has a page colour. */ wheel?: boolean };

type Sort = "new" | "best" | "cheap" | "dear" | "stock" | "rating" | "name";
type StockFilter = "" | "out" | "low" | "in";
type Filters = { q: string; cat: string; min?: number; max?: number; sale: boolean; stock: StockFilter; stars: number; hidden: boolean };
const NO_FILTERS: Filters = { q: "", cat: "", sale: false, stock: "", stars: 0, hidden: false };
const LOW = 5;
const PAGE = () => (30);

/** Units left: the sum over combinations when they have their own stock; undefined = not tracked. */
export function stockOf(p: Product): number | undefined {
  const keys = allVariantKeys(p);
  if (keys.length && p.variants?.some((v) => v.stock !== undefined)) {
    return keys.reduce((n, k) => n + (p.variants?.find((v) => v.key === k)?.stock ?? p.stock ?? 0), 0);
  }
  return p.stock;
}
const onSale = (p: Product) => unitPrice(p) < p.price;
/** Rounds a price to whole thousands of the shop currency. */
// the shop currency round to whole thousands; dollars (English) to whole dollars
const roundPrice = (n: number) => Math.max(0, panelLang() === "en" ? Math.round(n) : Math.round(n / 1000) * 1000);

/** The default-language spec labels a new listing starts with (the template reads them). */
const ESTATE_SPECS = ["نوع معامله", "شهر", "نشانی", "متراژ", "اتاق خواب", "سرویس", "سال ساخت", "طبقه"];
const specValue = (p: Product, label: string) => p.specs?.find((x) => x.label.trim() === label || x.label.trim() === P(label))?.value;

export function Products({ shop, setShop, onSample, focus, resumeId, gold, gym, cinema, estate, wheel }: Props) {
  const api = useShopApi();
  const [editing, setEditing] = useState<string | null>(focus ?? null);
  useBackStep(editing !== null, () => setEditing(null)); // Back returns to the list
  const [f, setF] = useState<Filters>(NO_FILTERS);
  const [more, setMore] = useState(false);
  const [sort, setSort] = useState<Sort>("new");
  const [page, setPage] = useState(0);
  const [stats, setStats] = useState<Record<string, ShopProductStat>>({});
  const sel = useSelection();
  useEffect(() => {
    if (resumeId) api.shopProductStats(resumeId).then((r) => setStats(r.stats), () => undefined);
  }, [resumeId]);

  const cats = new Map(shop.categories.map((c) => [c.id, c.name]));
  const update = (id: string, patch: Partial<Product>) => setShop({ products: shop.products.map((p) => (p.id === id ? { ...p, ...patch } : p)) });
  const updateMany = (ids: Set<string>, change: (p: Product) => Partial<Product>) => setShop({ products: shop.products.map((p) => (ids.has(p.id) ? { ...p, ...change(p) } : p)) });
  const add = () => {
    const id = newId();
    setShop({ products: [{ id, name: cinema ? P("فیلم جدید") : estate ? P("آگهی جدید") : P("محصول جدید"), price: 0, images: [], ...(cinema ? { film: {} } : {}), ...(estate ? { specs: ESTATE_SPECS.map((label) => ({ label: P(label), value: label === "نوع معامله" ? (panelLang() === "en" ? "For sale" : "فروش") : "" })) } : {}), categoryId: f.cat && f.cat !== "-" ? f.cat : shop.categories[0]?.id }, ...shop.products] });
    setEditing(id);
  };
  const live = shop.products.filter((p) => !p.trashed);
  const current = live.find((p) => p.id === editing);

  if (live.length === 0)
    return (
      <div className="shm-empty">
        <h3>{cinema ? P("هنوز فیلمی اضافه نکرده‌اید") : estate ? P("هنوز آگهی‌ای اضافه نکرده‌اید") : P("هنوز محصولی اضافه نکرده‌اید")}</h3>
        <p className="muted">{cinema ? P("تا وقتی فیلمی نباشد، پیش‌نمایش فیلم‌های نمونه را نشان می‌دهد. سایت منتشرشده فقط فیلم‌های خودتان را دارد.") : P("تا وقتی محصولی نباشد، پیش‌نمایش محصولات نمونه را نشان می‌دهد. سایت منتشرشده فقط محصولات خودتان را دارد.")}</p>
        <div className="row gap">
          <button type="button" className="btn" onClick={add}>
            {cinema ? P("+ افزودن اولین فیلم") : estate ? P("+ افزودن اولین آگهی") : P("+ افزودن اولین محصول")}
          </button>
          {onSample && (
            <button type="button" className="btn ghost" onClick={onSample}>
              {cinema ? P("شروع با فیلم‌های نمونه (بعداً عوضشان کنید)") : estate ? P("شروع با آگهی‌های نمونه (بعداً عوضشان کنید)") : P("شروع با محصولات نمونه (بعداً عوضشان کنید)")}
            </button>
          )}
        </div>
      </div>
    );

  if (current) {
    const index = live.indexOf(current);
    return (
      <div className="shm-edit shm-edit-page">
        <div className="shm-toolbar">
          <button type="button" className="btn ghost small" onClick={() => setEditing(null)}>
            → {cinema ? P("همه‌ی فیلم‌ها") : estate ? P("همه‌ی آگهی‌ها") : P("همه‌ی محصولات")}
          </button>
          <div className="row gap">
            <button type="button" className="btn ghost small" disabled={index <= 0} onClick={() => setEditing(live[index - 1]!.id)}>
              {cinema ? P("فیلم قبلی") : estate ? P("آگهی قبلی") : P("محصول قبلی")}
            </button>
            <button type="button" className="btn ghost small" disabled={index >= live.length - 1} onClick={() => setEditing(live[index + 1]!.id)}>
              {cinema ? P("فیلم بعدی") : estate ? P("آگهی بعدی") : P("محصول بعدی")}
            </button>
          </div>
        </div>
        <ProductForm
          key={current.id}
          p={current}
          categories={shop.categories}
          stat={stats[current.id]}
          gold={gold ? shop.goldRate ?? { rate: 0, profit: 7, tax: 10 } : undefined}
          gym={Boolean(gym) && (current.categoryId === shop.showcaseCategoryId || Boolean(current.sessions?.length))}
          cinema={cinema}
          estate={estate}
          wheel={wheel}
          onChange={(patch) => update(current.id, patch)}
          onCopy={() => {
            const id = newId();
            setShop({ products: [{ ...structuredClone(current), id, name: `${current.name} (کپی)`, hidden: true }, ...shop.products] });
            setEditing(id);
          }}
          onRemove={() => {
            if (!window.confirm(`«${current.name}» به سطل زباله برود؟ (از بخش «سطل زباله» برمی‌گردد)`)) return;
            update(current.id, { trashed: true });
            setEditing(null);
          }}
        />
      </div>
    );
  }

  /* Filtering and sorting */
  const q = f.q.trim();
  const list = live.filter((p) => {
    const price = unitPrice(p);
    const left = stockOf(p);
    const rating = stats[p.id]?.rating ?? 0;
    return (
      (!q || p.name.includes(q) || p.id === q || (p.description ?? "").includes(q)) &&
      (!f.cat || (f.cat === "-" ? !p.categoryId || !cats.has(p.categoryId) : p.categoryId === f.cat)) &&
      (f.min === undefined || price >= f.min) &&
      (f.max === undefined || price <= f.max) &&
      (!f.sale || onSale(p)) &&
      (!f.stock || (f.stock === "out" ? left === 0 : f.stock === "low" ? left !== undefined && left > 0 && left <= LOW : left !== 0)) &&
      (!f.stars || rating >= f.stars) &&
      (!f.hidden || p.hidden)
    );
  });
  const order = new Map(live.map((p, i) => [p.id, i]));
  const by: Record<Sort, (a: Product, b: Product) => number> = {
    new: (a, b) => order.get(a.id)! - order.get(b.id)!,
    best: (a, b) => (stats[b.id]?.sold ?? 0) - (stats[a.id]?.sold ?? 0),
    cheap: (a, b) => unitPrice(a) - unitPrice(b),
    dear: (a, b) => unitPrice(b) - unitPrice(a),
    stock: (a, b) => (stockOf(a) ?? Infinity) - (stockOf(b) ?? Infinity),
    rating: (a, b) => (stats[b.id]?.rating ?? 0) - (stats[a.id]?.rating ?? 0),
    name: (a, b) => a.name.localeCompare(b.name, "fa"),
  };
  list.sort(by[sort]);
  const pages = Math.ceil(list.length / PAGE());
  const shown = list.slice(page * PAGE(), (page + 1) * PAGE());
  const set = (patch: Partial<Filters>) => {
    setF((x) => ({ ...x, ...patch }));
    setPage(0);
  };
  const filtered = JSON.stringify(f) !== JSON.stringify(NO_FILTERS);

  return (
    <div className="shm-products">
      <div className="shm-toolbar">
        <input placeholder={P("جست‌وجوی نام یا توضیحات…")} value={f.q} onChange={(e) => set({ q: e.target.value })} />
        <select value={f.cat} aria-label={P("دسته")} onChange={(e) => set({ cat: e.target.value })}>
          <option value="">{estate ? P("همه‌ی نوع ملک‌ها") : P("همه‌ی دسته‌ها")}</option>
          {shop.categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
          <option value="-">{P("بدون دسته")}</option>
        </select>
        <select value={sort} aria-label={P("مرتب‌سازی")} onChange={(e) => setSort(e.target.value as Sort)}>
          <option value="new">{P("جدیدترین")}</option>
          {!estate && <option value="best">{P("پرفروش‌ترین")}</option>}
          <option value="cheap">{P("ارزان‌ترین")}</option>
          <option value="dear">{P("گران‌ترین")}</option>
          {!estate && <option value="stock">{P("کمترین موجودی")}</option>}
          {!estate && <option value="rating">{P("بیشترین امتیاز")}</option>}
          <option value="name">{P("نام (الفبا)")}</option>
        </select>
        <button type="button" className="btn ghost small" aria-expanded={more} onClick={() => setMore(!more)}>
          {P("فیلترهای بیشتر")}{filtered ? " •" : ""}
        </button>
        <button type="button" className="btn small" onClick={add}>
          {cinema ? P("+ فیلم جدید") : estate ? P("+ آگهی جدید") : P("+ محصول جدید")}
        </button>
      </div>
      {more && (
        <div className="shm-filters">
          <Field label={P("قیمت از")}>
            <MoneyInput value={f.min} placeholder="۰" onChange={(n) => set({ min: n || undefined })} />
          </Field>
          <Field label={P("قیمت تا")}>
            <MoneyInput value={f.max} placeholder={P("نامحدود")} onChange={(n) => set({ max: n || undefined })} />
          </Field>
          {!estate && (
            <>
          <Field label={P("موجودی")}>
            <select value={f.stock} onChange={(e) => set({ stock: e.target.value as StockFilter })}>
              <option value="">{P("همه")}</option>
              <option value="in">{P("موجود")}</option>
              <option value="low">{P("رو به اتمام (")}{showNumber(LOW)} {P("یا کمتر)")}</option>
              <option value="out">{P("ناموجود")}</option>
            </select>
          </Field>
          <Field label={P("امتیاز مشتری‌ها")}>
            <select value={f.stars} onChange={(e) => set({ stars: Number(e.target.value) })}>
              <option value={0}>{P("همه")}</option>
              {[4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {showNumber(n)} {P("ستاره و بیشتر")}
                </option>
              ))}
            </select>
          </Field>
            </>
          )}
          <label className="shm-inline">
            <input type="checkbox" checked={f.sale} onChange={(e) => set({ sale: e.target.checked })} />
            {P("🔥 فقط حراجی‌ها")}
          </label>
          <label className="shm-inline">
            <input type="checkbox" checked={f.hidden} onChange={(e) => set({ hidden: e.target.checked })} />
            {P("فقط پنهان‌ها")}
          </label>
          {filtered && (
            <button type="button" className="btn ghost small" onClick={() => set(NO_FILTERS)}>
              {P("حذف فیلترها")}
            </button>
          )}
        </div>
      )}
      <div className="shm-batch">
        <SelectAll ids={list.map((p) => p.id)} sel={sel} />
        <span className="muted">
          {showNumber(list.length)} {P("از")} {showNumber(live.length)} {cinema ? P("فیلم") : estate ? P("آگهی") : P("محصول")}
        </span>
      </div>
      {sel.picked.size > 0 && <BatchBar shop={shop} picked={sel.picked} updateMany={updateMany} onDone={sel.clear} />}
      {list.length === 0 ? (
        <p className="muted shm-hint">{cinema ? P("فیلمی با این مشخصات نیست.") : P("محصولی با این مشخصات نیست.")}</p>
      ) : (
        <ul className="shm-prows">
          {shown.map((p) => {
            const left = stockOf(p);
            const st = stats[p.id];
            return (
              <li key={p.id} className={p.hidden ? "off" : ""}>
                <input type="checkbox" aria-label={Pf("انتخاب {0}", p.name)} checked={sel.has(p.id)} onChange={() => sel.toggle(p.id)} />
                <button type="button" className="shm-prow" onClick={() => setEditing(p.id)}>
                  <span className="shm-thumb">{p.images[0] ? <img src={p.images[0]} alt="" /> : "🖼"}</span>
                  <span className="shm-prow-name">
                    <b>{p.name || P("بدون نام")}</b>
                    <small className="muted">{cats.get(p.categoryId ?? "") ?? P("بدون دسته")}</small>
                  </span>
                  <span className="shm-prow-price">
                    {onSale(p) && <s className="muted">{formatToman(p.price, panelLang())}</s>}
                    <b>{formatToman(unitPrice(p), panelLang())}</b>
                  </span>
                  {estate ? (
                    <>
                      <span className="shm-prow-stock">
                        <small className="muted">{P("نوع معامله")}</small>
                        {specValue(p, "نوع معامله") || "—"}
                      </span>
                      <span className="shm-prow-sold">
                        <small className="muted">{P("شهر")}</small>
                        {specValue(p, "شهر") || "—"}
                      </span>
                    </>
                  ) : (
                    <>
                  <span className={`shm-prow-stock${left === 0 ? " red" : left !== undefined && left <= LOW ? " warn" : ""}`}>
                    <small className="muted">{P("موجودی")}</small>
                    {left === undefined ? P("نامحدود") : left === 0 ? P("ناموجود") : showNumber(left)}
                  </span>
                  <span className="shm-prow-sold">
                    <small className="muted">{P("فروش")}</small>
                    {showNumber(st?.sold ?? 0)}
                  </span>
                  <span className="shm-prow-rate">{st?.rating ? `★ ${showNumber(st.rating)}` : "—"}</span>
                    </>
                  )}
                  <span className="shm-tags">
                    {p.hidden && <i className="gray">{P("پنهان")}</i>}
                    {onSale(p) && <i className="green">{P("حراج")}</i>}
                    {p.featured && <i>{P("ویژه")}</i>}
                    {allVariantKeys(p).length ? <i className="gray">{showNumber(allVariantKeys(p).length)} {P("ترکیب")}</i> : null}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {pages > 1 && <Pager page={page} pages={pages} onPage={setPage} />}
    </div>
  );
}

/* ───────────── Changing many products at once ───────────── */

type BatchAction = "" | "category" | "price" | "percent" | "stock" | "sale" | "unsale" | "hide" | "show" | "feature" | "unfeature" | "trash";

function BatchBar({ shop, picked, updateMany, onDone }: { shop: Shop; picked: Set<string>; updateMany: (ids: Set<string>, change: (p: Product) => Partial<Product>) => void; onDone: () => void }) {
  const [action, setAction] = useState<BatchAction>("");
  const [cat, setCat] = useState(shop.categories[0]?.id ?? "");
  const [price, setPrice] = useState<number | undefined>();
  const [percent, setPercent] = useState("");
  const [stock, setStock] = useState("");
  const [ends, setEnds] = useState<string | undefined>();
  const n = showNumber(picked.size);
  const pct = Number(readNumber(percent.replace(/^[-−]/, "")) ?? NaN) * (/^[-−]/.test(percent.trim()) ? -1 : 1);

  const apply = () => {
    switch (action) {
      case "category":
        updateMany(picked, () => ({ categoryId: cat || undefined }));
        break;
      case "price":
        if (price === undefined) return;
        updateMany(picked, () => ({ price, salePrice: undefined, saleEndsAt: undefined }));
        break;
      case "percent":
        if (!Number.isFinite(pct) || pct === 0 || pct <= -100) return;
        // Raises or lowers every price, combinations included; a running sale moves with it.
        updateMany(picked, (p) => ({
          price: roundPrice(p.price * (1 + pct / 100)),
          salePrice: p.salePrice === undefined ? undefined : roundPrice(p.salePrice * (1 + pct / 100)),
          variants: p.variants?.map((v) => (v.price === undefined ? v : { ...v, price: roundPrice(v.price * (1 + pct / 100)) })),
        }));
        break;
      case "stock": {
        const s = readNumber(stock);
        updateMany(picked, () => ({ stock: s === undefined ? undefined : Math.min(s, 100000) }));
        break;
      }
      case "sale":
        if (!Number.isFinite(pct) || pct <= 0 || pct >= 100) return;
        updateMany(picked, (p) => ({ salePrice: roundPrice(p.price * (1 - pct / 100)), saleEndsAt: ends }));
        break;
      case "unsale":
        updateMany(picked, () => ({ salePrice: undefined, saleEndsAt: undefined }));
        break;
      case "hide":
      case "show":
        updateMany(picked, () => ({ hidden: action === "hide" || undefined }));
        break;
      case "feature":
      case "unfeature":
        updateMany(picked, () => ({ featured: action === "feature" || undefined }));
        break;
      case "trash":
        if (!window.confirm(`${n} محصول به سطل زباله برود؟`)) return;
        updateMany(picked, () => ({ trashed: true }));
        break;
      default:
        return;
    }
    setAction("");
    onDone();
  };

  return (
    <div className="shm-batchbar">
      <b>{n} {P("محصول انتخاب شده:")}</b>
      <select value={action} aria-label={P("کار گروهی")} onChange={(e) => setAction(e.target.value as BatchAction)}>
        <option value="">{P("یک کار انتخاب کنید…")}</option>
        <option value="category">{P("تغییر دسته")}</option>
        <option value="price">{P("تعیین قیمت")}</option>
        <option value="percent">{P("افزایش یا کاهش درصدی قیمت")}</option>
        <option value="stock">{P("تعیین موجودی")}</option>
        <option value="sale">{P("حراج با درصد تخفیف")}</option>
        <option value="unsale">{P("برداشتن حراج")}</option>
        <option value="feature">{P("ویژه کردن (صفحه‌ی اول)")}</option>
        <option value="unfeature">{P("برداشتن از ویژه‌ها")}</option>
        <option value="hide">{P("پنهان کردن از سایت")}</option>
        <option value="show">{P("نمایش در سایت")}</option>
        <option value="trash">{P("انتقال به سطل زباله")}</option>
      </select>
      {action === "category" && (
        <select value={cat} aria-label={P("دسته‌ی تازه")} onChange={(e) => setCat(e.target.value)}>
          {shop.categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
          <option value="">{P("بدون دسته")}</option>
        </select>
      )}
      {action === "price" && <MoneyInput value={price} placeholder={P("قیمت تازه")} onChange={setPrice} />}
      {(action === "percent" || action === "sale") && (
        <span className="shm-pct">
          <input inputMode="numeric" value={percent} placeholder={action === "sale" ? P("مثلاً ۲۰") : P("مثلاً ۱۵ یا ‎-۱۰")} aria-label={P("درصد")} onChange={(e) => setPercent(e.target.value)} />
          <i>{P("٪")}</i>
        </span>
      )}
      {action === "sale" && (
        <label className="shm-inline">
          {P("پایان حراج:")} <DateTimeInput value={ends} onChange={setEnds} />
        </label>
      )}
      {action === "stock" && <input inputMode="numeric" value={stock} placeholder={P("خالی: نامحدود")} aria-label={P("موجودی تازه")} onChange={(e) => setStock(e.target.value)} />}
      {action && (
        <button type="button" className={`btn small${action === "trash" ? " danger" : ""}`} onClick={apply}>
          {P("اعمال")}
        </button>
      )}
      {action === "percent" && <small className="muted">{P("عدد مثبت قیمت‌ها را بالا می‌برد و منفی پایین؛ به هزار تومان گرد می‌شود.")}</small>}
      {action === "price" && <small className="muted">{P("حراج این محصولات برداشته می‌شود.")}</small>}
    </div>
  );
}

/* ───────────── The product form ───────────── */

function ProductForm({
  p,
  categories,
  stat,
  gold,
  gym,
  cinema,
  estate,
  wheel,
  onChange,
  onCopy,
  onRemove,
}: {
  p: Product;
  categories: Shop["categories"];
  stat?: ShopProductStat;
  /** The gold rate of a gold shop (its products are priced from it). */
  gold?: NonNullable<Shop["goldRate"]>;
  /** A gym's class: its weekly sessions. */
  gym?: boolean;
  /** A film of the cinema template: film fields instead of price, stock and choices. */
  cinema?: boolean;
  /** A real estate listing: no stock, sale or choices; features as a list. */
  estate?: boolean;
  wheel?: boolean;
  onChange: (patch: Partial<Product>) => void;
  onCopy: () => void;
  onRemove: () => void;
}) {
  const move = (from: number, to: number) => {
    const images = [...p.images];
    const [img] = images.splice(from, 1);
    images.splice(to, 0, img!);
    onChange({ images });
  };
  return (
    <div className="shm-form">
      {!estate && stat && (stat.sold > 0 || stat.reviews) ? (
        <p className="shm-pstat muted">
          {showNumber(stat.sold)} {P("عدد فروخته شده ·")} {formatToman(stat.revenue, panelLang())}
          {stat.rating ? Pf(" · ★ {0} از {1} نظر", showNumber(stat.rating), showNumber(stat.reviews ?? 0)) : ""}
        </p>
      ) : null}
      <div className="shm-images">
        {p.images.map((src, k) => (
          <figure key={src + k}>
            <img src={src} alt="" />
            <button type="button" className="shm-img-x" aria-label={P("حذف عکس")} onClick={() => onChange({ images: p.images.filter((_, i) => i !== k) })}>
              ×
            </button>
            {k === 0 ? (
              <figcaption>{cinema ? P("پوستر") : P("عکس اصلی")}</figcaption>
            ) : (
              <figcaption className="shm-img-tools">
                <button type="button" title={P("جلوتر")} aria-label={P("جلوتر")} onClick={() => move(k, k - 1)}>
                  →
                </button>
                <button type="button" title={P("عکس اصلی شود")} onClick={() => move(k, 0)}>
                  {P("اصلی")}
                </button>
                {k < p.images.length - 1 && (
                  <button type="button" title={P("عقب‌تر")} aria-label={P("عقب‌تر")} onClick={() => move(k, k + 1)}>
                    ←
                  </button>
                )}
              </figcaption>
            )}
          </figure>
        ))}
        {p.images.length < 6 && (
          <div className="shm-add-img">
            <ImagePicker label={P("+ افزودن عکس")} onChange={(url) => onChange({ images: [...p.images, url] })} />
          </div>
        )}
      </div>
      <div className="shm-grid">
        <Field label={cinema ? P("نام فیلم") : estate ? P("عنوان آگهی") : P("نام محصول")} wide>
          <input value={p.name} maxLength={120} onChange={(e) => onChange({ name: e.target.value })} onBlur={(e) => !e.target.value.trim() && onChange({ name: estate ? P("آگهی بدون عنوان") : P("محصول بدون نام") })} />
        </Field>
        <Field label={cinema ? P("ژانر") : estate ? P("نوع ملک") : P("دسته")}>
          <select value={p.categoryId ?? ""} onChange={(e) => onChange({ categoryId: e.target.value || undefined })}>
            <option value="">{cinema ? P("بدون ژانر") : estate ? P("بدون نوع") : P("بدون دسته")}</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>
        {!estate && <Field label={P("برچسب روی عکس")} hint={P("مثلاً «جدید» یا «حراج»؛ خالی بگذارید تا نمایش داده نشود.")}>
          <input value={p.badge ?? ""} maxLength={20} onChange={(e) => onChange({ badge: e.target.value || undefined })} />
        </Field>}
        {cinema ? null : gold && p.gold ? (
          <Field label={P("قیمت")} hint={P("از وزن، عیار و اجرت با نرخ روز حساب می‌شود (بخش «طلا» پایین‌تر).")}>
            <input readOnly value={formatToman(unitPrice(p), panelLang())} />
          </Field>
        ) : estate ? (
          <Field label={P("قیمت")} hint={P("قیمت فروش، یا اجاره‌ی ماهانه اگر نوع معامله «اجاره» است.")}>
            <MoneyInput value={p.price} onChange={(n) => onChange({ price: n ?? 0 })} />
          </Field>
        ) : (
          <>
            <Field label={P("قیمت")}>
              <MoneyInput value={p.price} onChange={(n) => onChange({ price: n ?? 0 })} />
            </Field>
            <Field label={P("قیمت حراج")} hint={P("اگر پر شود، قیمت اصلی خط‌خورده نمایش داده می‌شود.")}>
              <MoneyInput value={p.salePrice} placeholder={P("بدون حراج")} onChange={(n) => onChange({ salePrice: n, saleEndsAt: n === undefined ? undefined : p.saleEndsAt })} />
            </Field>
          </>
        )}
        {!cinema && !estate && (
        <Field label={P("موجودی")} hint={P("خالی: نامحدود · ۰: ناموجود")}>
          <input
            inputMode="numeric"
            key={p.stock ?? ""}
            defaultValue={p.stock === undefined ? "" : String(p.stock)}
            onBlur={(e) => {
              const n = readNumber(e.target.value);
              onChange({ stock: n === undefined ? undefined : Math.min(n, 100000) });
            }}
          />
        </Field>
        )}
        {!cinema && !estate && <SaleEndField p={p} onChange={onChange} />}
        <Field label={cinema ? P("نقد و خلاصه‌ی داستان") : P("توضیحات")} hint={cinema || estate ? P("هر خط یک پاراگراف می‌شود.") : undefined} wide>
          <textarea rows={cinema ? 8 : 4} maxLength={3000} value={p.description ?? ""} onChange={(e) => onChange({ description: e.target.value || undefined })} />
        </Field>
      </div>
      {wheel && (
        <Field label={P("رنگ صفحه در چرخ منو")} hint={P("وقتی این پیتزا انتخاب شود، صفحه‌ی منو این رنگ می‌شود. عکسِ بریده‌شده (PNG با زمینه‌ی شفاف) روی صفحه‌ی سنگی بهتر می‌نشیند.")}>
          <input type="color" value={p.accent ?? "#7d1a10"} onChange={(e) => onChange({ accent: e.target.value })} />
        </Field>
      )}
      {gold && <GoldFields p={p} rate={gold} onChange={onChange} />}
      {gym && <SessionsEditor p={p} onChange={onChange} />}
      {cinema && <FilmFields p={p} onChange={onChange} />}
      {!cinema && !estate && <OptionsEditor p={p} onChange={onChange} />}
      {estate && (
        <Field label={P("لینک نقشه‌ی ملک")} hint={P("لینک جای ملک را از گوگل‌مپ، نشان یا بلد کپی کنید؛ در صفحه‌ی ملک نقشه نشان داده می‌شود. خالی بماند، نقشه‌ای نشان داده نمی‌شود.")} wide>
          <input
            dir="ltr"
            key={p.mapUrl ?? ""}
            defaultValue={p.mapUrl ?? ""}
            maxLength={500}
            placeholder="https://maps.google.com/..."
            onBlur={(e) => {
              const v = e.target.value.trim();
              onChange({ mapUrl: /^https?:\/\/\S+$/.test(v) ? v : undefined });
            }}
          />
        </Field>
      )}
      {estate && (
        <Field label={P("امکانات (هر خط یکی)")} hint={P("مثلاً آسانسور، پارکینگ، انباری")} wide>
          <textarea
            rows={4}
            maxLength={1500}
            key={(p.amenities ?? []).join("|")}
            defaultValue={(p.amenities ?? []).join("\n")}
            onBlur={(e) => {
              const list = e.target.value.split("\n").map((x) => x.trim().slice(0, 30)).filter(Boolean).slice(0, 16);
              onChange({ amenities: list.length ? list : undefined });
            }}
          />
        </Field>
      )}
      {!cinema && <SpecsEditor p={p} onChange={onChange} />}
      <details className="shm-seo">
        <summary>{P("تنظیمات سئو (نمایش در گوگل)")}</summary>
        <p className="muted">{P("اگر خالی بماند، از نام و توضیحات محصول ساخته می‌شود.")}</p>
        <Field label={Pf("عنوان در نتایج جست‌وجو ({0} از ۷۰)", showNumber((p.seoTitle ?? "").length))}>
          <input value={p.seoTitle ?? ""} maxLength={70} placeholder={p.name} onChange={(e) => onChange({ seoTitle: e.target.value || undefined })} />
        </Field>
        <Field label={Pf("توضیح در نتایج جست‌وجو ({0} از ۱۶۰)", showNumber((p.seoDescription ?? "").length))}>
          <textarea rows={2} maxLength={160} value={p.seoDescription ?? ""} placeholder={(p.description ?? "").slice(0, 160)} onChange={(e) => onChange({ seoDescription: e.target.value || undefined })} />
        </Field>
        <div className="shm-serp" aria-hidden>
          <b>{p.seoTitle || p.name}</b>
          <span>{p.seoDescription || (p.description ?? "").slice(0, 160)}</span>
        </div>
      </details>
      <div className="shm-checks">
        <label>
          <input type="checkbox" checked={Boolean(p.featured)} onChange={(e) => onChange({ featured: e.target.checked || undefined })} />
          {cinema ? P("فیلم ویژه (بالای صفحه‌ی اول نمایش داده شود)") : estate ? P("آگهی ویژه (در صفحه‌ی اول نمایش داده شود)") : P("محصول ویژه (در بخش ویژه‌ی صفحه‌ی اول نمایش داده شود)")}
        </label>
        <label>
          <input type="checkbox" checked={Boolean(p.hidden)} onChange={(e) => onChange({ hidden: e.target.checked || undefined })} />
          {P("فعلاً در سایت نمایش داده نشود")}
        </label>
      </div>
      <div className="row gap wrap">
        <button type="button" className="btn ghost" onClick={onCopy}>
          {cinema ? P("کپی از این فیلم") : estate ? P("کپی از این آگهی") : P("کپی از این محصول")}
        </button>
        <button type="button" className="btn ghost danger" onClick={onRemove}>
          {P("انتقال به سطل زباله")}
        </button>
      </div>
    </div>
  );
}
