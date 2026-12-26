import test from "node:test";
import assert from "node:assert/strict";
import { readFile, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server.js";
import { createServer } from "vite";
import { pageRoutes } from "../src/app/routes.ts";
import { actions, createSectionAccumulator, eventParameters, linkAction, sections, type EventName, type Detail, type TrackedPage } from "../src/features/analytics/model.ts";
import { createTracker } from "../src/features/analytics/tracker.ts";

// The inventory was derived from each real page/component before reconciling it
// with the analytics registry. Keep it independent of model.ts.
const inventory = (await readFile(new URL("../docs/analytics-coverage.md", import.meta.url), "utf8")).split("\n").flatMap(line => {
  const match = /^\| (home|products|services|about|updates|contact|shared) \| (.*?) \| `([\w-]+)` \| (.*?) \| (.*?) \|$/.exec(line);
  return match ? [{ page: match[1], source: match[2], id: match[3], label: match[4], state: match[5] }] : [];
});
const pageFiles = { home: "Index", products: "Products", services: "Services", about: "Company", updates: "Updates", contact: "Contact", privacy: "Privacy" } as const;
const expected = (page: TrackedPage) => page === "privacy" ? [] : inventory.filter(row => row.page === page || row.page === "shared");

// Inspect actual rendered tag bindings. No HTML dependency or network required.
// The same selector policy as the browser hook: semantic sections, data
// attributes, case panels, footer root. Hidden panels still have a marker,
// but only the active case contains its detail markers.
function markerIds(html: string) {
  const ids = new Set<string>();
  for (const tag of html.matchAll(/<([a-z][\w-]*)(\s[^<>]*?)?>/gi)) {
    const [, name, attrs = ""] = tag;
    const explicit = /\bdata-analytics-section="([^"]+)"/.exec(attrs)?.[1];
    const id = /(?:^|\s)id="([^"]+)"/.exec(attrs)?.[1];
    const marker = explicit || (name === "footer" && attrs.includes('class="site-footer"') ? "footer" : id && (name === "section" || (attrs.includes('role="tabpanel"') && attrs.includes("data-panel"))) ? id : undefined);
    if (marker) {
      assert.ok(!ids.has(marker), "duplicate rendered section marker " + marker);
      ids.add(marker);
    }
  }
  return ids;
}

test("independent audit covers every canonical route and registered section with a readable label", () => {
  assert.deepEqual(Object.keys(pageFiles).sort(), pageRoutes.map(page => page.id).sort());
  for (const page of pageRoutes) {
    const rows = expected(page.id);
    assert.equal(new Set(rows.map(row => row.id)).size, rows.length, page.id + " duplicate inventory entry");
    assert.deepEqual(Object.keys(sections[page.id]).sort(), rows.map(row => row.id).sort(), page.path);
    for (const row of rows) {
      assert.equal(sections[page.id][row.id], row.label);
      assert.ok(eventParameters(page.id, "en", "section_view", { section: row.id }).section_name);
      assert.ok(String(eventParameters(page.id, "en", "section_view", { section: row.id }).section_name).length <= 100);
    }
  }
});

