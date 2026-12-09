// Home: the building at night. Each window is a unit of the site; choosing one lights its bulb, then
// the unit opens. Phones see the building alone (the door is the way in); wide screens see it beside
// a smoked-glass intercom and the slogans the programmer on the roof is typing.

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { Link, useNavigate } from "react-router-dom";
import { SITE_TEMPLATES } from "@rb/templates";
import deskArt from "./art/building-desk-floors.svg?raw";
import groundArt from "./art/ground.svg?raw";
import roofArt from "./art/roof-desk.svg?raw";
import phoneArt from "./art/building-phone.svg?raw";
import { Icon, UNITS, unitByKey, unitName, type UnitKey } from "./units";
import { LangButton, useLang, usePageLang, type T } from "./lang";
import "./site4site.css";
import "./home.css";

/** The wide street scene needs a wide window; squarer ones (tablets in landscape) get the tall building. */
const WIDE = "(min-width: 1000px) and (min-aspect-ratio: 7/5)";
/** How long the light shows before the unit opens. */
const OPEN_DELAY = 650;
/** Design width of the wide-screen scene (the height is 900). */
const STAGE = 1840;
/**
 * Left edges on the stage: the building (its three floors, 840 tall, 677 wide), then the wall right against
 * its side: the slogan board, the programmer and the neon stand on it; low on it, from the building, one tall
 * engine-room window, the entrance door and the intercom, their tops level.
 * Matches home.css.
 */
const LAYOUT = { bld: 0, gate: 640 };

/** A phone or small tablet held sideways: the building beside a large intercom. */
const SIDEWAYS = "(orientation: landscape)";

function useMedia(query: string) {
  const [on, setOn] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const q = window.matchMedia(query);
    const change = () => setOn(q.matches);
    q.addEventListener("change", change);
    return () => q.removeEventListener("change", change);
  }, [query]);
  return on;
}

/** The phone drawing's shape: 390 × 788 (its viewBox). */
const ART_W = 390;
const ART_H = 788;

/**
 * The size of the drawing that fills a box's height, measured in pixels (the visible height of a phone
 * browser changes as its address bar hides, and not every phone browser knows dvh). `crop` is how much
 * of each side may be cut off when the box is narrower than the drawing.
 */
function useArtFit(box: React.RefObject<HTMLDivElement | null>, crop: number) {
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    // The height is what the browser shows right now: Chrome on phones lays fixed boxes out as if its address
    // bar were hidden, so the box is pinned to the visible height (the visual viewport) instead.
    const fit = () => {
      const seen = Math.round(window.visualViewport?.height ?? window.innerHeight);
      el.style.height = `${seen}px`;
      const W = el.clientWidth;
      const w = Math.min((seen * ART_W) / ART_H, W + 2 * crop);
      setSize({ w, h: (w * ART_H) / ART_W });
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    window.visualViewport?.addEventListener("resize", fit);
    window.addEventListener("resize", fit);
    return () => {
      ro.disconnect();
      window.visualViewport?.removeEventListener("resize", fit);
      window.removeEventListener("resize", fit);
    };
  }, [box, crop]);
  return size;
}

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Lights a unit on the drawing (its window, its label and, on wide screens, the stairwell of its
 * floor) and opens its page after a moment. Returns `light` for clicks and `hover` for the intercom.
 */
function useUnits(root: React.RefObject<HTMLDivElement | null>) {
  const navigate = useNavigate();
  const busy = useRef(false);

  const mark = useCallback(
    (key: UnitKey | null, cls: "on" | "hover") => {
      const el = root.current;
      if (!el) return;
      el.querySelectorAll(`.${cls}`).forEach((n) => n.classList.remove(cls));
      if (!key) return;
      el.querySelectorAll(`[data-unit="${key}"]`).forEach((n) => n.classList.add(cls));
      el.querySelectorAll(`.st[data-floor="${unitByKey(key).floor}"]`).forEach((n) => n.classList.add(cls));
    },
    [root],
  );

  const light = useCallback(
    (key: UnitKey) => {
      if (busy.current) return;
      busy.current = true;
      mark(key, "on");
      window.setTimeout(() => navigate(unitByKey(key).path), reduced() ? 0 : OPEN_DELAY);
    },
    [mark, navigate],
  );

  // Clicks on the drawing: any element inside a unit's group opens that unit.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const onClick = (e: MouseEvent) => {
      const unit = (e.target as Element).closest("[data-unit]")?.getAttribute("data-unit") as UnitKey | null;
      if (unit) light(unit);
    };
    el.addEventListener("click", onClick);
    return () => el.removeEventListener("click", onClick);
  }, [root, light]);

  return { light, hover: (key: UnitKey | null) => mark(key, "hover") };
}

