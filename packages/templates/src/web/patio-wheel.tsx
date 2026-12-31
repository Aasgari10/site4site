/** @jsxRuntime automatic @jsxImportSource react */
// The pizza wheel at the top of the menu page: up to ten pizzas on a round table. It starts with the
// whole table; choosing one brings the table close and turns it until that pizza faces the visitor,
// and the page takes the pizza's colour. Only radio buttons and CSS, so it works without scripts.
import type { CSSProperties, ReactNode } from "react";
import type { Product } from "@rb/schema";
import { L, Lf } from "../i18n";
import { safeUrl } from "../format";
import { sampleImage } from "../sample";

export const WHEEL_MAX = 10;
/** The colour of a pizza without its own, by its place on the table. */
const COLORS = ["#8f1f14", "#4a3b2a", "#a3200f", "#5c1a14", "#1f5a35", "#35611f", "#7a1208", "#6b3a1e"];

const round = (n: number) => Math.round(n * 100) / 100;

/** The pizzas' size (part of the table's radius): smaller when there are many, so they never touch. */
const RING = 0.73;
const sizeOf = (n: number) => Math.min(0.555, 1.98 * Math.sin(Math.PI / n) * RING);

/** One rule set per state: where the table goes and how far it turns. All lengths are in cqi. */
function rules(n: number, rtl: boolean) {
  const step = 360 / n;
  const out: string[] = [];
  // desktop: the close table stands at the end side (left in RTL), the text at the start side
  const desk = { r: 70.3, x: rtl ? 18.1 : 81.9, y: 69.9, target: rtl ? -60 : -120 };
  const phone = { r: 133, x: 50, y: -40, target: 90 };
  // «details»: the chosen pizza grows and stays in place while the others fade
  const big = 1.18;
  const spot = (target: number) => [Math.cos((target * Math.PI) / 180) * RING, Math.sin((target * Math.PI) / 180) * RING] as const;
  const [dx, dy] = spot(desk.target);
  const bigDesk = { x: (rtl ? 38.9 : 61.1) - big * desk.r * dx, y: 25 - big * desk.r * dy };
  const bigPhone = { x: 50, y: 48 - 1.06 * phone.r * RING };
  for (let k = 0; k < n; k++) {
    const own = -90 - step / 2 + k * step;
    const on = `.pt-wheel:has(#pt-wh-${k + 1}:checked)`;
    const turn = (target: number) => round(((((target - own) % 360) + 540) % 360) - 180);
    out.push(
      `${on}{background-color:var(--c${k + 1})}`,
      `${on} .pt-wheel-table{translate:${round(desk.x - desk.r)}cqi ${round(desk.y - desk.r)}cqi;scale:1;rotate:${turn(desk.target)}deg}`,
      `${on} .pt-wheel-info[data-k="${k + 1}"]{opacity:1;visibility:visible}`,
      `${on} .pt-wheel-info[data-k="${k + 1}"]>*{animation:pt-wheel-in .6s cubic-bezier(.2,.9,.3,1.2) backwards}`,
      `${on} .pt-wheel-pizza[data-k="${k + 1}"] .pt-wheel-dish{animation:pt-wheel-pop 1.3s cubic-bezier(.3,.7,.3,1)}`,
      `${on} .pt-wheel-glow{animation:pt-wheel-glow-${k % 2} 1.1s ease-out}`,
      `${on}:has(#pt-wh-more:checked) .pt-wheel-table{translate:${round(bigDesk.x - desk.r)}cqi ${round(bigDesk.y - desk.r)}cqi;scale:${big}}`,
      `${on}:has(#pt-wh-more:checked) .pt-wheel-pizza:not([data-k="${k + 1}"]){opacity:.12;pointer-events:none}`,
      `@container (max-width:820px){${on}:has(#pt-wh-more:checked) .pt-wheel-table{translate:${phone.x - phone.r}cqi ${round(bigPhone.y - phone.r)}cqi;scale:1.06;rotate:${turn(phone.target)}deg}}`,
      `@container (max-width:820px){${on}:not(:has(#pt-wh-more:checked)) .pt-wheel-table{translate:${phone.x - phone.r}cqi ${phone.y - phone.r}cqi;rotate:${turn(phone.target)}deg}}`,
    );
  }
  return out.join("\n");
}

