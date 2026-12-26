import { analyticsConfig, eventParameters, safeReferrer, paths, pageLabels, type TrackedPage, type Language, type EventName, type Detail } from "./model.ts";

export type Preference = "granted" | "denied" | "unset";
export const preferenceKey = "prai-analytics-preference-v1";
type GaWindow = Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void; [key: `ga-disable-${string}`]: boolean | undefined };
export function parsePreference(value: string | null): Preference {
  return value === "granted" || value === "denied" ? value : "unset";
}
export function createTracker(id: string, target: Window, doc: Document) {
  const browser = target as GaWindow;
  const disable = `ga-disable-${id}` as const;
  let enabled = false;
  let initialized = false;
  let previous: string | undefined;
  function setPreference(pref: Preference) {
    enabled = pref === "granted";
    browser[disable] = !enabled;
    if (enabled) return;
    previous = undefined;
    if (!initialized) return;
    for (const entry of doc.cookie.split(";")) {
      const name = entry.trim().split("=")[0];
      if (!/^_ga(?:_[A-Z0-9]+)?$/i.test(name)) continue;
      doc.cookie = `${name}=; Max-Age=0; Path=/`;
      const domain = target.location.hostname.replace(/^www\./, "");
      doc.cookie = `${name}=; Max-Age=0; Path=/; Domain=${domain}`;
    }
  }
  const pageContext = (page: TrackedPage) => ({ page_location: target.location.origin + paths[page], page_title: pageLabels[page] + " | Primitive AI" });
  function pageView(page: TrackedPage, lang: Language) {
    const context = pageContext(page);
    if (!enabled || previous === context.page_location) return;
    const params = { ...context, page_referrer: previous ?? safeReferrer(doc.referrer) };
    if (!initialized) {
      browser.dataLayer = browser.dataLayer || [];
      browser.gtag = function () {
        // Google tag's standard queue uses the arguments object.
        // eslint-disable-next-line prefer-rest-params
        browser.dataLayer!.push(arguments);
      };
      browser.gtag("js", new Date());
      browser.gtag("consent", "default", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
      browser.gtag("config", id, { ...params, send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false });
      const script = doc.createElement("script");
      script.async = true;
      script.referrerPolicy = "origin";
      script.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(id);
      doc.head.appendChild(script);
      initialized = true;
    }
    browser.gtag?.("set", params);
    browser.gtag?.("event", "page_view", { ...params, ...eventParameters(page, lang, "page_view"), send_to: id });
    previous = context.page_location;
  }
  function detail(page: TrackedPage, lang: Language, name: EventName, data: Detail) {
    if (!initialized || !enabled || !previous) return;
    browser.gtag?.("event", name, { ...eventParameters(page, lang, name, data), ...pageContext(page), send_to: id });
  }
  function leaveUnknownPage() { previous = undefined; }
  return { setPreference, pageView, detail, leaveUnknownPage };
}
export const measurementId = typeof window !== "undefined" ? analyticsConfig(import.meta.env?.PROD ?? false, window.location.hostname, import.meta.env?.VITE_GOOGLE_ANALYTICS_ID) : undefined;
export const tracker = measurementId ? createTracker(measurementId, window, document) : undefined;
let preference: Preference = "unset";
try { preference = parsePreference(localStorage.getItem(preferenceKey)); } catch { /* storage unavailable */ }
tracker?.setPreference(preference);
const listeners = new Set<() => void>();
export function getPreference() { return preference; }
export function subscribePreference(callback: () => void) { listeners.add(callback); return () => { listeners.delete(callback); }; }
function update(pref: Preference) {
  preference = pref;
  tracker?.setPreference(pref);
  listeners.forEach(callback => callback());
}
export function setPreference(pref: Preference) {
  update(pref);
  try { localStorage.setItem(preferenceKey, pref); } catch { /* preference still applies to this tab */ }
}
if (typeof window !== "undefined") window.addEventListener("storage", (event) => {
  if (event.key === preferenceKey || event.key === null) update(parsePreference(event.newValue));
});
