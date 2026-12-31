const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { discover } = require("../scripts/discover-production.cjs");

const dir = "/var/www/primitive-ai.com";
const entry = () => Buffer.from("current entry");
const env = {
  realpath: file => file,
  snippet: fs.readFileSync(path.join(__dirname, "../hosting/primitive-ai-static.conf"), "utf8"),
  vhost: "include /etc/nginx/snippets/primitive-ai-static.conf;",
  read: entry, public: entry, origin: entry,
};

test("static preflight checks the document root and both HTTPS responses", () => {
  assert.equal(discover(dir, env).directory, dir);
  assert.match(discover(undefined, env).hash, /^[0-9a-f]{64}$/);
});
test("rejects a different deployment directory", () => {
  assert.throws(() => discover("/srv/other-site", env), /directory/);
});
test("rejects symlinks to other roots and entry files", () => {
  for (const file of [dir + "/dist", dir + "/dist/index.html"])
    assert.throws(() => discover(dir, { ...env, realpath: p => p === file ? "/other" : p }), /redirected/);
});
test("rejects an active preview proxy or unrelated site configuration", () => {
  for (const changes of [{ vhost: "" }, { vhost: env.vhost + "\nproxy_pass http://localhost;" }, { snippet: "root /srv/other;" }])
    assert.throws(() => discover(dir, { ...env, ...changes }), /Nginx site/);
});
test("rejects an empty entry file", () => {
  assert.throws(() => discover(dir, { ...env, read: () => Buffer.alloc(0) }), /Empty/);
});
for (const target of ["origin", "public"]) {
  test("rejects a different entry at the " + target + " endpoint", () => {
    assert.throws(() => discover(dir, { ...env, [target]: () => Buffer.from("different") }), /must match/);
  });
}