export function PizzaWheel({ pizzas, rtl, buy, tabs }: { pizzas: Product[]; rtl: boolean; buy: (p: Product) => ReactNode; tabs: { href: string; label: string }[] }) {
  const n = pizzas.length;
  const step = 360 / n;
  const d = sizeOf(n);
  const colors = Object.fromEntries(pizzas.map((p, k) => [`--c${k + 1}`, p.accent || COLORS[k % COLORS.length]!]));
  return (
    <section className="pt-wheel" style={colors as CSSProperties} aria-label={L("پیتزاهای ما")}>
      <style dangerouslySetInnerHTML={{ __html: rules(n, rtl) }} />
      {[0, ...pizzas.map((_, k) => k + 1)].map((k) => (
        <input key={k} type="radio" name="pt-wh" id={`pt-wh-${k}`} className="pt-wh-radio" defaultChecked={k === 0} aria-label={k ? pizzas[k - 1]!.name : L("همه‌ی میز")} />
      ))}
      <input type="checkbox" id="pt-wh-more" className="pt-wh-radio" aria-label={L("جزییات")} />
      <div className="pt-wheel-stage">
        <span className="pt-wheel-glow" aria-hidden="true" />
        <div className="pt-wheel-table">
          <img className="pt-wheel-wood" src={sampleImage("pt-w-table", "webp")} alt="" />
          {pizzas.map((p, k) => {
            const a = ((-90 - step / 2 + k * step) * Math.PI) / 180;
            const img = safeUrl(p.images[0]);
            // A cut-out (png, webp) lies on the stone as it is; an ordinary photo is rounded to fit it.
            const cut = /\.(png|webp)(\?|$)/i.test(img ?? "");
            return (
              <label key={p.id} htmlFor={`pt-wh-${k + 1}`} data-k={k + 1} className={`pt-wheel-pizza${cut ? "" : " photo"}`} style={{ left: `${round(50 + 50 * RING * Math.cos(a) - 25 * d)}%`, top: `${round(50 + 50 * RING * Math.sin(a) - 25 * d)}%`, width: `${round(50 * d)}%` }}>
                <span className="pt-wheel-dish">
                  <span className="pt-wheel-turn" style={{ rotate: `${round(k * step + 30)}deg` }}>
                    <img src={sampleImage("pt-w-slate", "webp")} alt="" className="pt-wheel-slate" />
                    {img && <img src={img} alt={p.name} className="pt-wheel-food" />}
                  </span>
                </span>
                <b className="pt-wheel-name">{p.name}</b>
              </label>
            );
          })}
        </div>
        <p className="pt-wheel-ask">
          {L("کدوم پیتزا")}
          <br />
          {L("امشب؟")}
          <small>{L("یکی را انتخاب کنید")}</small>
        </p>
        {pizzas.map((p, k) => (
          <div key={p.id} className="pt-wheel-info" data-k={k + 1}>
            <small>{p.badge || Lf("{0} از {1}", digits(k + 1, rtl), digits(n, rtl))}</small>
            <h2>{p.name}</h2>
            <div className="pt-wheel-text">
              {p.description && <p>{p.description.split("\n")[0]}</p>}
              <div className="pt-wheel-more">
                {p.description?.split("\n").slice(1).map((line) => line.trim() && <p key={line}>{line}</p>)}
                <b>{L("در این پیتزا")}</b>
                <ul>
                  {ingredients(p.description).map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="pt-wheel-buy">
              {buy(p)}
              <em>{L("برای افزودن به سبد، اندازه را بزنید")}</em>
            </div>
            <div className="pt-wheel-arrows">
              <label htmlFor="pt-wh-more" className="all details">
                <span className="open">{L("جزییات")}</span>
                <span className="close">{L("بازگشت")}</span>
              </label>
              <label htmlFor={`pt-wh-${((k - 1 + n) % n) + 1}`} title={L("قبلی")}>
                {rtl ? "›" : "‹"}
              </label>
              <label htmlFor={`pt-wh-${((k + 1) % n) + 1}`} title={L("بعدی")}>
                {rtl ? "‹" : "›"}
              </label>
              <label htmlFor="pt-wh-0" className="all">
                {L("همه‌ی میز")}
              </label>
            </div>
          </div>
        ))}
      </div>
      {tabs.length > 1 && (
        <nav className="pt-wheel-tabs" aria-label={L("بخش‌های منو")}>
          {tabs.map((t) => (
            <a key={t.href} href={t.href}>
              {t.label}
            </a>
          ))}
        </nav>
      )}
    </section>
  );
}

/** The description's first line, cut at its commas: what is on the pizza. */
const ingredients = (text = "") =>
  (text.split("\n")[0] ?? "")
    .replace(/[.。]\s*$/, "")
    .split(/\s*[،,]\s*|\s+(?:و|and)\s+/)
    .map((x) => x.trim())
    .filter(Boolean)
    .slice(0, 8);

const digits = (v: number, rtl: boolean) => v.toLocaleString(rtl ? "fa-IR" : "en-US");

export const wheelCss = /* css */ `
.pt-wheel { position: relative; overflow: hidden; background-color: #7d1a10; transition: background-color .7s; color: #fff; }
.pt-wh-radio { position: absolute; opacity: 0; pointer-events: none; width: 1px; height: 1px; }
.pt-wheel-stage { position: relative; height: 50cqi; overflow: hidden; background: radial-gradient(120% 110% at 30% 45%, transparent 30%, rgb(0 0 0 / .55)); }
.pt-wheel-glow { position: absolute; inset: 0; pointer-events: none; opacity: 0; background: radial-gradient(45% 70% at 42% 55%, rgb(255 214 150 / .55), transparent 70%); }
.pt-wheel-table { position: absolute; left: 0; top: 0; width: 140.6cqi; height: 140.6cqi; translate: -20.3cqi -46.3cqi; scale: .341; transition: translate 1.2s cubic-bezier(.65, 0, .25, 1), scale 1.2s cubic-bezier(.65, 0, .25, 1), rotate 1.2s cubic-bezier(.65, 0, .25, 1); }
.pt-wheel-wood { display: block; width: 100%; height: 100%; border-radius: 50%; box-shadow: 0 2cqi 6cqi rgb(0 0 0 / .55); animation: pt-wheel-fade .8s ease-out; }
.pt-wheel-pizza { position: absolute; display: block; aspect-ratio: 1; cursor: pointer; }
.pt-wheel-dish, .pt-wheel-turn { display: block; position: absolute; inset: 0; border-radius: 50%; }
.pt-wheel-dish { transition: scale .35s cubic-bezier(.2, .9, .3, 1.4); box-shadow: 0 .8cqi 1.6cqi rgb(0 0 0 / .5); }
.pt-wheel-pizza:hover .pt-wheel-dish { scale: 1.07; }
.pt-wheel-turn img { position: absolute; display: block; object-fit: cover; }
.pt-wheel-slate { inset: 0; width: 100%; height: 100%; }
.pt-wheel-food { inset: 5%; width: 90%; height: 90%; filter: drop-shadow(0 .5cqi .6cqi rgb(0 0 0 / .55)); }
.pt-wheel-pizza.photo .pt-wheel-food { border-radius: 50%; }
.pt-wheel-name { position: absolute; left: 50%; bottom: -4%; translate: -50% 0; padding: 2px 14px; border-radius: 99px; background: #111; font-size: 1cqi; white-space: nowrap; opacity: 0; transition: opacity .25s; pointer-events: none; }
.pt-wheel:has(#pt-wh-0:checked) .pt-wheel-pizza:hover .pt-wheel-name { opacity: 1; }
@keyframes pt-wheel-pop { 0%, 40% { scale: .9; rotate: -40deg; } 80% { scale: 1.06; rotate: 3deg; } 100% { scale: 1; rotate: 0deg; } }
@keyframes pt-wheel-in { from { opacity: 0; translate: 0 26px; } }
@keyframes pt-wheel-fade { from { opacity: 0; scale: .9; } }
@keyframes pt-wheel-glow-0 { 30% { opacity: 1; } }
@keyframes pt-wheel-glow-1 { 30% { opacity: 1; } }
.pt-wheel-ask { position: absolute; left: 0; right: 0; top: 20.3cqi; margin: 0; text-align: center; font-family: var(--pt-head); font-size: 3.2cqi; line-height: 1.35; color: #ffe2bd; text-shadow: 0 2px 8px rgb(0 0 0 / .6); pointer-events: none; transition: opacity .4s; }
.pt-wheel-ask small { display: block; margin-top: .6cqi; font-family: var(--font-body, inherit); font-size: 1.05cqi; opacity: .85; }
.pt-wheel:not(:has(#pt-wh-0:checked)) .pt-wheel-ask { opacity: 0; }
.pt-wheel-info { position: absolute; inset-inline-start: 5cqi; top: 8cqi; width: 29cqi; opacity: 0; visibility: hidden; }
.pt-wheel-info > :nth-child(2) { animation-delay: .45s !important; }
.pt-wheel-info > :nth-child(3) { animation-delay: .53s !important; }
.pt-wheel-info > :nth-child(4) { animation-delay: .61s !important; }
.pt-wheel-info > :nth-child(5) { animation-delay: .69s !important; }
.pt-wheel-info > :nth-child(1) { animation-delay: .37s !important; }
.pt-wheel-info > small { color: #ffd59a; font-size: 14px; font-weight: 700; }
.pt-wheel-info h2 { margin: 4px 0; font-family: var(--pt-head); font-size: clamp(30px, 4.6cqi, 70px); font-weight: 700; line-height: 1.25; }
.pt-wheel-info > p { font-size: clamp(14px, 1.35cqi, 20px); line-height: 2; opacity: .88; margin: 0 0 1.4cqi; }
.pt-wheel-buy { margin-top: 16px; }
.pt-wheel-buy em { display: block; margin-top: 4px; font-style: normal; font-size: 12px; opacity: .7; }
.pt-wheel-info .pt-sizes { display: flex; flex-wrap: wrap; gap: 8px 10px; margin: 0; justify-content: start; }
.pt-wheel-info .pt-size { display: grid; justify-items: center; text-align: center; gap: 2px; }
.pt-wheel-info .pt-size > * { margin: 0; }
.pt-wheel-info .pt-size b { font-size: clamp(16px, 1.5cqi, 22px); }
.pt-wheel-info .pt-size-btn { min-width: 116px; padding: 11px 22px; border: 0; border-radius: 99px; background: var(--pt-gold); color: #1c1006; font-weight: 800; cursor: pointer; transition: scale .2s, filter .2s; }
.pt-wheel-info .pt-size-btn::before { content: "+ "; }
.pt-wheel-info .pt-size-btn:hover { filter: brightness(1.1); scale: 1.05; }
.pt-wheel-info .pt-size-btn:active { scale: .95; }
.pt-wheel-arrows { display: flex; align-items: center; gap: 6px; margin-top: 12px; }
.pt-wheel-more { display: none; }
.pt-wheel-more b { display: block; margin: 8px 0 6px; color: #ffd59a; font-size: 13px; }
.pt-wheel-more ul { display: flex; flex-wrap: wrap; gap: 6px; margin: 0 0 14px; padding: 0; list-style: none; }
.pt-wheel-more li { padding: 4px 14px; border: 1px solid rgb(255 255 255 / .35); border-radius: 99px; font-size: 14px; animation: pt-wheel-in .5s ease-out backwards; }
.pt-wheel-more li:nth-child(2n) { animation-delay: .08s; }
.pt-wheel-more li:nth-child(3n) { animation-delay: .16s; }
.pt-wheel:has(#pt-wh-more:checked) .pt-wheel-more { display: block; }
.pt-wheel:has(#pt-wh-more:checked) .pt-wheel-arrows label:not(.details) { display: none; }
.details .close, .pt-wheel:has(#pt-wh-more:checked) .details .open { display: none; }
.pt-wheel:has(#pt-wh-more:checked) .details .close { display: inline; }
.pt-wheel-arrows label { display: grid; place-items: center; min-width: 42px; height: 42px; border-radius: 99px; border: 2px solid rgb(255 255 255 / .55); background: rgb(0 0 0 / .25); font-size: 26px; cursor: pointer; }
.pt-wheel-arrows label.all { padding: 0 18px; font-size: 14px; font-weight: 700; }
.pt-wheel-arrows label:hover { background: rgb(255 255 255 / .18); }
.pt-wh-radio:focus-visible ~ .pt-wheel-stage { outline: 3px solid var(--pt-gold); outline-offset: -3px; }
.pt-wheel-tabs { display: flex; justify-content: center; gap: 12px; flex-wrap: wrap; padding: 20px 16px; background: var(--pt-bg); }
.pt-wheel-tabs a { padding: 8px 28px; border: 1px solid var(--pt-line); border-radius: 99px; font-weight: 700; }
.pt-wheel-tabs a:hover { background: var(--pt-gold); border-color: var(--pt-gold); color: #1c1006; }
@container (max-width: 820px) {
  .pt-wheel-stage { height: 208cqi; background: radial-gradient(130% 70% at 50% 30%, transparent 30%, rgb(0 0 0 / .5)); }
  .pt-wheel-table { width: 266cqi; height: 266cqi; translate: -83cqi -45cqi; scale: .351; }
  .pt-wheel:has(#pt-wh-more:checked) .pt-wheel-stage { height: 232cqi; }
  .pt-wheel-more ul { justify-content: center; }
  .pt-wheel-name { display: none; }
  .pt-wheel-glow { background: radial-gradient(70% 30% at 50% 28%, rgb(255 214 150 / .5), transparent 70%); }
  .pt-wheel-ask { top: 82cqi; font-size: 8cqi; }
  .pt-wheel-ask small { font-size: 3.4cqi; }
  .pt-wheel-info { inset-inline: 5cqi; top: 108cqi; width: auto; text-align: center; }
  .pt-wheel-info h2 { font-size: 9.5cqi; }
  .pt-wheel-info .pt-sizes, .pt-wheel-arrows { justify-content: center; }
  .pt-wheel-arrows { margin-top: 5cqi; }
}
@media (prefers-reduced-motion: reduce) { .pt-wheel, .pt-wheel * { transition: none !important; animation: none !important; } }
`;
