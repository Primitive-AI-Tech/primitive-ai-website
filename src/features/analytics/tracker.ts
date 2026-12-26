import { analyticsConfig, eventParameters, safeReferrer, paths, pageLabels, type TrackedPage, type Language, type EventName, type Detail } from "./model.ts";

type GaWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
};

export function createTracker(id: string, target: Window, doc: Document) {
  const browser = target as GaWindow;
  let initialized = false;
  let previous: string | undefined;
  const pageContext = (page: TrackedPage) => ({ page_location: target.location.origin + paths[page], page_title: pageLabels[page] + " | Primitive AI" });
  function pageView(page: TrackedPage, lang: Language) {
    const context = pageContext(page);
    if (previous === context.page_location) return;
    const params = { ...context, page_referrer: previous ?? safeReferrer(doc.referrer) };
    if (!initialized) {
      browser.dataLayer = browser.dataLayer || [];
      browser.gtag = function () {
        // Google tag's standard queue uses the arguments object.
        // eslint-disable-next-line prefer-rest-params
        browser.dataLayer!.push(arguments);
      };
      // The tag can emit a page view with the raw URL as soon as it processes "js".
      // Apply the defaults first so only our explicit, sanitized page view is sent.
      browser.gtag("consent", "default", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
      const defaults = { ...params, send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false };
      browser.gtag("set", defaults);
      browser.gtag("js", new Date());
      browser.gtag("config", id, defaults);
      const script = doc.createElement("script");
      script.async = true;
      script.referrerPolicy = "origin";
      script.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(id);
      doc.head.appendChild(script);
      initialized = true;
    } else {
      browser.gtag?.("set", params);
    }
    browser.gtag?.("event", "page_view", { ...params, ...eventParameters(page, lang, "page_view"), send_to: id });
    previous = context.page_location;
  }
  function detail(page: TrackedPage, lang: Language, name: EventName, data: Detail) {
    if (!initialized || !previous) return;
    browser.gtag?.("event", name, { ...eventParameters(page, lang, name, data), ...pageContext(page), send_to: id });
  }
  function leaveUnknownPage() { previous = undefined; }
  return { pageView, detail, leaveUnknownPage };
}
const measurementId = typeof window !== "undefined" ? analyticsConfig(import.meta.env?.PROD ?? false, window.location.hostname, import.meta.env?.VITE_GOOGLE_ANALYTICS_ID) : undefined;
export const tracker = measurementId ? createTracker(measurementId, window, document) : undefined;
