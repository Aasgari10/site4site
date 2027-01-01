/** @jsxRuntime automatic @jsxImportSource react */
// The pizza wheel at the top of the home page: up to ten pizzas on a round table. It opens close on
// the first one; choosing another turns the table until that pizza faces the visitor, and the page
// takes the pizza's colour. Clicking a pizza shows its details: it grows and, when it has a short
// film (a slice being lifted), the film plays over it. All of it is radio buttons and CSS; the one
// small script (PIZZA_WHEEL_SCRIPT) only starts the film.
import { Fragment } from "react";
import type { CSSProperties, ReactNode } from "react";
import type { Product } from "@rb/schema";
import { L, Lf } from "../i18n";
import { safeUrl } from "../format";
import { sampleImage } from "../sample";

export const WHEEL_MAX = 10;
/** The colour of a pizza without its own, by its place on the table. */
const COLORS = ["#8f1f14", "#4a3b2a", "#a3200f", "#5c1a14", "#1f5a35", "#35611f", "#7a1208", "#6b3a1e"];
/** A film's picture around the pizza's stone, in radii of the stone: wider on the side the slice leaves by. */
const FILM = { left: 1.16, right: 1.5, up: 1.16 };
/** A film and its pizza are turned this far, so the lifted slice leaves upwards, clear of the text. */
const TILT = -65;

const round = (n: number) => Math.round(n * 100) / 100;

const RING = 0.73;
/** The pizzas' size (part of the table's radius): smaller when there are many, so they never touch. */
const sizeOf = (n: number) => Math.min(0.52, 1.9 * Math.sin(Math.PI / n) * RING);

/** Where the table stands (all lengths in cqi): close, and closer still for the details. */
function places(n: number, rtl: boolean) {
  // desktop: the table stands at the end side (left in RTL), the text at the start side
  const desk = { r: 75, x: rtl ? 16.4 : 83.6, y: 73.9, target: rtl ? -60 : -120 };
  const phone = { r: 142, x: 50, y: -57.7, target: 90 };
  const big = 1.18;
  const bigPhone = 1.06;
  const spot = (target: number) => [Math.cos((target * Math.PI) / 180) * RING, Math.sin((target * Math.PI) / 180) * RING] as const;
  const [dx, dy] = spot(desk.target);
  const at = { x: rtl ? 34 : 62, y: 26 }; // the pizza's centre in the details
  const atPhone = { x: 50, y: 52 };
  const d = sizeOf(n);
  return {
    desk,
    phone,
    big,
    bigPhone,
    bigDesk: { x: at.x - big * desk.r * dx, y: at.y - big * desk.r * dy },
    bigPhoneAt: { x: 50, y: atPhone.y - bigPhone * phone.r * RING },
    film: { ...at, r: (d * desk.r * big) / 2 },
    filmPhone: { ...atPhone, r: (d * phone.r * bigPhone) / 2 },
  };
}

