// The language of the template manager (the panel a visitor tries, and its dialogs). The try-out page
// sets it from the site's EN button; a customer's real panel stays Persian. Texts are written in
// Persian and looked up here, like the templates' L(): P("سفارش‌ها") → "Orders".
import { PANEL_EN } from "./panel.en";

let lang: "fa" | "en" = "fa";
export function setPanelLang(next: "fa" | "en") {
  lang = next;
}
export const panelLang = () => lang;
/** The text in the panel's language (Persian when no English is written for it). */
export function P(fa: string): string {
  return lang === "fa" ? fa : (PANEL_EN[fa] ?? fa);
}
/** P() for texts with values: Pf("{0} سفارش", n). */
export function Pf(fa: string, ...values: (string | number)[]): string {
  return P(fa).replace(/\{(\d+)\}/g, (_, i) => String(values[Number(i)] ?? ""));
}
/** A number in the panel's digits. */
export const pnum = (n: number) => n.toLocaleString(lang === "fa" ? "fa-IR" : "en-US");
/** Locales for numbers and dates in the panel: Persian digits and calendar in Persian, Latin and Gregorian in English. */
export const numLocale = () => (lang === "fa" ? "fa-IR" : "en-US");
export const dateLocale = () => (lang === "fa" ? "fa-IR-u-ca-persian" : "en-GB");