test("every route and every product case renders all audited section markers and registered explicit actions", async () => {
  const cacheDir = await mkdtemp(join(tmpdir(), "prai-analytics-coverage-"));
  const server = await createServer({
    cacheDir, configFile: false, server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
    resolve: { alias: { "@": resolve("src") } },
    esbuild: { jsx: "automatic" },
  });
  try {
    const { default: i18n } = await server.ssrLoadModule("/src/i18n/index.ts");
    const { loadCopy } = await server.ssrLoadModule("/src/i18n/marketing.ts");
    const { default: Layout } = await server.ssrLoadModule("/src/components/Layout.tsx");
    const { cases } = await server.ssrLoadModule("/src/features/products/application-cases.ts");
    await loadCopy("en");
    await i18n.changeLanguage("en");
    for (const page of pageRoutes) {
      const { default: Page } = await server.ssrLoadModule("/src/pages/" + pageFiles[page.id] + ".tsx");
      const locations = page.id === "products" ? cases.map((item: { id: string }) => page.path + "#" + item.id) : [page.path];
      const markers = new Set<string>();
      for (const location of locations) {
        const html = renderToStaticMarkup(createElement(StaticRouter, { location }, createElement(Layout, { children: createElement(Page) })));
        const actual = markerIds(html);
        assert.ok(html.includes('href="/privacy#analytics"'), "footer should link to the analytics notice");
        assert.doesNotMatch(html, /analytics-consent|analytics-settings/);
        if (page.id === "privacy") {
          assert.match(html, /Google Analytics 4 runs by default/);
          assert.match(html, /policies.google.com\/technologies\/partner-sites/);
        }
        assert.ok(html.includes('data-analytics-action="open-navigation"'), "mobile menu trigger missing");
        assert.ok(html.includes('data-analytics-action="open-language-menu"'), "language menu trigger missing");
        if (page.id === "home") assert.ok(html.includes('data-analytics-action="section:home:problem"'));
        if (page.id === "contact") assert.ok(html.includes('data-analytics-action="toggle-context"'));
        actual.forEach(id => markers.add(id));
        for (const [, action] of html.matchAll(/data-analytics-action="([^"]+)"/g)) assert.ok(Object.hasOwn(actions, action), "unknown explicit action " + action);
        if (page.id === "products") {
          const selected = location.split("#")[1];
          assert.ok(actual.has(selected + "-brief"), "selected case did not render " + selected);
          for (const item of cases) if (item.id !== selected) assert.ok(!actual.has(item.id + "-brief"), "inactive case detail rendered " + item.id);
        }
      }
      if (page.id === "privacy") continue; // Layout intentionally shared; no listener installed.
      const rows = expected(page.id).filter(row => !row.state.startsWith("conditional:") && row.id !== "navigation");
      for (const row of rows) assert.ok(markers.has(row.id), page.id + " missing rendered marker " + row.id);
      // No stray explicit marker can silently fail due to a typo or stale registration.
      for (const id of markers) assert.ok(Object.hasOwn(sections[page.id], id), page.id + " unknown section marker " + id);
    }
    const contact = await readFile(new URL("../src/features/contact/ContactInquiryForm.tsx", import.meta.url), "utf8");
    for (const row of expected("contact").filter(row => row.state.startsWith("conditional:"))) {
      assert.ok(contact.includes('data-analytics-section="' + row.id + '"'), "missing conditional binding " + row.id);
    }
  } finally {
    await server.close();
    await rm(cacheDir, { recursive: true, force: true });
  }
});

test("all inventoried visibility areas emit unique readable view and incremental engagement using mock tag transport", () => {
  const target = { location: { origin: "https://primitive-ai.com", hostname: "primitive-ai.com" }, dataLayer: [] as unknown[] };
  const doc = { referrer: "", cookie: "", head: { appendChild: () => {} }, createElement: () => ({}) };
  const tag = createTracker("G-TEST123456", target as unknown as Window, doc as unknown as Document);
  for (const page of pageRoutes) {
    tag.pageView(page.id, "en");
    for (const row of expected(page.id).filter(row => row.id !== "navigation")) {
      const emitted: [EventName, Detail][] = [];
      const tracker = createSectionAccumulator((name, detail) => { emitted.push([name, detail]); tag.detail(page.id, "en", name, detail); });
      for (let step = 0; step < 5; step++) tracker.sample(new Set([row.id]), 250);
      tracker.sample(new Set(), 250);
      assert.deepEqual(emitted, [["section_view", { section: row.id }], ["section_engagement", { section: row.id, milliseconds: 1000 }]]);
      const events = target.dataLayer.map(entry => Array.from(entry as ArrayLike<unknown>)).filter(e => e[0] === "event").slice(-2);
      assert.equal((events[0][2] as Record<string, unknown>).section_name, eventParameters(page.id, "en", "section_view", { section: row.id }).section_name);
      assert.equal((events[1][2] as Record<string, unknown>).section_visible_seconds, 1);
    }
  }
  assert.equal(linkAction("/products#company-profile", "https://primitive-ai.com"), "section:products:company-profile");
});
