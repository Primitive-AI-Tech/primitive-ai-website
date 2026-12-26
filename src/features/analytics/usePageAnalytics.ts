import { useEffect, useSyncExternalStore } from "react";
import i18n from "@/i18n";
import { getPreference, subscribePreference, tracker } from "./tracker";
import { actions, createSectionAccumulator, crossedDepths, isTrackedPage, languageCode, linkAction, qualifies, sections, type Bounds, type Detail, type EventName, type TrackedPage } from "./model";

export const sectionSelector = "main section[id], main [role=tabpanel][data-panel], main [data-analytics-section], .site-footer, .site-footer [data-analytics-section]";
const interactionSelector = sectionSelector + ", .site-header, .mobile-menu";

/** Respect hidden carousel panels, closed disclosures and ancestor overflow clipping.
 * Geometry is measured only for near-viewport candidates; styles are cached per sample. */
function visibleSection(element: HTMLElement, styles: Map<HTMLElement, CSSStyleDeclaration>) {
  const rect = element.getBoundingClientRect();
  if (!qualifies(rect, innerWidth, innerHeight) || element.closest('[hidden], [aria-hidden="true"]')) return false;
  const clip: Bounds = { top: 0, left: 0, bottom: innerHeight, right: innerWidth };
  for (let node: HTMLElement | null = element; node; node = node.parentElement) {
    if (node instanceof HTMLDetailsElement && !node.open && !node.querySelector("summary")?.contains(element)) return false;
    let style = styles.get(node);
    if (!style) { style = getComputedStyle(node); styles.set(node, style); }
    if (style.display === "none" || style.visibility === "hidden" || style.visibility === "collapse" || style.opacity === "0") return false;
    if (node === element || node === document.body || node === document.documentElement) continue;
    const clips = (value: string) => /^(auto|scroll|hidden|clip|overlay)$/.test(value);
    if (!clips(style.overflowX) && !clips(style.overflowY)) continue;
    const boundary = node.getBoundingClientRect();
    const left = boundary.left + node.clientLeft, top = boundary.top + node.clientTop;
    if (clips(style.overflowX)) { clip.left = Math.max(clip.left, left); clip.right = Math.min(clip.right, left + node.clientWidth); }
    if (clips(style.overflowY)) { clip.top = Math.max(clip.top, top); clip.bottom = Math.min(clip.bottom, top + node.clientHeight); }
  }
  return qualifies(rect, innerWidth, innerHeight, clip);
}

let activePage: TrackedPage | undefined;
function currentLanguage() { return languageCode(i18n.resolvedLanguage || i18n.language || "en"); }
export function trackAction(name: EventName, data: Detail) {
  if (!activePage || activePage === "privacy" || getPreference() !== "granted" || !tracker) return false;
  if ((name === "contact_form_start" || name === "contact_submit_attempt" || name === "contact_email_draft" || name === "generate_lead") && activePage !== "contact") return false;
  tracker.detail(activePage, currentLanguage(), name, data);
  return true;
}

function installSections(page: TrackedPage) {
  const emit = (name: EventName, data: Detail) => tracker?.detail(page, currentLanguage(), name, data);
  const accumulator = createSectionAccumulator(emit);
  const seenDepths = new Set<number>();
  let last = performance.now();
  const sectionFor = (el: Element) => {
    const id = el.classList.contains("site-footer") ? "footer" : el.getAttribute("data-analytics-section") || el.id;
    return Object.prototype.hasOwnProperty.call(sections[page], id) ? id : undefined;
  };
  function sample() {
    const now = performance.now();
    const elapsed = now - last;
    last = now;
    const visible = new Set<string>();
    if (document.visibilityState === "visible" && getPreference() === "granted") {
      const styles = new Map<HTMLElement, CSSStyleDeclaration>();
      for (const element of document.querySelectorAll<HTMLElement>(sectionSelector)) {
        const id = sectionFor(element);
        if (id && visibleSection(element, styles)) visible.add(id);
      }
    }
    accumulator.sample(visible, elapsed);
  }
  function scroll() {
    if (document.visibilityState !== "visible" || getPreference() !== "granted") return;
    const root = document.scrollingElement;
    if (root) crossedDepths(root.scrollTop, root.scrollHeight - root.clientHeight, seenDepths).forEach(depth => emit("page_scroll_depth", { depth }));
  }
  function click(event: MouseEvent) {
    if (document.visibilityState !== "visible" || getPreference() !== "granted" || (event.type === "auxclick" && event.button !== 1)) return;
    const element = event.target instanceof Element ? event.target.closest<HTMLElement>("a[href], [data-analytics-action]") : null;
    if (!element || element.closest("[data-no-analytics]")) return;
    // Walk past unregistered semantic wrappers instead of dropping their clicks.
    let section: string | undefined;
    for (let area = element.closest(interactionSelector); area; area = area.parentElement?.closest(interactionSelector) ?? null) {
      section = area.matches(".site-header, .mobile-menu") ? "navigation" : sectionFor(area);
      if (section) break;
    }
    if (!section) return;
    const explicit = element.dataset.analyticsAction;
    const href = element.getAttribute("href");
    const action = explicit && Object.prototype.hasOwnProperty.call(actions, explicit) ? explicit : href ? linkAction(href, location.href) : undefined;
    if (action) emit("section_click", { section, action });
  }
  function flush() { accumulator.sample(new Set(), 0); accumulator.flush(); }
  const timer = window.setInterval(sample, 250);
  sample();
  document.addEventListener("visibilitychange", sample);
  document.addEventListener("click", click, true);
  document.addEventListener("auxclick", click, true);
  window.addEventListener("scroll", scroll, { passive: true });
  window.addEventListener("pagehide", flush);
  return () => {
    clearInterval(timer);
    document.removeEventListener("visibilitychange", sample);
    document.removeEventListener("click", click, true);
    document.removeEventListener("auxclick", click, true);
    window.removeEventListener("scroll", scroll);
    window.removeEventListener("pagehide", flush);
    flush();
  };
}

/** Called only by resolved PageLifecycle. Language toggles and anchor/query
 * changes stay within the same visit; redirected routes never emit a view. */
export function usePageAnalytics(id: string, redirecting: boolean) {
  const pref = useSyncExternalStore(subscribePreference, getPreference, () => "unset");
  useEffect(() => {
    if (!tracker || pref !== "granted" || redirecting) return;
    if (!isTrackedPage(id)) { tracker.leaveUnknownPage(); return; }
    activePage = id;
    tracker.pageView(id, currentLanguage());
    const dispose = id === "privacy" ? undefined : installSections(id);
    return () => { dispose?.(); if (activePage === id) activePage = undefined; };
  }, [id, pref, redirecting]);
}
