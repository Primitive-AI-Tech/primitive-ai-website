import test from "node:test";
import assert from "node:assert/strict";
import { analyticsConfig, eventParameters, linkAction, safeReferrer, createSectionAccumulator, qualifies, crossedDepths, sections, type EventName, type Detail } from "../src/features/analytics/model.ts";
import { createTracker } from "../src/features/analytics/tracker.ts";

test("production configuration is scoped to the company sites and validates the public ID", () => {
  for (const host of ["primitive-ai.com", "www.primitive-ai.com", "prai.tech", "www.prai.tech"]) {
    assert.equal(analyticsConfig(true, host, "G-TEST123456"), "G-TEST123456");
  }
  assert.equal(analyticsConfig(false, "primitive-ai.com", "G-TEST123456"), undefined);
  assert.equal(analyticsConfig(true, "localhost", "G-TEST123456"), undefined);
  assert.equal(analyticsConfig(true, "primitive-ai.com.evil.test", "G-TEST123456"), undefined);
  assert.equal(analyticsConfig(true, "primitive-ai.com", "secret"), undefined);
  assert.equal(analyticsConfig(true, "primitive-ai.com", ""), undefined);
});

test("privacy-safe allowlisted destinations and understandable labels", () => {
  const origin = "https://primitive-ai.com/";
  assert.equal(linkAction("/contact?intent=pricing&email=private@example.test#private", origin), "pricing");
  assert.equal(linkAction("mailto:private@example.test?body=sensitive", origin), "email");
  assert.equal(linkAction("tel:+123456789", origin), "phone");
  assert.equal(linkAction("https://www.linkedin.com/path/private?token=123", origin), "linkedin");
  assert.equal(linkAction("https://private.example.test/a", origin), undefined);
  assert.equal(linkAction("/products#product-applications", origin), "section:products:applications");
  assert.equal(linkAction("/private/path", origin), undefined);
  assert.equal(safeReferrer("https://example.test/private/path?email=x"), "https://example.test/");
  const params = eventParameters("home", "vi", "section_engagement", { section: "pricing", milliseconds: 1250 });
  assert.equal(params.section_name, "Home — Pricing");
  assert.equal(params.activity_name, "Time spent viewing section");
  assert.equal(params.language_name, "Vietnamese");
  assert.equal(params.section_visible_seconds, 1.25);
  const unsafe = eventParameters("contact", "en", "section_click", { section: "private@example.test", action: "private@example.test" });
  assert.equal(unsafe.section_name, undefined);
  assert.equal(unsafe.interaction_name, undefined);
  assert.equal(Object.keys(sections.privacy).length, 0);
});
test("one section view, sustained foreground exposure and incremental dwell", () => {
  const events: [EventName, Detail][] = [];
  const accumulator = createSectionAccumulator((name, detail) => events.push([name, detail]));
  const yes = new Set(["pricing"]); const no = new Set<string>();
  accumulator.sample(yes, 250); accumulator.sample(no, 250);
  assert.equal(events.length, 0);
  for (let i = 0; i < 5; i++) accumulator.sample(yes, 250);
  accumulator.sample(no, 250);
  assert.deepEqual(events, [["section_view", { section: "pricing" }], ["section_engagement", { section: "pricing", milliseconds: 1000 }]]);
  accumulator.sample(yes, 250);
  accumulator.sample(yes, 100_000); // bounded after a suspension
  accumulator.sample(yes, 500); accumulator.flush(); accumulator.flush();
  assert.equal(events.filter(([name]) => name === "section_view").length, 1);
  assert.equal(events.filter(([name]) => name === "section_engagement").length, 2);
  assert.equal(events[2][1].milliseconds, 1000);
});
test("tall mobile sections qualify and scroll thresholds are emitted once", () => {
  assert.equal(qualifies({ top: -500, bottom: 1500, left: 0, right: 375, height: 2000, width: 375 }, 375, 800), true);
  const seen = new Set<number>();
  assert.deepEqual(crossedDepths(0, 0, seen), []);
  assert.deepEqual(crossedDepths(750, 1000, seen), [25, 50, 75]);
  assert.deepEqual(crossedDepths(800, 1000, seen), []);
  assert.deepEqual(crossedDepths(999, 1000, seen), [90, 100]);
});

