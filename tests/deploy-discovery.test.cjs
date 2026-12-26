const test = require("node:test");
const assert = require("node:assert/strict");
const { discover, previewCommand } = require("../scripts/discover-production.cjs");

const pm = (name, cwd, pid, overrides = {}) => ({ name, pid, pm2_env: {
  pm_cwd: cwd, pm_exec_path: "/usr/bin/npm", status: "online", args: ["run", "preview"], ...overrides,
}});
const deps = (overrides = {}) => ({
  publicHash: () => "production",
  packageJson: () => ({ scripts: { preview: "vite preview" } }),
  rootHash: (cwd) => cwd.includes("primitive-ai") ? "production" : "other",
  processPorts: (pid) => pid === 42 ? [4300] : [3200],
  originHash: (port) => port === 4300 ? "production" : "other",
  log: () => {},
  ...overrides,
});
test("discovers a renamed service on its observed port; ignores unrelated application", () => {
  const result = discover([pm("website-live", "/srv/primitive-ai", 42), pm("prai", "/srv/personal", 43)], {}, deps());
  assert.deepEqual(result, { name: "website-live", cwd: "/srv/primitive-ai", port: 4300, hash: "production" });
});
test("accepts string argument form and explicit preview port when listener metadata is unavailable", () => {
  const rows = [pm("site", "/srv/primitive-ai", 42, { args: "run preview" })];
  const d = deps({ processPorts: () => [], packageJson: () => ({ scripts: { preview: "vite preview --port 4300" } }) });
  assert.equal(discover(rows, {}, d).port, 4300);
});
test("fails closed if public entry matches but local HTTP origin is different", () => {
  assert.throws(() => discover([pm("site", "/srv/primitive-ai", 42)], {}, deps({ originHash: () => "wrong" })), /No online/);
});
test("fails closed for a development or arbitrary process", () => {
  assert.equal(previewCommand(pm("site", "/srv/primitive-ai", 42, { args: "run dev" }), { scripts: { dev: "vite" } }), null);
  assert.equal(previewCommand(pm("site", "/srv/primitive-ai", 42, { args: ["run", "preview", "--", "--outDir", "other"] }), { scripts: { preview: "vite preview" } }), null);
  assert.throws(() => discover([pm("site", "/srv/primitive-ai", 42, { args: "run dev" })], {}, deps()), /No online/);
});
test("fails closed if two candidates match; an explicit name assertion resolves ambiguity", () => {
  const rows = [pm("site-a", "/srv/primitive-ai-a", 42), pm("site-b", "/srv/primitive-ai-b", 42)];
  assert.throws(() => discover(rows, {}, deps()), /Multiple live candidates/);
  assert.equal(discover(rows, { name: "site-b" }, deps()).name, "site-b");
});
test("does not allow a configured port to contradict observed listener ownership", () => {
  assert.throws(() => discover([pm("site", "/srv/primitive-ai", 42)], { port: 4173 }, deps()), /No online/);
});
test("rejects invalid working directories and offline processes", () => {
  assert.throws(() => discover([pm("site", "/srv/primitive-ai/../other", 42), pm("second", "/srv/primitive-ai", 42, { status: "stopped" })], {}, deps()), /No online/);
});
