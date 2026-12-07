// The film fields of the cinema template's panel: year, director, cast, running time, country, age rating,
// the site's own score, the review's one-line quote, the trailer, a wide still for the page's backdrop and
// where to watch it. They sit in the film's form instead of price and stock.

import type { Product } from "@rb/schema";
import { Field, ImagePicker, readNumber, showNumber } from "./fields";

type Film = NonNullable<Product["film"]>;

export function FilmFields({ p, onChange }: { p: Product; onChange: (patch: Partial<Product>) => void }) {
  const f: Film = p.film ?? {};
  const set = (patch: Partial<Film>) => onChange({ film: { ...f, ...patch } });
  const num = (v: string, min: number, max: number) => {
    const n = readNumber(v);
    return n === undefined ? undefined : Math.min(max, Math.max(min, n));
  };
  const watch = f.watch ?? [];
  return (
    <section className="shm-panel-box shm-film">
      <h4>🎬 شناسنامه‌ی فیلم</h4>
      <div className="shm-grid">
        <Field label="سال ساخت (میلادی)">
          <input inputMode="numeric" key={`y${f.year ?? ""}`} defaultValue={f.year ? String(f.year) : ""} placeholder="مثلاً 2024" onBlur={(e) => set({ year: num(e.target.value, 1888, 2100) })} />
        </Field>
        <Field label="مدت (دقیقه)">
          <input inputMode="numeric" key={`m${f.minutes ?? ""}`} defaultValue={f.minutes ? String(f.minutes) : ""} onBlur={(e) => set({ minutes: num(e.target.value, 1, 600) })} />
        </Field>
        <Field label="کارگردان">
          <input value={f.director ?? ""} maxLength={80} onChange={(e) => set({ director: e.target.value || undefined })} />
        </Field>
        <Field label="کشور">
          <input value={f.country ?? ""} maxLength={60} onChange={(e) => set({ country: e.target.value || undefined })} />
        </Field>
        <Field label="رده‌ی سنی" hint="مثلاً «+۱۳» یا «همه»">
          <input value={f.age ?? ""} maxLength={10} onChange={(e) => set({ age: e.target.value || undefined })} />
        </Field>
        <Field label={`امتیاز منتقد (از ۱۰)${f.score !== undefined ? `: ${showNumber(f.score)}` : ""}`}>
          <input type="range" min={0} max={10} step={0.1} value={f.score ?? 0} onChange={(e) => set({ score: Number(e.target.value) })} />
        </Field>
        <Field label="بازیگران" hint="با ویرگول از هم جدا کنید." wide>
          <input
            key={`c${(f.cast ?? []).join("|")}`}
            defaultValue={(f.cast ?? []).join("، ")}
            onBlur={(e) => {
              const cast = e.target.value.split(/[,،]/).map((x) => x.trim()).filter(Boolean).slice(0, 12);
              set({ cast: cast.length ? cast : undefined });
            }}
          />
        </Field>
        <Field label="جمله‌ی کوتاه نقد" hint="زیر نام فیلم و روی صفحه‌ی اول نمایش داده می‌شود." wide>
          <input value={f.quote ?? ""} maxLength={200} onChange={(e) => set({ quote: e.target.value || undefined })} />
        </Field>
        <Field label="لینک تریلر" hint="آپارات، یوتیوب یا هر نشانی دیگر" wide>
          <input value={f.trailer ?? ""} dir="ltr" maxLength={300} placeholder="https://…" onChange={(e) => set({ trailer: e.target.value || undefined })} />
        </Field>
        <Field label="تصویر پهن پس‌زمینه" hint="یک صحنه از فیلم، افقی؛ اگر نباشد عکس دوم یا پوستر استفاده می‌شود." wide>
          <span className="shm-film-still">
            {f.backdrop && <img src={f.backdrop} alt="" />}
            <ImagePicker value={f.backdrop} onChange={(url) => set({ backdrop: url })} />
            {f.backdrop && (
              <button type="button" className="btn ghost small" onClick={() => set({ backdrop: undefined })}>
                حذف
              </button>
            )}
          </span>
        </Field>
      </div>
      <h4>کجا ببینیم؟</h4>
      {watch.map((w, k) => (
        <div key={k} className="shm-film-watch">
          <input value={w.label} maxLength={40} placeholder="مثلاً «اکران سینماها» یا «فیلیمو»" onChange={(e) => set({ watch: watch.map((x, i) => (i === k ? { ...x, label: e.target.value } : x)) })} />
          <input value={w.url ?? ""} dir="ltr" maxLength={300} placeholder="https://…" onChange={(e) => set({ watch: watch.map((x, i) => (i === k ? { ...x, url: e.target.value || undefined } : x)) })} />
          <button type="button" className="btn ghost small" aria-label="حذف" onClick={() => set({ watch: watch.filter((_, i) => i !== k) })}>
            ×
          </button>
        </div>
      ))}
      {watch.length < 6 && (
        <button type="button" className="btn ghost small" onClick={() => set({ watch: [...watch, { label: "" }] })}>
          + افزودن جای تماشا
        </button>
      )}
    </section>
  );
}