/** Links to every unit for keyboards and screen readers; they show when focused. */
function SkipLinks() {
  const { t } = useLang();
  return (
    <nav className="s4-skip" aria-label={t("Units of the building", "واحدهای ساختمان")}>
      {UNITS.map((u) => (
        <Link key={u.key} to={u.path}>
          {unitName(u, t)}
        </Link>
      ))}
      <Link to="/login">{t("Sign in", "ورود / ثبت‌نام")}</Link>
    </nav>
  );
}

export function Home() {
  const wide = useMedia(WIDE);
  const sideways = useMedia(SIDEWAYS);
  // the strip a phone browser uncovers when its address bar slides away shows the street, not white
  useEffect(() => {
    const before = document.body.style.background;
    document.body.style.background = "#3b2d4f";
    return () => {
      document.body.style.background = before;
    };
  }, []);
  const { t } = useLang();
  usePageLang();
  useEffect(() => {
    document.title = `site4site | ${t("Ready-made websites with a management panel", "سایت آماده با پنل مدیریت")}`;
  }, [t]);
  return (
    <>
      {wide ? <DeskHome /> : sideways ? <SidewaysHome /> : <PhoneHome />}
      {/* sideways, the top left is the intercom's: the button moves above the sign */}
      <LangButton className={`s4-lang s4-lang-float${!wide && sideways ? " right" : ""}`} />
    </>
  );
}

/** The window labels drawn in the phone picture, in English. */
const ART_EN: [string, string][] = [
  ["پشتیبانی", "Support"],
  ["تماس با ما", "Contact"],
  ["درباره‌ی ما", "About"],
  ["تعرفه‌ها", "Pricing"],
  ["بلاگ", "Blog"],
  ["قالب‌ها", "Templates"],
  ["ورود", "Sign in"],
];
const artIn = (svg: string, fa: boolean) => (fa ? svg : ART_EN.reduce((out, [p, e]) => out.split(`>${p}<`).join(`>${e}<`), svg));

function PhoneHome() {
  const root = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const size = useArtFit(box, 16);
  const { t, fa } = useLang();
  useUnits(root);
  return (
    <div ref={box} className="s4 s4-home-phone" dir="rtl">
      <h1 className="s4-sr">{t("site4site: ready-made websites with a management panel for your business", "site4site؛ سایت آماده با پنل مدیریت برای کسب‌وکار شما")}</h1>
      <SkipLinks />
      <div className="s4-art-wrap" style={size ? { width: size.w, height: size.h } : { visibility: "hidden" }}>
        <div ref={root} className="s4-art" dangerouslySetInnerHTML={{ __html: artIn(phoneArt, fa) }} />
        {/* the entrance door of the drawing (its plate says ورود) */}
        <Link to="/login" className="s4-door" aria-label={t("Sign in", "ورود / ثبت‌نام")} />
      </div>
    </div>
  );
}

