// Page title, description, canonical address and share tags (Open Graph) for the current page. The server
// writes the same ones into the page it sends (apps/api/src/routes/webPages.ts) for search engines and link
// previews; these keep them right while the visitor moves between pages in the app.

import { useEffect } from "react";
import { PAGE_META, type PublicPagePath } from "@rb/schema";
import { useLang } from "../site4site/lang";

type Meta = { title: string; description?: string; image?: string | null; type?: "website" | "article" };

function tag(attr: "name" | "property", key: string, value: string | undefined) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!value) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = value;
}

/** The page's own address: no query, no hash, no trailing slash (except the home page). */
function canonical(): string {
  const path = window.location.pathname.replace(/\/+$/, "") || "/";
  return window.location.origin + path;
}

/** The share picture when a page has none of its own. */
const DEFAULT_IMAGE = "/og.jpg";

/** Sets the page title, description, canonical address and share tags; an image path is made absolute for previews. */
export function usePageMeta({ title, description, image, type = "website" }: Meta) {
  useEffect(() => {
    document.title = title;
    const img = new URL(image || DEFAULT_IMAGE, window.location.origin).href;
    const url = canonical();
    tag("name", "description", description);
    tag("property", "og:title", title);
    tag("property", "og:description", description);
    tag("property", "og:type", type);
    tag("property", "og:url", url);
    tag("property", "og:image", img);
    tag("name", "twitter:image", img);
    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = document.createElement("link");
      link.rel = "canonical";
      document.head.appendChild(link);
    }
    link.href = url;
  }, [title, description, image, type]);
}

/** The title and description of one of the public site4site pages, in the visitor's language. */
export function usePublicPageMeta(path: PublicPagePath) {
  const { lang } = useLang();
  usePageMeta(PAGE_META[path][lang]);
}