/** One rule set per pizza: where the table goes and how far it turns. */
function rules(n: number, rtl: boolean, filmed: boolean[]) {
  const step = 360 / n;
  const out: string[] = [];
  const { desk, phone, big, bigPhone, bigDesk, bigPhoneAt, film, filmPhone } = places(n, rtl);
  const box = (f: { x: number; y: number; r: number }) => `left:${round(f.x - FILM.left * f.r)}cqi;top:${round(f.y - FILM.up * f.r)}cqi;width:${round((FILM.left + FILM.right) * f.r)}cqi;height:${round(2 * FILM.up * f.r)}cqi`;
  out.push(`.pt-wheel-film{rotate:${TILT}deg;transform-origin:${round((100 * FILM.left) / (FILM.left + FILM.right))}% 50%;${box(film)}}`, `@container (max-width:820px){.pt-wheel-film{${box(filmPhone)}}}`);
  for (let k = 0; k < n; k++) {
    const own = -90 - step / 2 + k * step;
    const on = `.pt-wheel:is(:has(#pt-wh-${k + 1}:checked),:has(#pt-wh-d${k + 1}:checked))`;
    const det = `.pt-wheel:has(#pt-wh-d${k + 1}:checked)`;
    const turn = (target: number) => round(((((target - own) % 360) + 540) % 360) - 180);
    const pizza = `.pt-wheel-pizza[data-k="${k + 1}"]`;
    const tilt = filmed[k] ? TILT : 0;
    out.push(
      `${on}{background-color:var(--c${k + 1})}`,
      // the chosen pizza stands upright, as in its film
      `${pizza} .pt-wheel-turn{rotate:${tilt - turn(desk.target)}deg}`,
      `${on} .pt-wheel-table{translate:${round(desk.x - desk.r)}cqi ${round(desk.y - desk.r)}cqi;scale:1;rotate:calc(${turn(desk.target)}deg + var(--lap,0)*360deg)}`,
      `${det} .pt-wheel-table{translate:${round(bigDesk.x - desk.r)}cqi ${round(bigDesk.y - desk.r)}cqi;scale:${big};transition-timing-function:cubic-bezier(.45,0,.2,1.45)}`,
      `${det} .pt-wheel-pizza:not([data-k="${k + 1}"]){opacity:.1;pointer-events:none}`,
      `${on} .pt-wheel-info[data-k="${k + 1}"]{opacity:1;visibility:visible}`,
      `${on} .pt-wheel-info[data-k="${k + 1}"]>*{animation:pt-wheel-in .6s cubic-bezier(.2,.9,.3,1.2) backwards}`,
      `${on} ${pizza} .pt-wheel-dish{animation:pt-wheel-pop 1.3s cubic-bezier(.3,.7,.3,1)}`,
      `${on} .pt-wheel-glow{animation:pt-wheel-glow-${k % 2} 1.1s ease-out}`,
      `@container (max-width:820px){${pizza} .pt-wheel-turn{rotate:${tilt - turn(phone.target)}deg}}`,
      `@container (max-width:820px){${on} .pt-wheel-table{translate:${phone.x - phone.r}cqi ${round(phone.y - phone.r)}cqi;rotate:calc(${turn(phone.target)}deg + var(--lap,0)*360deg)}}`,
      `@container (max-width:820px){${det} .pt-wheel-table{translate:${bigPhoneAt.x - phone.r}cqi ${round(bigPhoneAt.y - phone.r)}cqi;scale:${bigPhone}}}`,
    );
  }
  return out.join("\n");
}

