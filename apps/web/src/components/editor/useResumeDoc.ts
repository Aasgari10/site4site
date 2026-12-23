// Loads and saves one resume for an editor page. The id "new" is a template being tried: nothing is stored
// on the server, so browsing templates never fills "My resumes" with empty items, and a visitor can try a
// template without signing in. Its changes are kept in this browser and start fresh after 10 minutes away
// (as the manager's sample data does); ordering stores the design with the order. A saved resume (from
// before, or ordered) saves its changes automatically.

import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { PRIMARY_SWATCHES, defaultTheme, emptyResume, themeSchema, type ResumeData, type Theme } from "@rb/schema";
import { DEFAULT_PORTFOLIO_TEMPLATE_ID, TEMPLATES, getPdfTemplate } from "@rb/templates";
import { ApiError, api } from "../../api";
import { useLang, type Lang } from "../../site4site/lang";

export type SaveState = "idle" | "draft" | "pending" | "saving" | "saved" | "error";

export const DRAFT_ID = "new";

/** This browser's copy of a draft, per template, so signing in midway does not lose the changes. */
type StoredDraft = { title: string; data: ResumeData; theme: Theme };
/** After this long with no page of the draft open, the template starts fresh. */
const AWAY = 10 * 60000;
/** One draft per template and language: the EN button shows the template in English with its own sample. */
const draftKey = (params: URLSearchParams, lang: Lang) => `s4-draft:${params.get("site") ?? params.get("template") ?? ""}${lang === "en" ? ":en" : ""}`;
function readDraft(key: string): StoredDraft | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const d = JSON.parse(raw) as StoredDraft & { seen?: number };
    if (!d.seen || Date.now() - d.seen > AWAY) {
      localStorage.removeItem(key);
      return null;
    }
    const theme = themeSchema.safeParse(d.theme);
    return theme.success && d.data ? { title: d.title, data: d.data, theme: theme.data } : null;
  } catch {
    return null;
  }
}
function writeDraft(key: string, d: StoredDraft | null) {
  try {
    if (d) localStorage.setItem(key, JSON.stringify({ ...d, seen: Date.now() }));
    else localStorage.removeItem(key);
  } catch {
    /* storage full or blocked: the draft simply is not kept */
  }
}
const HEX = /^#[0-9A-F]{6}$/;

/** Theme and title for a draft, from the template and color chosen in the gallery (?template, ?site, ?color). */
function draftFromParams(params: URLSearchParams, lang: Lang) {
  const siteId = params.get("site");
  const site = siteId && TEMPLATES[siteId]?.kind === "PORTFOLIO" ? TEMPLATES[siteId]! : null;
  const pdf = getPdfTemplate(params.get("template") ?? undefined);
  const requested = params.get("color")?.toUpperCase() ?? "";
  const color = HEX.test(requested) ? requested : PRIMARY_SWATCHES[0].value;
  const base = defaultTheme(site?.id ?? DEFAULT_PORTFOLIO_TEMPLATE_ID, lang);
  return {
    // A site starts with its template's short name ("Boutique", not "A site with the Boutique template (shop)").
    // in English, the name of the template's English sample ("Bolthole")
    title: site ? (lang === "en" && site.sample?.("en").basics.fullName) || site.name.replace(/\s*\(.*\)\s*$/, "") : `رزومه با قالب ${pdf.name}`,
    theme: { ...base, pdfTemplateId: pdf.id, colors: { ...base.colors, primary: color } } satisfies Theme,
  };
}

/**
 * @param editorPath where the editor lives for a saved resume, e.g. (id) => `/resumes/${id}/pdf`;
 *   used to replace the draft URL after the first save.
 */
