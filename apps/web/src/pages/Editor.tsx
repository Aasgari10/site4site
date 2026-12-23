// Website editor: the live site fills the screen and is edited by clicking its texts and pictures;
// the side panel holds the AI assistant. Changes are saved automatically. Customers do not publish:
// "Place order" sends the design to the team (see components/siteOrders). A new site can be tried without
// signing in; saving or ordering it asks for sign-in first and comes back here with the changes kept.

import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../auth";
import { DEFAULT_PORTFOLIO_TEMPLATE_ID, getTemplate } from "@rb/templates";
import { Preview } from "../components/Preview";
import { SAVE_LABELS, useResumeDoc } from "../components/editor/useResumeDoc";
import { OrderDialog } from "../components/siteOrders";
import { toast } from "../lib/toast";
import { useLang } from "../site4site/lang";

export function Editor() {
  const { id } = useParams<{ id: string }>();
  const doc = useResumeDoc(id, (savedId) => `/resumes/${savedId}`);
  const { isDraft, title, setTitle, data, setData, theme, setTheme, loadError, saveState, saveError, save } = doc;
  const [ordering, setOrdering] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useLang();
  const location = useLocation();
  /** A guest trying a template: sign in first, then come back to this draft. */
  const needSignIn = () => {
    if (user) return false;
    toast(t("Sign in to place your order — your changes are kept", "برای ثبت سفارش، وارد شوید؛ تغییراتتان می‌ماند"));
    navigate("/login", { state: { from: location.pathname + location.search } });
    return true;
  };

  // Older single-page templates have no click-to-edit; such sites move to the default editable template.
  useEffect(() => {
    if (theme && !getTemplate(theme.templateId).pages) setTheme({ ...theme, templateId: DEFAULT_PORTFOLIO_TEMPLATE_ID });
  }, [theme, setTheme]);

  if (loadError) return <p className="error">{loadError}</p>;
  if (!data || !theme) return <p className="muted">{t("Loading…", "در حال بارگذاری…")}</p>;

  const bar = (editSwitch: ReactNode) => (
    <>
      <Link to="/templates" className="ws-chip ws-back" title={t("Back to templates", "بازگشت به قالب‌ها")}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M9 6l6 6-6 6" />
        </svg>
        <span>{t("Templates", "قالب‌ها")}</span>
      </Link>
      <Link to="/" className="ws-logo" aria-label={t("site4site home", "site4site، صفحه‌ی اصلی")}>
        site<b>4</b>site
      </Link>
      <input className="ws-title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} aria-label={t("Site name", "نام سایت")} />
      {SAVE_LABELS[saveState] && <span className={`save-badge ${saveState}`}>{SAVE_LABELS[saveState]}</span>}
      {/* a template being tried has no Save: its changes stay in this browser for a while, and ordering keeps them */}
      {editSwitch}
      {!isDraft && (
        <Link to={`/resumes/${id}/pdf`} className="ws-chip" title="نسخه‌ی پی‌دی‌اف رزومه">
          PDF
        </Link>
      )}
      <button className="btn small so-order-btn" onClick={() => !needSignIn() && setOrdering(true)}>
        {t("Order", "ثبت سفارش")}
      </button>
    </>
  );

  return (
    <div className="site-editor" dir={data.locale === "fa" ? "rtl" : "ltr"}>
      {saveError && <p className="error">{t("Not saved:", "ذخیره نشد:")} {saveError}</p>}
      <Preview data={data} theme={theme} onThemeChange={setTheme} onDataChange={setData} bar={bar} resumeId={isDraft ? undefined : id} onRestart={isDraft ? doc.restart : undefined} />
      {ordering && (
        <OrderDialog
          title={title}
          save={save}
          onClose={() => setOrdering(false)}
          onDone={(order) => {
            setOrdering(false);
            navigate(`/account/orders?open=${order.id}`);
          }}
        />
      )}
    </div>
  );
}