export function PizzaWheel({ pizzas, rtl, buy, start = 0 }: { pizzas: Product[]; rtl: boolean; buy: (p: Product) => ReactNode; /** The pizza that stands in front at first. */ start?: number }) {
  const n = pizzas.length;
  const step = 360 / n;
  const d = sizeOf(n);
  const colors = Object.fromEntries(pizzas.map((p, k) => [`--c${k + 1}`, p.accent || COLORS[k % COLORS.length]!]));
  // A film belongs to the sample's photo: once the owner changes the photo it no longer matches.
  const films = pizzas.map((p) => (/\/samples\/pt-w-/.test(p.images[0] ?? "") ? safeUrl(p.video) : undefined));
  return (
    <section className="pt-wheel" style={colors as CSSProperties} aria-label={L("پیتزاهای ما")}>
      <style dangerouslySetInnerHTML={{ __html: rules(n, rtl, films.map(Boolean)) }} />
      <input type="radio" name="pt-wh" id="pt-wh-0" className="pt-wh-radio" aria-label={L("همه‌ی میز")} />
      {pizzas.map((p, k) => (
        <span key={p.id} className="pt-wh-pair">
          <input type="radio" name="pt-wh" id={`pt-wh-${k + 1}`} className="pt-wh-radio" defaultChecked={k === Math.max(0, start)} aria-label={p.name} />
          <input type="radio" name="pt-wh" id={`pt-wh-d${k + 1}`} className="pt-wh-radio pt-wh-d" aria-label={Lf("جزییات {0}", p.name)} />
        </span>
      ))}
      <div className="pt-wheel-stage">
        <span className="pt-wheel-glow" aria-hidden="true" />
        <div className="pt-wheel-table">
          <img className="pt-wheel-wood" src={sampleImage("pt-w-table", "webp")} alt="" />
          {pizzas.map((p, k) => {
            const a = ((-90 - step / 2 + k * step) * Math.PI) / 180;
            const img = safeUrl(p.images[0]);
            // A cut-out (png, webp) lies on the stone as it is; an ordinary photo is rounded to fit it.
            const cut = /\.(png|webp)(\?|$)/i.test(img ?? "");
            const still = films[k]?.replace(/\.mp4(?=\?|$)/, ".webp");
            const at = { left: `${round(50 + 50 * RING * Math.cos(a) - 25 * d)}%`, top: `${round(50 + 50 * RING * Math.sin(a) - 25 * d)}%`, width: `${round(50 * d)}%` };
            return (
              <Fragment key={p.id}>
              {/* While the whole table shows, a click only brings the pizza near; the next one opens its details. */}
              <label htmlFor={`pt-wh-${k + 1}`} className="pt-wheel-near" style={at} aria-label={p.name} />
              <label htmlFor={`pt-wh-d${k + 1}`} data-k={k + 1} className={`pt-wheel-pizza${cut ? "" : " photo"}`} style={at}>
                <span className="pt-wheel-dish">
                  <span className="pt-wheel-turn">
                    {still ? (
                      <img src={still} alt={p.name} className="pt-wheel-slate" />
                    ) : (
                      <>
                        <img src={sampleImage("pt-w-slate", "webp")} alt="" className="pt-wheel-slate" />
                        {img && <img src={img} alt={p.name} className="pt-wheel-food" />}
                      </>
                    )}
                  </span>
                </span>
                <b className="pt-wheel-name">{p.name}</b>
              </label>
              </Fragment>
            );
          })}
        </div>
        {films.map(
          (src, k) =>
            src && (
              <div key={pizzas[k]!.id} className="pt-wheel-film" data-k={k + 1} aria-hidden="true">
                <video src={src} muted playsInline preload="none" />
              </div>
            ),
        )}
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
              {p.description?.split("\n").map((line) => line.trim() && <p key={line}>{line}</p>)}
              <b>{L("در این پیتزا")}</b>
              <ul>
                {ingredients(p.description).map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
            <div className="pt-wheel-buy">
              {buy(p)}
              <em>{L("برای افزودن به سبد، اندازه را بزنید")}</em>
            </div>
            <div className="pt-wheel-arrows">
              <label htmlFor={`pt-wh-d${k + 1}`} className="all to-details">
                {L("جزییات")}
              </label>
              <label htmlFor={`pt-wh-${k + 1}`} className="all to-view">
                {L("بازگشت")}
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
.pt-wheel { position: relative; padding-top: 97px; overflow: clip; background-color: #7d1a10; transition: background-color .7s; color: #fff; }
/* The pattern and the shade are a layer of their own over the plain colour: when the colour changes
   only the colour is drawn again (blending them made phones redraw the whole hero in every frame). */
.pt-wheel::before { content: ""; position: absolute; inset: 0; pointer-events: none; background: radial-gradient(120% 110% at 30% 45%, transparent 30%, rgb(0 0 0 / .55)), url("${sampleImage("pt-w-lines", "webp")}") 0 0 / 1200px auto; will-change: transform; }
/* the radios stay in sight as the page scrolls: focusing one must not move the page */
.pt-wh-pair { display: contents; }
.pt-wh-radio { display: block; position: sticky; top: 50vh; width: 1px; height: 1px; margin: 0 0 -1px; opacity: 0; pointer-events: none; }
.pt-wheel-stage { position: relative; height: 52cqi; }
.pt-wheel-glow { position: absolute; inset: 0; pointer-events: none; opacity: 0; background: radial-gradient(45% 70% at 42% 55%, rgb(255 214 150 / .55), transparent 70%); }
.pt-wheel-table { position: absolute; left: 0; top: 0; width: 150cqi; height: 150cqi; translate: -25cqi -49cqi; scale: .341; rotate: calc(var(--lap, 0) * 360deg); transform: rotate(var(--drag, 0deg)); transition: translate 1.2s cubic-bezier(.65, 0, .25, 1), scale 1.2s cubic-bezier(.65, 0, .25, 1), rotate 1.2s cubic-bezier(.65, 0, .25, 1), transform .6s cubic-bezier(.2, .8, .2, 1); }
/* a finger moves the table sideways (see PIZZA_WHEEL_SCRIPT); up and down still scrolls the page */
.pt-wheel-stage { touch-action: pan-y; }
.pt-wheel.dragging .pt-wheel-table { transition: none; }
.pt-wheel.swiped .pt-wheel-table { transition-duration: .7s; transition-timing-function: cubic-bezier(.2, .8, .2, 1); }
.pt-wheel-wood { display: block; width: 100%; height: 100%; border-radius: 50%; box-shadow: 0 2cqi 6cqi rgb(0 0 0 / .55); animation: pt-wheel-fade .8s ease-out; }
.pt-wheel-pizza { position: absolute; display: block; aspect-ratio: 1; cursor: pointer; transition: opacity .5s; }
.pt-wheel-dish, .pt-wheel-turn { display: block; position: absolute; inset: 0; border-radius: 50%; }
.pt-wheel-dish { transition: scale .35s cubic-bezier(.2, .9, .3, 1.4); box-shadow: 0 .8cqi 1.6cqi rgb(0 0 0 / .5); }
.pt-wheel-near { position: absolute; z-index: 2; display: none; aspect-ratio: 1; border-radius: 50%; cursor: pointer; }
.pt-wheel:has(#pt-wh-0:checked) .pt-wheel-near { display: block; }
.pt-wheel-pizza:hover .pt-wheel-dish, .pt-wheel-near:hover + .pt-wheel-pizza .pt-wheel-dish { scale: 1.05; }
.pt-wheel-turn img { position: absolute; display: block; object-fit: cover; }
.pt-wheel-slate { inset: 0; width: 100%; height: 100%; }
.pt-wheel-food { inset: 8.5%; width: 83%; height: 83%; filter: drop-shadow(0 .5cqi .6cqi rgb(0 0 0 / .55)); }
.pt-wheel-pizza.photo .pt-wheel-food { border-radius: 50%; }
.pt-wheel-film { position: absolute; pointer-events: none; opacity: 0; transition: opacity .35s; }
.pt-wheel-film.go { opacity: 1; }
.pt-wheel-film video { display: block; width: 100%; height: 100%; object-fit: cover; -webkit-mask-image: radial-gradient(37.6% 43.1% at 43.6% 50%, #000 99%, transparent 108%), radial-gradient(26% 25% at 73% 69%, #000 45%, transparent 100%); mask-image: radial-gradient(37.6% 43.1% at 43.6% 50%, #000 99%, transparent 108%), radial-gradient(26% 25% at 73% 69%, #000 45%, transparent 100%); }
.pt-wheel-name { position: absolute; left: 50%; bottom: -4%; translate: -50% 0; padding: 2px 14px; border-radius: 99px; background: #111; font-size: 1cqi; white-space: nowrap; opacity: 0; transition: opacity .25s; pointer-events: none; }
.pt-wheel:has(#pt-wh-0:checked) .pt-wheel-pizza:hover .pt-wheel-name { opacity: 1; }
@keyframes pt-wheel-pop { 0%, 40% { scale: .9; rotate: -40deg; } 80% { scale: 1.06; rotate: 3deg; } 100% { scale: 1; rotate: 0deg; } }
@keyframes pt-wheel-in { from { opacity: 0; translate: 0 26px; } }
@keyframes pt-wheel-fade { from { opacity: 0; scale: .9; } }
@keyframes pt-wheel-glow-0 { 30% { opacity: 1; } }
@keyframes pt-wheel-glow-1 { 30% { opacity: 1; } }
.pt-wheel-ask { position: absolute; left: 0; right: 0; top: 22cqi; margin: 0; text-align: center; font-family: var(--pt-head); font-size: 3.2cqi; line-height: 1.35; color: #ffe2bd; text-shadow: 0 2px 8px rgb(0 0 0 / .6); pointer-events: none; transition: opacity .4s; }
.pt-wheel-ask small { display: block; margin-top: .6cqi; font-family: var(--font-body, inherit); font-size: 1.05cqi; opacity: .85; }
.pt-wheel:not(:has(#pt-wh-0:checked)) .pt-wheel-ask { opacity: 0; }
.pt-wheel-info { position: absolute; inset-inline-start: 5cqi; top: 5cqi; width: 29cqi; opacity: 0; visibility: hidden; }
.pt-wheel-info > :nth-child(1) { animation-delay: .37s !important; }
.pt-wheel-info > :nth-child(2) { animation-delay: .45s !important; }
.pt-wheel-info > :nth-child(3) { animation-delay: .53s !important; }
.pt-wheel-info > :nth-child(4) { animation-delay: .61s !important; }
.pt-wheel-info > :nth-child(5) { animation-delay: .69s !important; }
.pt-wheel-info > small { color: #ffd59a; font-size: 14px; font-weight: 700; }
.pt-wheel-info h2 { margin: 2px 0; font-family: var(--pt-head); font-size: clamp(28px, 4.2cqi, 64px); font-weight: 700; line-height: 1.25; }
.pt-wheel-text p { font-size: clamp(14px, 1.25cqi, 18px); line-height: 1.9; opacity: .9; margin: 0 0 1cqi; }
.pt-wheel-text b { display: block; margin-bottom: 6px; color: #ffd59a; font-size: 13px; }
.pt-wheel-text ul { display: flex; flex-wrap: wrap; gap: 6px; margin: 0; padding: 0; list-style: none; }
.pt-wheel-text li { padding: 3px 13px; border: 1px solid rgb(255 255 255 / .35); border-radius: 99px; font-size: 13px; }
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
.pt-wheel-arrows { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; margin-top: 12px; }
.pt-wheel-arrows label { display: grid; place-items: center; min-width: 42px; height: 42px; border-radius: 99px; border: 2px solid rgb(255 255 255 / .55); background: rgb(0 0 0 / .25); font-size: 26px; cursor: pointer; }
.pt-wheel-arrows label.all { padding: 0 18px; font-size: 14px; font-weight: 700; }
.pt-wheel-arrows label:hover { background: rgb(255 255 255 / .18); }
.pt-wheel-arrows label.to-view { display: none; }
.pt-wheel:has(.pt-wh-d:checked) .pt-wheel-arrows label { display: none; }
.pt-wheel:has(.pt-wh-d:checked) .pt-wheel-arrows label.to-view { display: grid; }
/* in the details the header leaves upwards: the spatula comes in from the top */
.pt .pt-header { transition: translate .5s ease, opacity .5s, visibility .5s; }
.pt:has(.pt-wh-d:checked) .pt-header { translate: 0 -100%; opacity: 0; visibility: hidden; }
.pt-wheel:has(.pt-wh-radio:focus-visible) .pt-wheel-stage { outline: 3px solid var(--pt-gold); outline-offset: -3px; }
@container (max-width: 820px) {
  .pt-wheel { padding-top: 71px; }
  .pt-wheel::before { background: radial-gradient(130% 70% at 50% 30%, transparent 30%, rgb(0 0 0 / .5)), url("${sampleImage("pt-w-lines", "webp")}") 0 0 / 800px auto; }
  /* kept as one picture on the graphics chip while it turns, without the costly soft shadows */
  .pt-wheel-table { will-change: translate, scale, rotate; }
  .pt-wheel-dish { box-shadow: none; }
  .pt-wheel-food { filter: none; }
  .pt-wheel-stage { height: 172cqi; }
  .pt-wheel-table { width: 284cqi; height: 284cqi; translate: -92cqi -54cqi; scale: .351; }
  .pt-wheel-name { display: none; }
  .pt-wheel-glow { display: none; }
  .pt-wheel-ask { top: 82cqi; font-size: 8cqi; }
  .pt-wheel-ask small { font-size: 3.4cqi; }
  .pt-wheel-info { inset-inline: 4cqi; top: 93cqi; width: auto; text-align: center; }
  .pt-wheel-info > small { font-size: 12px; }
  .pt-wheel-info h2 { margin: 0 0 8px; font-size: 8.5cqi; }
  /* the chips say what is on it: the sentence would only push the buttons down */
  .pt-wheel-text p, .pt-wheel-text b, .pt-wheel-buy em { display: none; }
  .pt-wheel-text li { padding: 1px 10px; font-size: 12px; }
  .pt-wheel-buy { margin-top: 14px; }
  .pt-wheel-info .pt-sizes, .pt-wheel-arrows, .pt-wheel-text ul { justify-content: center; }
}
/* a short phone: the sizes and the buttons matter more than the chips */
@media (max-height: 760px) {
  @container (max-width: 820px) {
    .pt-wheel-text, .pt-wheel-info > small { display: none; }
    .pt-wheel-stage { height: 158cqi; }
    .pt-wheel-info { top: 91cqi; }
    .pt-wheel-info h2 { margin: 0; font-size: 7.5cqi; }
    .pt-wheel-buy { margin-top: 6px; }
    .pt-wheel-info .pt-size-btn { padding-block: 8px; }
    .pt-wheel-arrows { margin-top: 6px; }
  }
}
@media (prefers-reduced-motion: reduce) { .pt-wheel, .pt-wheel * { transition: none !important; animation: none !important; } }
`;