export function useResumeDoc(id: string | undefined, editorPath: (id: string) => string) {
  const [params] = useSearchParams();
  const { lang } = useLang();
  const navigate = useNavigate();
  const isDraft = id === DRAFT_ID;
  const [title, setTitle] = useState("");
  const [data, setData] = useState<ResumeData | null>(null);
  const [theme, setTheme] = useState<Theme | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedVersion, setSavedVersion] = useState(0);
  const skipNextSave = useRef(false); // the state update from loading is not a user edit
  const saveSeq = useRef(0); // only the latest save may update the status

  /* Load, or start a draft */
  useEffect(() => {
    if (!id) return;
    skipNextSave.current = true;
    if (isDraft) {
      const kept = readDraft(draftKey(params, lang));
      const draft = draftFromParams(params, lang);
      setTitle(kept?.title ?? draft.title);
      setData(kept?.data ?? emptyResume(lang));
      setTheme(kept?.theme ?? draft.theme);
      setSaveState("draft");
      return;
    }
    api
      .getResume(id)
      .then(({ resume }) => {
        setTitle(resume.title);
        setData(resume.data);
        const saved = themeSchema.safeParse(resume.portfolioTheme);
        setTheme(saved.success ? saved.data : defaultTheme(DEFAULT_PORTFOLIO_TEMPLATE_ID, resume.data.locale));
      })
      .catch((e) => setLoadError(e instanceof ApiError ? e.message : "خطا در بارگذاری"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isDraft ? lang : ""]);

  /* Autosave 800 ms after the last change; a draft is only kept in this browser */
  useEffect(() => {
    if (!id || !data) return;
    if (skipNextSave.current) {
      skipNextSave.current = false;
      return;
    }
    if (isDraft) {
      if (theme) writeDraft(draftKey(params, lang), { title, data, theme });
      return;
    }
    setSaveState("pending");
    const timer = setTimeout(() => void save(), 800);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, title, theme]);

  /* While a draft is open it is not "away": its time is renewed every minute */
  useEffect(() => {
    if (!isDraft || !data || !theme) return;
    const key = draftKey(params, lang);
    const t = window.setInterval(() => {
      const kept = readDraft(key);
      if (kept) writeDraft(key, kept);
    }, 60000);
    return () => window.clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDraft, data != null, theme != null]);

  /* Warn before leaving with unsaved work (a template being tried has nothing to lose) */
  useEffect(() => {
    const unsaved = saveState === "pending" || saveState === "saving" || saveState === "error";
    if (!unsaved) return;
    const onLeave = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onLeave);
    return () => window.removeEventListener("beforeunload", onLeave);
  }, [saveState]);

  /** Saves and returns the resume id; a draft is created first. Null when saving failed. */
  async function save(): Promise<string | null> {
    if (!id || !data || !theme) return null;
    const seq = ++saveSeq.current;
    setSaveState("saving");
    try {
      const body = { title: title.trim() || "بدون عنوان", data, portfolioTheme: theme };
      let savedId = id;
      if (isDraft) {
        const { resume } = await api.createResume(body.title, data.locale);
        await api.updateResume(resume.id, body);
        savedId = resume.id;
        writeDraft(draftKey(params, lang), null);
        skipNextSave.current = true; // reloading under the new id is not an edit
        navigate(editorPath(savedId), { replace: true });
      } else {
        await api.updateResume(id, body);
      }
      if (seq === saveSeq.current) {
        setSaveState("saved");
        setSaveError(null);
        setSavedVersion((v) => v + 1);
      }
      return savedId;
    } catch (e) {
      if (seq === saveSeq.current) {
        setSaveState(isDraft ? "draft" : "error");
        setSaveError(e instanceof ApiError ? e.message : "خطای ناشناخته");
      }
      return null;
    }
  }

  /** A template being tried starts over: its kept changes are dropped and it is as the template comes. */
  function restart() {
    if (!isDraft) return;
    writeDraft(draftKey(params, lang), null);
    const fresh = draftFromParams(params, lang);
    skipNextSave.current = true;
    setTitle(fresh.title);
    setData(emptyResume(lang));
    setTheme(fresh.theme);
  }

  return { isDraft, title, setTitle, data, setData, theme, setTheme, loadError, saveState, saveError, savedVersion, save, restart };
}

export const SAVE_LABELS: Record<SaveState, string> = {
  idle: "",
  draft: "",
  pending: "تغییرات ذخیره نشده",
  saving: "در حال ذخیره…",
  saved: "✓ ذخیره شد",
  error: "⚠ خطا در ذخیره",
};
