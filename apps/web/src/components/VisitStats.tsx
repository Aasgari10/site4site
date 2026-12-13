// Visits to site4site, in the admin overview: people and page views by day, the pages they open, where
// they came from and the templates they try. Counted by apps/api/src/routes/visits.ts.

import { useEffect, useState } from "react";
import { getTemplate } from "@rb/templates";
import { ApiError, api, type VisitStats as Stats } from "../api";

const errorText = (e: unknown) => (e instanceof ApiError ? e.message : "آمار بارگذاری نشد");

const fa = (n: number) => n.toLocaleString("fa-IR");

const SOURCES: Record<string, string> = {
  instagram: "📸 اینستاگرام",
  google: "🔎 گوگل",
  telegram: "✈️ تلگرام",
  whatsapp: "💬 واتس‌اپ",
  facebook: "📘 فیسبوک",
  other: "🌐 سایت‌های دیگر",
  direct: "🔗 مستقیم یا نامعلوم",
};

const PAGES: Record<string, string> = {
  "/": "صفحه‌ی اصلی",
  "/templates": "قالب‌ها",
  "/pricing": "تعرفه‌ها",
  "/about": "درباره‌ی ما",
  "/blog": "بلاگ",
  "/contact": "تماس با ما",
  "/support": "پشتیبانی",
  "/terms": "قوانین",
};

function pageName(path: string): string {
  if (PAGES[path]) return PAGES[path]!;
  if (path.startsWith("/blog/")) {
    try {
      return `بلاگ: ${decodeURIComponent(path.slice(6)).replace(/-/g, " ")}`;
    } catch {
      return path;
    }
  }
  return path;
}

/** Every day of the range, with no visits as zero, so the chart has no gaps. */
function fullRange(daily: Stats["daily"], days: number) {
  const byDay = new Map(daily.map((d) => [d.day, d]));
  const out: Stats["daily"] = [];
  for (let i = days - 1; i >= 0; i--) {
    const day = new Date(Date.now() + 3.5 * 3600e3 - i * 86400e3).toISOString().slice(0, 10);
    out.push(byDay.get(day) ?? { day, visitors: 0, views: 0 });
  }
  return out;
}

const faDate = (day: string) => new Date(`${day}T12:00:00Z`).toLocaleDateString("fa-IR", { month: "long", day: "numeric" });

export function VisitStats() {
  const [days, setDays] = useState(30);
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setError(null);
    api.admin
      .visits(days)
      .then(setStats)
      .catch((e) => setError(errorText(e)));
  }, [days]);

  const range = stats ? fullRange(stats.daily, days) : [];
  const top = Math.max(1, ...range.map((d) => d.visitors));
  const sourceTotal = stats ? Math.max(1, stats.sources.reduce((t, s) => t + s.visitors, 0)) : 1;

  return (
    <section className="card stack vs">
      <div className="row gap wrap vs-head">
        <h3>📈 آمار بازدید سایت</h3>
        <select value={days} onChange={(e) => setDays(Number(e.target.value))} aria-label="بازه">
          <option value={7}>۷ روز اخیر</option>
          <option value={30}>۳۰ روز اخیر</option>
          <option value={90}>۹۰ روز اخیر</option>
          <option value={365}>یک سال اخیر</option>
        </select>
      </div>
      {error && <p className="error">{error}</p>}
      {!stats && !error && <p className="muted">در حال بارگذاری…</p>}
      {stats && (
        <>
          <div className="vs-cards">
            {(
              [
                ["امروز", stats.today],
                ["۷ روز اخیر", stats.week],
                [`${fa(days)} روز اخیر`, stats.range],
                ["از ابتدا", stats.allTime],
              ] as const
            ).map(([label, c]) => (
              <div key={label} className="vs-card">
                <span className="muted small">{label}</span>
                <strong>{fa(c.visitors)}</strong>
                <span className="muted small">بازدیدکننده · {fa(c.views)} بازدید صفحه</span>
              </div>
            ))}
          </div>

          <div className="vs-chart" role="img" aria-label="نمودار بازدیدکننده‌های هر روز">
            {range.map((d) => (
              <span key={d.day} className="vs-bar" title={`${faDate(d.day)}: ${fa(d.visitors)} بازدیدکننده، ${fa(d.views)} بازدید صفحه`}>
                <i style={{ height: `${(d.visitors / top) * 100}%` }} />
              </span>
            ))}
          </div>
          <div className="row vs-axis muted small">
            <span>{range[0] && faDate(range[0].day)}</span>
            <span>امروز</span>
          </div>

          <div className="vs-cols">
            <div>
              <h4>منبع ورود</h4>
              {stats.sources.length === 0 && <p className="muted small">هنوز بازدیدی ثبت نشده.</p>}
              <ul className="vs-list">
                {stats.sources.map((s) => (
                  <li key={s.source}>
                    <span>{SOURCES[s.source] ?? s.source}</span>
                    <b>{fa(s.visitors)}</b>
                    <i className="vs-fill" style={{ width: `${(s.visitors / sourceTotal) * 100}%` }} />
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4>صفحه‌های پربازدید</h4>
              <ul className="vs-list">
                {stats.pages.map((p) => (
                  <li key={p.path}>
                    <span>{pageName(p.path)}</span>
                    <b>{fa(p.visitors)}</b>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4>قالب‌های امتحان‌شده</h4>
              {stats.templates.length === 0 && <p className="muted small">هنوز کسی قالبی را امتحان نکرده.</p>}
              <ul className="vs-list">
                {stats.templates.map((t) => (
                  <li key={t.id}>
                    <span>{getTemplate(t.id)?.name ?? t.id}</span>
                    <b>{fa(t.visitors)}</b>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <p className="muted small">
            هر نفر در هر روز یک بار شمرده می‌شود (رفرش و برگشتن به صفحه عدد را بالا نمی‌برد). ربات‌ها و بازدیدهای خود شما (وقتی با حساب مدیر وارد شده‌اید) شمرده نمی‌شوند؛ هیچ اطلاعات شخصی‌ای از بازدیدکننده‌ها ذخیره نمی‌شود.
            {stats.allTime.since && ` آمار از ${faDate(stats.allTime.since)} ثبت می‌شود.`}
          </p>
        </>
      )}
    </section>
  );
}
