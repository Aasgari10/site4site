// Shop manager tabs for the site's own texts: customer quotes on the home page, and the contact,
// questions and text pages (about us, terms…). All of it is site content and saves with the editor.

import { useState } from "react";
import { useBackStep } from "../../lib/backStep";
import type { ResumeData, Shop } from "@rb/schema";
import { newId } from "../editor/list";
import { Field, ImagePicker, showNumber } from "./fields";
import { P, Pf, pnum } from "./panelLang";

type Site = NonNullable<ResumeData["site"]>;
type Quote = NonNullable<Site["testimonials"]>[number];
type Props = { data: ResumeData; onData: (d: ResumeData) => void };

const setSiteOf = (data: ResumeData, onData: Props["onData"]) => (patch: Partial<Site>) => onData({ ...data, site: { gallery: [], ...data.site, ...patch } });

/** Moves item k of a list one place up (-1) or down (+1). */
function moved<T>(list: T[], k: number, by: -1 | 1): T[] {
  const next = [...list];
  const j = k + by;
  if (j < 0 || j >= next.length) return next;
  [next[k], next[j]] = [next[j]!, next[k]!];
  return next;
}

function OrderButtons({ k, count, onMove }: { k: number; count: number; onMove: (by: -1 | 1) => void }) {
  return (
    <>
      <button type="button" className="btn ghost small" disabled={k === 0} aria-label={P("بالاتر")} onClick={() => onMove(-1)}>
        ↑
      </button>
      <button type="button" className="btn ghost small" disabled={k === count - 1} aria-label={P("پایین‌تر")} onClick={() => onMove(1)}>
        ↓
      </button>
    </>
  );
}

/* ───────────── Customer quotes on the home page ───────────── */

