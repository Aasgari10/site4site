// Counts a page view of site4site (see apps/api/src/routes/visits.ts): the page and the page that sent the
// visitor. Fire and forget; the server decides what is counted and leaves out crawlers and administrators.

export function trackVisit(path: string) {
  try {
    void fetch("/api/visits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path, ref: document.referrer }),
      credentials: "include",
      keepalive: true,
    }).catch(() => {});
  } catch {
    /* counting never gets in the way */
  }
}

/** Pages of the app itself (editor, admin, accounts) are not visits to the site. */
export const countedPage = (path: string) => !/^\/(resumes?|admin|account|login|dashboard|payment|__snap)(\/|$)/.test(path);