/** Held sideways: the neon sign beside the intercom of the wide screens, both sized to the screen. */
function SidewaysHome() {
  const box = useRef<HTMLDivElement>(null);
  const ip = useRef<HTMLDivElement>(null);
  const { t } = useLang();
  const { light } = useUnits(box);
  const navigate = useNavigate();
  const [pressed, setPressed] = useState<string | null>(null);
  const [k, setK] = useState(0);
  /** The intercom's drawn size, measured once before any zoom. */
  const natural = useRef<{ w: number; h: number } | null>(null);
  const press = (key: UnitKey) => {
    setPressed(key);
    light(key);
  };
  const enter = (which: "login" | "register") => {
    setPressed(which);
    window.setTimeout(() => navigate("/login"), reduced() ? 0 : 350);
  };
  // The intercom keeps its drawn size and is zoomed to fit the visible height and about half the width.
  // Zoom, not a scale transform: a phone turned back and forth repainted a scaled layer with garbage behind it.
  useLayoutEffect(() => {
    const el = box.current;
    const panel = ip.current;
    if (!el || !panel) return;
    const fit = () => {
      const seen = Math.round(window.visualViewport?.height ?? window.innerHeight);
      el.style.height = `${seen}px`;
      // room beside the sign (74% of the height tall), the gap and the side margins (6vw and 2 × 5vw)
      const room = el.clientWidth * 0.84 - seen * 0.74 * (140 / 172);
      natural.current ??= { w: panel.offsetWidth, h: panel.offsetHeight };
      const { w, h } = natural.current;
      setK(Math.min(1, (seen - 28) / h, room / w));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    window.visualViewport?.addEventListener("resize", fit);
    return () => {
      ro.disconnect();
      window.visualViewport?.removeEventListener("resize", fit);
    };
  }, []);
  return (
    <div ref={box} className="s4 s4-home-side" dir="rtl">
      <h1 className="s4-sr">{t("site4site: ready-made websites with a management panel for your business", "site4site؛ سایت آماده با پنل مدیریت برای کسب‌وکار شما")}</h1>
      <SkipLinks />
      <div className="s4-side-neon" aria-hidden="true" dangerouslySetInnerHTML={{ __html: neonArt }} />
      <div className="s4-side-ip">
        <Intercom innerRef={ip} className="side" style={{ zoom: k || 1, visibility: k ? "visible" : "hidden" } as CSSProperties} pressed={pressed} onUnit={press} onEnter={enter} />
      </div>
    </div>
  );
}

/** The neon sign of the phone drawing, alone, for the sideways home. */
const neonArt = phoneArt
  .replace(/<svg [^>]*>/, '<svg viewBox="228 58 140 172" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">')
  .replace(/<rect[^>]*fill="url\(#sky\)"\/>/, "")
  .replace(/<g class="moon">[\s\S]*?<\/g>/, "")
  .replace(/<g fill="#FFF1DC">[\s\S]*?<\/g>/, "");

const SLIDES = (t: T, num: (n: number) => string) => [
  {
    kicker: t("A site for building your site", "سایتی برای ساختن سایت شما"),
    title: t("Get your business site\n|in a few days|", "سایت کسب‌وکارت را\n|در چند روز| تحویل بگیر").split("|"),
    line: t("Pick a template and leave the rest to us.", "قالب را انتخاب کن، بقیه با ما؛ با پنل مدیریت فارسی."),
  },
  {
    kicker: t("Try it first, then order", "اول امتحان کن، بعد سفارش بده"),
    title: t("Try every template with its panel\n|before you buy|", "هر قالب را با پنلش\n|قبل از خرید| امتحان کن").split("|"),
    line: t("Add products, see orders and bookings; like it? Order it.", "محصول بگذار، سفارش و نوبت ببین؛ پسندیدی، سفارش بده."),
  },
  {
    kicker: t(`${num(SITE_TEMPLATES.length)} ready-made templates`, `${num(SITE_TEMPLATES.length)} قالب آماده`),
    title: t("From an |online shop|\nto online booking", "از |فروشگاه اینترنتی| بگیر\nتا سامانه‌ی رزرو آنلاین").split("|"),
    line: t("Cafés, salons, bookshops, escape rooms, clinics and more", "کافه، آرایشگاه، کتاب‌فروشی، اتاق فرار، مطب و…"),
  },
];

/** Largest headline size (px) and its line height. */
const TITLE_MAX = 60;
const TITLE_LH = 1.45;

/**
 * Every headline is two set lines (its parts hold the break); the font is sized so the longer line fills the
 * width, so all three headlines take the same room whatever their length.
 */
function fitTitle(el: HTMLElement) {
  const probe = 100;
  el.style.fontSize = `${probe}px`;
  const size = Math.min(TITLE_MAX, Math.floor((0.97 * probe * el.clientWidth) / el.scrollWidth));
  el.style.fontSize = `${size}px`;
  el.style.height = `${Math.ceil(size * TITLE_LH * 2) + 2}px`;
}

/** Milliseconds per letter while the programmer types a headline. */
const TYPE_MS = 55;

/**
 * A headline typed out letter by letter, the middle part in pink. The letters still to come keep their
 * place (hidden), so the lines never jump while it types. Shown whole when motion is reduced.
 */
function Typed({ parts }: { parts: string[] }) {
  const total = parts.join("").length;
  const [n, setN] = useState(() => (reduced() ? total : 0));
  useEffect(() => {
    if (n >= total) return;
    const t = window.setTimeout(() => setN(n + 1), TYPE_MS);
    return () => window.clearTimeout(t);
  }, [n, total]);
  let at = 0;
  return (
    <>
      {parts.map((text, i) => {
        const done = Math.max(0, Math.min(text.length, n - at));
        const caretHere = n - at < text.length ? n >= at : i === parts.length - 1;
        at += text.length;
        const body = (
          <>
            {text.slice(0, done)}
            {caretHere && <span className="caret" />}
            <span className="todo">{text.slice(done)}</span>
          </>
        );
        return i === 1 ? (
          <span key={i} className="mark">
            {body}
          </span>
        ) : (
          <span key={i}>{body}</span>
        );
      })}
    </>
  );
}

/** Stars spread over the whole stage, the same on every visit. */
function stars(width: number): [number, number][] {
  const out: [number, number][] = [];
  let a = 9;
  const next = () => ((a = (a * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < Math.round(width / 150); i++) out.push([Math.round(next() * 330), Math.round(next() * width)]);
  return out;
}

/** A part of a drawing: the same SVG shown through another viewBox (stretched to its box when `fill`). */
const part = (svg: string, viewBox: string, fill = false) =>
  svg.replace(/viewBox="[^"]*"/, `viewBox="${viewBox}" preserveAspectRatio="${fill ? "none" : "xMidYMax meet"}"`);

/** The entrance built into the wall: a flat stone surround (no canopy), the brass plate, two wall lamps and a double door. */
function EntryDoor({ label }: { label: string }) {
  return (
    <svg viewBox="0 52 290 346" preserveAspectRatio="none" aria-hidden="true">
      <circle cx="14" cy="168" r="34" fill="#FFD99A" opacity=".16" />
      <circle cx="276" cy="168" r="34" fill="#FFD99A" opacity=".16" />
      <rect x="28" y="52" width="234" height="346" rx="4" fill="#4e4868" />
      <rect x="28" y="52" width="234" height="346" rx="4" fill="none" stroke="#6a6480" strokeWidth="2" />
      <rect x="44" y="68" width="202" height="330" fill="#1e1a30" />
      <rect x="98" y="80" width="94" height="32" rx="5" fill="#1a1530" stroke="#F4BE6A" strokeWidth="1.6" />
      <text x="145" y="102" textAnchor="middle" fontSize="18" fontWeight="700" fill="#F4BE6A">
        {label}
      </text>
      {[58, 147].map((x) => (
        <g key={x}>
          <rect x={x} y="124" width="85" height="262" rx="2" fill="#3a2f52" />
          <rect x={x + 10} y="136" width="65" height="112" rx="2" fill="#F2C27E" opacity=".2" />
          <path d={`M${x + 42.5} 136 V248 M${x + 10} 192 H${x + 75}`} stroke="#3a2f52" strokeWidth="3" />
          <rect x={x + 10} y="266" width="65" height="104" rx="2" fill="none" stroke="#4d4170" strokeWidth="2" />
        </g>
      ))}
      <circle cx="137" cy="258" r="3.5" fill="#F4BE6A" />
      <circle cx="153" cy="258" r="3.5" fill="#F4BE6A" />
      <rect x="32" y="386" width="226" height="12" fill="#5a5470" />
      {[14, 276].map((x) => (
        <g key={x}>
          <rect x={x - 5} y="150" width="10" height="6" rx="1" fill="#2c2546" />
          <rect x={x - 6} y="156" width="12" height="22" rx="4" fill="#FFD99A" />
        </g>
      ))}
    </svg>
  );
}

const ROWS: [UnitKey, UnitKey][] = [
  ["support", "contact"],
  ["about", "pricing"],
  ["blog", "templates"],
];

/** The smoked-glass intercom: a bell for each unit and the sign-in / sign-up keys. */
function Intercom({
  pressed,
  onUnit,
  onEnter,
  onHover,
  className,
  style,
  innerRef,
}: {
  pressed: string | null;
  onUnit: (key: UnitKey) => void;
  onEnter: (which: "login" | "register") => void;
  onHover?: (key: UnitKey | null) => void;
  className?: string;
  style?: CSSProperties;
  innerRef?: React.Ref<HTMLDivElement>;
}) {
  const { t, num: fa, lang } = useLang();
  const card = (key: UnitKey) => {
    const u = unitByKey(key);
    const state = pressed === key ? "on" : key === "support" ? "live" : "";
    return { u, state };
  };
  return (
    <div ref={innerRef} className={`s4-ip${className ? ` ${className}` : ""}`} style={style} role="group" aria-label={t("The building's intercom", "آیفون ساختمان")} lang={lang}>
      <span className="screw s1" />
      <span className="screw s2" />
      <span className="screw s3" />
      <span className="screw s4s" />
      <div className="spk" aria-hidden="true">
        <i />
      </div>
      {ROWS.map(([a, b]) => {
        const A = card(a);
        const B = card(b);
        return (
          <div className="row" key={a}>
            <button
              type="button"
              className={`slot ${A.state}`}
              onClick={() => onUnit(a)}
              onMouseEnter={() => onHover?.(a)}
              onMouseLeave={() => onHover?.(null)}
              onFocus={() => onHover?.(a)}
              onBlur={() => onHover?.(null)}
            >
              <span className="card">
                <svg viewBox="-12 -12 24 24" aria-hidden="true">
                  <path d={A.u.icon} />
                </svg>
                {unitName(A.u, t)}
                <small>{fa(A.u.no)}</small>
              </span>
            </button>
            <span className={`key ${A.state}`} aria-hidden="true">
              <i />
            </span>
            <span className={`key ${B.state}`} aria-hidden="true">
              <i />
            </span>
            <button
              type="button"
              className={`slot ${B.state}`}
              onClick={() => onUnit(b)}
              onMouseEnter={() => onHover?.(b)}
              onMouseLeave={() => onHover?.(null)}
              onFocus={() => onHover?.(b)}
              onBlur={() => onHover?.(null)}
            >
              <span className="card">
                <svg viewBox="-12 -12 24 24" aria-hidden="true">
                  <path d={B.u.icon} />
                </svg>
                {unitName(B.u, t)}
                <small>{fa(B.u.no)}</small>
              </span>
            </button>
          </div>
        );
      })}
      <div className="row">
        <button type="button" className={`slot acc ${pressed === "login" ? "on" : ""}`} onClick={() => onEnter("login")}>
          <span className="card">
            <Icon name="login" />
            {t("Sign in", "ورود")}
          </span>
        </button>
        <span className="key acc" aria-hidden="true">
          <i />
        </span>
        <span className="key acc" aria-hidden="true">
          <i />
        </span>
        <button type="button" className={`slot acc ${pressed === "register" ? "on" : ""}`} onClick={() => onEnter("register")}>
          <span className="card">
            <Icon name="register" />
            {t("Sign up", "ثبت‌نام")}
          </span>
        </button>
      </div>
    </div>
  );
}

function DeskHome() {
  const root = useRef<HTMLDivElement>(null);
  const { light, hover } = useUnits(root);
  const navigate = useNavigate();
  const [slide, setSlide] = useState(0);
  const [pressed, setPressed] = useState<string | null>(null);
  const [{ k, w }, setFit] = useState({ k: 1, w: STAGE });
  const title = useRef<HTMLParagraphElement>(null);

  // Size each headline when it comes up (and again once the web font has loaded).
  useLayoutEffect(() => {
    const el = title.current;
    if (!el) return;
    fitTitle(el);
    let live = true;
    document.fonts.ready.then(() => {
      if (live) fitTitle(el);
    });
    return () => {
      live = false;
    };
  }, [slide]);

  // The scene is drawn for 1840 × 900 and scaled to fit the window, so it never scrolls. A window wider
  // than that shape gets a wider stage: the building and the intercom keep their size in the middle and
  // the street continues to both sides (neighbouring buildings on the left, the intercom's wall on the right).
  useEffect(() => {
    const fit = () => {
      const k = Math.min(window.innerWidth / STAGE, window.innerHeight / 900);
      setFit({ k, w: Math.max(STAGE, window.innerWidth / k) });
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  useEffect(() => {
    if (reduced()) return;
    const t = window.setInterval(() => setSlide((s) => (s + 1) % 3), 7000);
    return () => window.clearInterval(t);
  }, []);

  const press = (key: UnitKey) => {
    setPressed(key);
    light(key);
  };
  const enter = (which: "login" | "register") => {
    setPressed(which);
    window.setTimeout(() => navigate("/login"), reduced() ? 0 : 350);
  };

  const { t, num, dir, lang } = useLang();
  const fa = num;
  const s = SLIDES(t, num)[slide]!;
  return (
    <div className="s4 s4-home-desk" dir="rtl" style={{ "--k": k, "--w": `${w}px`, "--off": "0px" } as CSSProperties}>
      <h1 className="s4-sr">{t("site4site: ready-made websites with a management panel for your business", "site4site؛ سایت آماده با پنل مدیریت برای کسب‌وکار شما")}</h1>
      <SkipLinks />
      <div className="s4-stage">
        {stars(w).map(([top, left], i) => (
          <span key={i} className="s4-star" style={{ top, left }} />
        ))}
        <div className="s4-core">
        <span className="s4-moon" aria-hidden="true">
          <svg viewBox="-22 -22 44 44" width="44" height="44">
            <circle r="22" fill="#FBE6C0" />
            <g fill="none" stroke="#D9BE8E" strokeOpacity=".38" strokeWidth=".8">
              <line x1="-22" y1="0" x2="22" y2="0" />
              <path d="M-19 -10.5 Q0 -6.5 19 -10.5 M-19 10.5 Q0 14.5 19 10.5" />
              <line x1="0" y1="-22" x2="0" y2="22" />
              <ellipse rx="9" ry="22" />
              <ellipse rx="16.5" ry="22" />
            </g>
            <circle cx="-7" cy="-8" r="2.4" fill="#E8CFA2" opacity=".55" />
            <circle cx="8" cy="9" r="1.8" fill="#E8CFA2" opacity=".5" />
          </svg>
        </span>
        <div ref={root} className="s4-bld" dangerouslySetInnerHTML={{ __html: deskArt }} />
        <div className="s4-entry">
          <Link to="/login" className="s4-entry-door" aria-label={t("Sign in", "ورود / ثبت‌نام")}>
            <EntryDoor label={t("Enter", "ورود")} />
          </Link>
          {/* one tall window of the engine room, holding what both ground-floor windows held */}
          <div className="s4-entry-glass" aria-hidden="true">
            <span dangerouslySetInnerHTML={{ __html: part(groundArt, "44 704 96 108", true) }} />
            <span dangerouslySetInnerHTML={{ __html: part(groundArt, "250 704 96 108", true) }} />
          </div>
        </div>
        {/* the programmer and the neon sign together on the wall's cornice */}
        <div className="s4-roof" aria-hidden="true" dangerouslySetInnerHTML={{ __html: roofArt }} />

        <div className="s4-say" aria-live="polite" dir={dir} lang={lang}>
          <small>{s.kicker}</small>
          <p className="s4-sr">{s.title.join("").replace("\n", " ")}</p>
          <p ref={title} className="s4-say-title" aria-hidden="true">
            <Typed key={slide} parts={s.title} />
          </p>
          <p className="s4-say-line">{s.line}</p>
          <div className="s4-say-dots" role="tablist" aria-label={t("Lines", "جمله‌ها")}>
            {[0, 1, 2].map((i) => (
              <button key={i} type="button" role="tab" aria-selected={i === slide} aria-label={t(`Line ${fa(i + 1)}`, `جمله‌ی ${fa(i + 1)}`)} onClick={() => setSlide(i)} />
            ))}
          </div>
        </div>

        <div className="s4-gate">
          <span className="s4-lamp" aria-hidden="true" />
          <Intercom pressed={pressed} onUnit={press} onEnter={enter} onHover={hover} />
        </div>
        </div>
      </div>
      <div className="s4-walk" aria-hidden="true" />
    </div>
  );
}