export function Quotes({ data, onData }: Props) {
  const setSite = setSiteOf(data, onData);
  const list = data.site?.testimonials ?? [];
  const save = (next: Quote[]) => setSite({ testimonials: next.length ? next : undefined });
  const update = (id: string, patch: Partial<Quote>) => save(list.map((q) => (q.id === id ? { ...q, ...patch } : q)));
  return (
    <div className="shm-cats">
      <div className="shm-toolbar">
        <p className="muted">{P("نظرهایی که در اسلایدر «نظرات مشتریان» صفحه‌ی اول نمایش داده می‌شوند. (نظرهای مشتری‌ها روی هر محصول در بخش «نظرات» است.)")}</p>
        {list.length < 20 && (
          <button type="button" className="btn small" onClick={() => save([{ id: newId(), name: P("نام مشتری"), text: P("متن نظر"), rating: 5 }, ...list])}>
            {P("+ نظر جدید")}
          </button>
        )}
      </div>
      {list.length === 0 && <p className="muted shm-hint">{P("نظری اضافه نشده است؛ تا وقتی خالی باشد، این بخش در سایت نمایش داده نمی‌شود.")}</p>}
      {list.map((q, k) => (
        <div key={q.id} className={`shm-slide${q.hidden ? " off" : ""}`}>
          <span className="shm-avatar">{q.image ? <img src={q.image} alt="" /> : q.name.charAt(0)}</span>
          <div className="shm-slide-fields">
            <div className="shm-grid">
              <Field label={P("نام")}>
                <input value={q.name} maxLength={80} onChange={(e) => update(q.id, { name: e.target.value })} />
              </Field>
              <Field label={P("محصول یا توضیح")} hint={P("مثلاً «خرید: لپ‌تاپ ایسوس»")}>
                <input value={q.role ?? ""} maxLength={100} onChange={(e) => update(q.id, { role: e.target.value || undefined })} />
              </Field>
              <Field label={P("امتیاز")}>
                <select value={q.rating ?? 5} onChange={(e) => update(q.id, { rating: Number(e.target.value) })}>
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {"★".repeat(n)} ({showNumber(n)})
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <Field label={P("متن نظر")}>
              <textarea rows={2} maxLength={600} value={q.text} onChange={(e) => update(q.id, { text: e.target.value })} />
            </Field>
            <div className="row gap wrap">
              <ImagePicker value={q.image} label={q.image ? P("عوض کردن عکس") : P("افزودن عکس")} onChange={(url) => update(q.id, { image: url })} />
              <label className="shm-inline">
                <input type="checkbox" checked={!q.hidden} onChange={(e) => update(q.id, { hidden: e.target.checked ? undefined : true })} />
                {P("نمایش در سایت")}
              </label>
              <OrderButtons k={k} count={list.length} onMove={(by) => save(moved(list, k, by))} />
              <button type="button" className="btn ghost small danger" onClick={() => window.confirm(`نظر «${q.name}» حذف شود؟`) && save(list.filter((x) => x.id !== q.id))}>
                {P("حذف")}
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ───────────── Contact, questions and text pages ───────────── */

type Faq = NonNullable<Shop["faq"]>[number];
type Page = NonNullable<Shop["pages"]>[number];

/** A web-address part from a title: latin letters, digits and dashes. */
const slugify = (text: string, taken: string[]) => {
  let base = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 24);
  if (!base) base = "page";
  let slug = base;
  for (let n = 2; taken.includes(slug); n++) slug = `${base}-${n}`;
  return slug;
};

export function Pages({ data, onData, shop, setShop, faqCategories, textPages = true }: Props & { shop: Shop; setShop: (s: Partial<Shop>) => void; faqCategories?: boolean; textPages?: boolean }) {
  const setSite = setSiteOf(data, onData);
  const site = data.site;
  const b = data.basics;
  const faq = shop.faq ?? [];
  const pages = shop.pages ?? [];
  const saveFaq = (next: Faq[]) => setShop({ faq: next.length ? next : undefined });
  const savePages = (next: Page[]) => setShop({ pages: next.length ? next : undefined });
  const [open, setOpen] = useState<string | null>(null);
  useBackStep(open !== null, () => setOpen(null)); // Back returns to the list

  return (
    <div className="shm-cats">
      <h3>{P("📞 صفحه‌ی «تماس با ما»")}</h3>
      <div className="shm-grid">
        <Field label={P("تلفن")}>
          <input dir="ltr" value={b.phone ?? ""} maxLength={20} onChange={(e) => onData({ ...data, basics: { ...b, phone: e.target.value || undefined } })} />
        </Field>
        <Field label={P("ایمیل")}>
          <input dir="ltr" type="email" value={b.email ?? ""} maxLength={120} onChange={(e) => onData({ ...data, basics: { ...b, email: e.target.value || undefined } })} />
        </Field>
        <Field label={P("ساعت کاری")}>
          <input value={site?.contactNote ?? ""} maxLength={500} placeholder={P("مثلاً شنبه تا پنجشنبه ۹ تا ۲۰")} onChange={(e) => setSite({ contactNote: e.target.value || undefined })} />
        </Field>
        <Field label={P("نشانی")} wide>
          <input value={site?.address ?? ""} maxLength={200} onChange={(e) => setSite({ address: e.target.value || undefined })} />
        </Field>
        <Field label={P("لینک نقشه برای مسیریابی")} hint={P("لینک مکان فروشگاه در گوگل‌مپ، نشان یا بلد")} wide>
          <input dir="ltr" value={site?.mapUrl ?? ""} maxLength={500} placeholder="https://…" onChange={(e) => setSite({ mapUrl: e.target.value || undefined })} />
        </Field>
        <Field label={P("متن بالای صفحه")} wide>
          <textarea rows={2} maxLength={1000} value={site?.contactText ?? ""} onChange={(e) => setSite({ contactText: e.target.value || undefined })} />
        </Field>
      </div>

      <h3>{P("❓ سؤالات متداول")}</h3>
      <Field label={P("عنوان صفحه")}>
        <input value={shop.faqTitle ?? ""} maxLength={120} placeholder={P("سؤالات متداول")} onChange={(e) => setShop({ faqTitle: e.target.value || undefined })} />
      </Field>
      {faq.length === 0 && <p className="muted">{P("تا وقتی سؤالی ننویسید، این صفحه در سایت ساخته نمی‌شود.")}</p>}
      {faq.map((x, k) => (
        <div key={x.id} className="shm-faq">
          <input value={x.q} maxLength={200} placeholder={P("سؤال")} aria-label={P("سؤال")} onChange={(e) => saveFaq(faq.map((f) => (f.id === x.id ? { ...f, q: e.target.value } : f)))} />
          <textarea rows={2} maxLength={1500} value={x.a} placeholder={P("پاسخ")} aria-label={P("پاسخ")} onChange={(e) => saveFaq(faq.map((f) => (f.id === x.id ? { ...f, a: e.target.value } : f)))} />
          {faqCategories && (
            <input
              value={x.category ?? ""}
              maxLength={40}
              list="shm-faq-cats"
              placeholder={P("دسته (مثلاً امکانات استودیو)")}
              aria-label={P("دسته")}
              onChange={(e) => saveFaq(faq.map((f) => (f.id === x.id ? { ...f, category: e.target.value || undefined } : f)))}
            />
          )}
          <div className="row gap">
            <OrderButtons k={k} count={faq.length} onMove={(by) => saveFaq(moved(faq, k, by))} />
            <button type="button" className="btn ghost small danger" onClick={() => saveFaq(faq.filter((f) => f.id !== x.id))}>
              {P("حذف")}
            </button>
          </div>
        </div>
      ))}
      {faqCategories && (
        <datalist id="shm-faq-cats">
          {[...new Set(faq.map((f) => f.category).filter(Boolean))].map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
      )}
      {faq.length < 30 && (
        <button type="button" className="btn small" onClick={() => saveFaq([...faq, { id: newId(), q: "", a: "" }])}>
          {P("+ سؤال جدید")}
        </button>
      )}

      {textPages && (
        <>
      <h3>{P("📄 صفحه‌های متنی")}</h3>
      <p className="muted">{P("مثل «درباره‌ی ما»، «قوانین و مقررات» یا «حریم خصوصی». لینکشان در پایین سایت می‌آید.")}</p>
      {pages.map((p, k) => (
        <div key={p.id} className={`shm-page${p.hidden ? " off" : ""}`}>
          <div className="shm-page-head">
            <button type="button" className="shm-page-title" aria-expanded={open === p.id} onClick={() => setOpen(open === p.id ? null : p.id)}>
              <b>{p.title || P("بدون عنوان")}</b>
              <small className="muted" dir="ltr">
                /page/{p.slug}
              </small>
            </button>
            <OrderButtons k={k} count={pages.length} onMove={(by) => savePages(moved(pages, k, by))} />
          </div>
          {open === p.id && (
            <div className="shm-slide-fields">
              <div className="shm-grid">
                <Field label={P("عنوان")}>
                  <input value={p.title} maxLength={80} onChange={(e) => savePages(pages.map((x) => (x.id === p.id ? { ...x, title: e.target.value } : x)))} />
                </Field>
                <Field label={P("نشانی صفحه")} hint={P("حروف کوچک انگلیسی، عدد و خط تیره")}>
                  <input
                    dir="ltr"
                    value={p.slug}
                    maxLength={30}
                    onChange={(e) => {
                      const slug = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "");
                      if (slug && !pages.some((x) => x.id !== p.id && x.slug === slug)) savePages(pages.map((x) => (x.id === p.id ? { ...x, slug } : x)));
                    }}
                  />
                </Field>
              </div>
              <Field label={P("متن")} hint={P("برای پاراگراف تازه یک خط خالی بگذارید.")}>
                <textarea rows={8} maxLength={8000} value={p.text} onChange={(e) => savePages(pages.map((x) => (x.id === p.id ? { ...x, text: e.target.value } : x)))} />
              </Field>
              <div className="row gap wrap">
                <label className="shm-inline">
                  <input type="checkbox" checked={!p.hidden} onChange={(e) => savePages(pages.map((x) => (x.id === p.id ? { ...x, hidden: e.target.checked ? undefined : true } : x)))} />
                  {P("نمایش در سایت")}
                </label>
                <button type="button" className="btn ghost small danger" onClick={() => window.confirm(`صفحه‌ی «${p.title}» حذف شود؟`) && savePages(pages.filter((x) => x.id !== p.id))}>
                  {P("حذف صفحه")}
                </button>
              </div>
            </div>
          )}
        </div>
      ))}
      {pages.length < 8 && (
        <div className="row gap wrap">
          {[
            [P("درباره‌ی ما"), "about"],
            [P("قوانین و مقررات"), "terms"],
            [P("حریم خصوصی"), "privacy"],
            [P("شرایط ارسال و مرجوعی"), "shipping"],
          ]
            .filter(([, slug]) => !pages.some((p) => p.slug === slug))
            .map(([title, slug]) => (
              <button key={slug} type="button" className="btn ghost small" onClick={() => savePages([...pages, { id: newId(), slug: slug!, title: title!, text: "" }])}>
                + {title}
              </button>
            ))}
          <button
            type="button"
            className="btn small"
            onClick={() => {
              const id = newId();
              savePages([...pages, { id, slug: slugify("page", pages.map((p) => p.slug)), title: P("صفحه‌ی جدید"), text: "" }]);
              setOpen(id);
            }}
          >
            {P("+ صفحه‌ی دلخواه")}
          </button>
        </div>
      )}
        </>
      )}
    </div>
  );
}
