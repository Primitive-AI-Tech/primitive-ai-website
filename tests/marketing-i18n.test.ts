import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

test("marketing resources share the existing language state and preserve sentence fallbacks", async () => {
  const cacheDir = await mkdtemp(join(tmpdir(), "prai-i18n-test-"));
  const server = await createServer({
    cacheDir,
    configFile: false,
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  });
  try {
    const { default: i18n } = await server.ssrLoadModule("/src/i18n/index.ts");
    const { loadCopy } = await server.ssrLoadModule("/src/i18n/marketing.ts");
    let additions = 0;
    i18n.store.on("added", (_language: string, namespace: string) => {
      if (namespace === "marketing") additions++;
    });
    for (const language of ["vi", "ja", "zh", "ko"]) {
      await loadCopy(language);
      await i18n.changeLanguage(language);
      assert.equal(i18n.language, language);
      assert.ok(i18n.hasResourceBundle(language, "common"));
      const dictionary = i18n.getResourceBundle(language, "marketing");
      assert.ok(Object.keys(dictionary).length > 100);
      const copy = i18n.getFixedT(language, "marketing");
      const key = "Connected intelligence.";
      assert.equal(
        copy(key, {
          keySeparator: false,
          nsSeparator: false,
          defaultValue: key,
        }),
        dictionary[key],
      );
      const missing = "An untranslated sentence: keep its punctuation.";
      assert.equal(
        copy(missing, {
          keySeparator: false,
          nsSeparator: false,
          defaultValue: missing,
        }),
        missing,
      );
      const englishDefaults = {
        "home.hero.headline": "Put AI to <em>work</em> across your <em>organization.</em>",
        "products.applications.yourUseCase": "Your use case",
        "products.warehouse.countedQuantity": "Count",
        "invitation.headline": "The next advantage is how your organization works.",
        "policy.personal-data.title": "Information we handle",
        "policy.analytics.title": "Website analytics",
        "policy.analytics.googleData": "How Google uses data from partner sites",
      };
      for (const [message, fallback] of Object.entries(englishDefaults)) {
        const translation = copy(message, { keySeparator: false, nsSeparator: false, defaultValue: fallback });
        assert.equal(translation, dictionary[message], `${language} has a contextual translation for ${message}`);
        assert.notEqual(translation, fallback);
      }
      for (const key of ["measurement", "data", "inquiries", "settings"]) {
        assert.ok(dictionary[`policy.analytics.${key}`]?.trim(), `${language} is missing analytics copy for ${key}`);
      }
      assert.equal(dictionary["policy.analytics.choices"], undefined);
      assert.equal(dictionary["analytics.settings"], undefined);
      assert.equal(dictionary["home.hero.headline"].match(/<em>[^<]+<\/em>/g)?.length, 2);
      const before = additions;
      await loadCopy(language);
      assert.equal(
        additions,
        before,
        "already loaded dictionaries are not added a second time",
      );
    }
    assert.equal(
      additions,
      4,
      "resource additions notify React's shared store binding",
    );
    await loadCopy("en");
    await i18n.changeLanguage("en");
    assert.equal(
      i18n.getFixedT("en", "marketing")("Talk to our team", {
        defaultValue: "Talk to our team",
      }),
      "Talk to our team",
    );
  } finally {
    await server.close();
    await rm(cacheDir, { recursive: true, force: true });
  }
});