test("GA4 starts on the first page view, with advertising features disabled", () => {
  const scripts: { src: string }[] = [];
  const target = {
    location: { origin: "https://primitive-ai.com" },
    get localStorage() { assert.fail("analytics should not access saved preferences"); },
    dataLayer: [] as ArrayLike<unknown>[],
  };
  const doc = { referrer: "", head: { appendChild: (element: { src: string }) => scripts.push(element) }, createElement: () => ({}) };
  const tracker = createTracker("G-TEST123456", target as unknown as Window, doc as unknown as Document);
  tracker.detail("home", "en", "section_view", { section: "intro" });
  assert.equal(target.dataLayer.length, 0);
  tracker.pageView("privacy", "vi");
  assert.equal(scripts.length, 1);
  assert.equal(scripts[0].src, "https://www.googletagmanager.com/gtag/js?id=G-TEST123456");
  const commands = target.dataLayer.map(entry => Array.from(entry));
  // Startup can send a page view before a destination-specific config takes effect.
  assert.deepEqual(commands.map(([name]) => name), ["consent", "set", "js", "config", "event"]);
  assert.deepEqual(commands.find(([name]) => name === "consent"), ["consent", "default", {
    analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied",
  }]);
  const config = commands.find(([name]) => name === "config")?.[2] as Record<string, boolean>;
  assert.deepEqual(commands[1][1], config);
  assert.equal((commands[1][1] as Record<string, string>).page_location, "https://primitive-ai.com/privacy");
  assert.equal(config.allow_google_signals, false);
  assert.equal(config.allow_ad_personalization_signals, false);
  assert.equal(config.send_page_view, false);
  assert.equal(commands.at(-1)?.[1], "page_view");
});

test("page views are deduplicated and a route flush retains the previous page context", () => {
  const scripts: unknown[] = [];
  const target = { location: { origin: "https://primitive-ai.com", hostname: "primitive-ai.com" }, dataLayer: [] as unknown[] };
  const doc = { referrer: "https://example.test/path?token=secret", cookie: "", head: { appendChild: (element: unknown) => scripts.push(element) }, createElement: () => ({}) };
  const tracker = createTracker("G-TEST123456", target as unknown as Window, doc as unknown as Document);
  const events = () => target.dataLayer.map(entry => Array.from(entry as ArrayLike<unknown>)).filter(command => command[0] === "event");
  tracker.pageView("home", "en"); tracker.pageView("home", "vi");
  assert.equal(scripts.length, 1); assert.equal(events().length, 1);
  assert.equal((events()[0][2] as Record<string, string>).page_location, "https://primitive-ai.com/");
  tracker.pageView("products", "ja");
  tracker.detail("home", "en", "section_engagement", { section: "pricing", milliseconds: 1000 });
  assert.equal((events()[2][2] as Record<string, string>).page_location, "https://primitive-ai.com/");
  tracker.leaveUnknownPage();
  tracker.detail("products", "en", "section_click", { section: "applications" });
  assert.equal(events().length, 3);
  tracker.pageView("products", "en");
  assert.equal(events().length, 4); assert.equal(scripts.length, 1);
});

test("overflow clipping prevents section views for content outside its scroll container", () => {
  const rect = { top: 100, bottom: 300, left: 30, right: 330, width: 300, height: 200 };
  assert.equal(qualifies(rect, 375, 800), true);
  assert.equal(qualifies(rect, 375, 800, { top: 0, bottom: 175, left: 0, right: 375 }), false);
  assert.equal(qualifies(rect, 375, 800, { top: 0, bottom: 220, left: 0, right: 375 }), true);
  assert.equal(qualifies(rect, 375, 800, { top: 0, bottom: 800, left: 200, right: 375 }), false);
});
