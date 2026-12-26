/* Read-only remote preflight. Invoked through SSH as node -; never prints
 * PM2's full JSON, since its environment may contain credentials. */
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { execFileSync } = require("node:child_process");
const domain = "primitive-ai.com";
const safeName = /^[a-zA-Z0-9._-]+$/;
const safeDirectory = /^\/[a-zA-Z0-9._/-]+$/;
const validDirectory = (cwd) => typeof cwd === "string" && safeDirectory.test(cwd) && cwd !== "/" &&
  path.posix.normalize(cwd) === cwd && !cwd.endsWith("/");
const validPort = (port) => Number.isInteger(port) && port > 0 && port <= 65535;
const digest = (data) => crypto.createHash("sha256").update(data).digest("hex");
const argsOf = (value) => Array.isArray(value) ? value.map(String) : typeof value === "string" ? value.split(/\s+/) : [];
const portFrom = (args) => {
  const index = args.indexOf("--port");
  if (index !== -1) return Number(args[index + 1]);
  const inline = args.find((arg) => arg.startsWith("--port="));
  return inline ? Number(inline.slice(7)) : undefined;
};

function previewCommand(row, packageJson) {
  const pm = row.pm2_env || {};
  const args = argsOf(pm.args);
  const executable = path.basename(pm.pm_exec_path || "");
  const scripts = packageJson.scripts || {};
  // npm/pnpm/yarn/bun may be launched via an ecosystem file with a
  // string or array of args. Confirm the actual package script rather
  // than treating a matching process name as proof of the serving mode.
  const run = args.indexOf("run");
  const scriptName = run >= 0 ? args[run + 1] : args[0];
  const script = scriptName && Object.hasOwn(scripts, scriptName) ? String(scripts[scriptName]) : "";
  const vitePreview = /^\s*(?:npx\s+)?vite\s+preview(?:\s|$)/;
  const direct = /^vite(?:\.js)?$/.test(executable) && args.includes("preview");
  const manager = /^(?:npm|npm-cli\.js|pnpm|pnpm\.cjs|yarn|yarn\.js|bun)$/.test(executable);
  if (!direct && !(manager && vitePreview.test(script))) return null;
  // The deployment publishes cwd/dist, not an overridden root or outDir.
  const words = [...args, ...argsOf(script)];
  if (words.some((word) => /^--(?:outDir|config|root)(?:=|$)/.test(word))) return null;
  return { port: portFrom(args) ?? portFrom(argsOf(script)) };
}

function discover(rows, options, deps) {
  const publicHash = deps.publicHash();
  const matches = [];
  const notes = [];
  for (const row of rows) {
    const pm = row.pm2_env || {};
    const name = safeName.test(row.name || "") ? row.name : "[unrecognized name]";
    const status = safeName.test(pm.status || "") ? pm.status : "unknown";
    const cwd = validDirectory(pm.pm_cwd) ? pm.pm_cwd : null;
    const diagnostic = (reason) => notes.push(`${name} [${status}]${cwd ? " " + cwd : ""}: ${reason}`);
    if (status !== "online" || !cwd) { diagnostic("not an online process with a safe working directory"); continue; }
    if (options.name && name !== options.name) { diagnostic("different configured PM2 name"); continue; }
    if (options.cwd && cwd !== options.cwd) { diagnostic("different configured directory"); continue; }
    let rootHash;
    let cmd;
    try {
      rootHash = deps.rootHash(cwd);
      if (rootHash !== publicHash) { diagnostic("dist index does not match the public Primitive AI site"); continue; }
      cmd = previewCommand(row, deps.packageJson(cwd));
      if (!cmd) { diagnostic("matching index, but not a recognized Vite preview command"); continue; }
    } catch { diagnostic("no readable, ordinary dist/index.html and package.json"); continue; }
    const listeners = deps.processPorts(row.pid);
    if (options.port && listeners.length && !listeners.includes(options.port)) {
      diagnostic("configured port is not owned by this PM2 process tree"); continue;
    }
    const ports = options.port ? [options.port] : listeners.length ? listeners : [cmd.port ?? 4173];
    for (const port of Array.from(new Set(ports)).filter(validPort)) {
      try {
        if (deps.originHash(port) === publicHash) {
          matches.push({ name, cwd, port, hash: publicHash });
        } else diagnostic(`port ${port} does not match the public site`);
      } catch { diagnostic(`port ${port} did not return a healthy website`); }
    }
  }
  if (matches.length !== 1) {
    for (const note of notes) deps.log(note);
    for (const match of matches) deps.log(`Matching candidate: ${match.name} at ${match.cwd}, port ${match.port}`);
    throw new Error(matches.length === 0
      ? "No online Vite preview process could be verified against primitive-ai.com. Check the deployment account and actual reverse proxy."
      : "Multiple live candidates match primitive-ai.com. Set PRAI_PM2_NAME, PRAI_APP_DIR or PRAI_APP_PORT to disambiguate.");
  }
  return matches[0];
}

function listenerPorts(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return [];
  try {
    const ps = execFileSync("ps", ["-eo", "pid=,ppid="], { encoding: "utf8" });
    const pairs = ps.trim().split("\n").map((row) => row.trim().split(/\s+/).map(Number));
    const tree = new Set([pid]);
    let previous;
    do {
      previous = tree.size;
      for (const [child, parent] of pairs) if (tree.has(parent)) tree.add(child);
    } while (previous !== tree.size);
    const sockets = execFileSync("ss", ["-H", "-ltnp"], { encoding: "utf8" });
    const ports = new Set();
    for (const line of sockets.split("\n")) {
      const owners = [...line.matchAll(/pid=(\d+)/g)].map((m) => Number(m[1]));
      if (!owners.some((owner) => tree.has(owner))) continue;
      const local = line.trim().split(/\s+/)[3] || "";
      const match = local.match(/:(\d+)$/);
      if (match && validPort(Number(match[1]))) ports.add(Number(match[1]));
    }
    return [...ports];
  } catch { return []; } // On older hosts use the explicit/preview port + content check.
}

function run() {
  const [rawName, rawCwd, rawPort] = process.argv.slice(2);
  const options = {
    name: rawName && rawName !== "auto" ? rawName : undefined,
    cwd: rawCwd && rawCwd !== "auto" ? rawCwd : undefined,
    port: rawPort && rawPort !== "auto" ? Number(rawPort) : undefined,
  };
  if ((options.name && !safeName.test(options.name)) || (options.cwd && !validDirectory(options.cwd)) ||
      (options.port !== undefined && !validPort(options.port))) throw new Error("Invalid deployment assertion");
  const curlHash = (url, args = []) => digest(execFileSync("curl", ["-fsS", "--compressed", "--max-time", "20", ...args, url], {
    maxBuffer: 4 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"],
  }));
  let rows;
  try {
    rows = JSON.parse(execFileSync("pm2", ["jlist"], {
      encoding: "utf8", maxBuffer: 32 * 1024 * 1024,
      stdio: ["ignore", "pipe", "ignore"], env: { ...process.env, NO_COLOR: "1" },
    }));
    if (!Array.isArray(rows)) throw new Error("Not an array");
  } catch { throw new Error("Could not read the deployment account's PM2 process list"); }
  const match = discover(rows, options, {
    publicHash: () => curlHash(`https://${domain}/`),
    packageJson: (cwd) => JSON.parse(fs.readFileSync(path.join(cwd, "package.json"), "utf8")),
    rootHash: (cwd) => {
      const dist = path.join(cwd, "dist");
      const index = path.join(dist, "index.html");
      if (!fs.lstatSync(dist).isDirectory() || !fs.lstatSync(index).isFile()) throw new Error("Unsafe dist path");
      return digest(fs.readFileSync(index));
    },
    processPorts: listenerPorts,
    originHash: (port) => curlHash(`http://127.0.0.1:${port}/`, ["-H", `Host: ${domain}`]),
    log: (line) => console.error(line),
  });
  console.log([match.cwd, match.hash, match.name, match.port].join("\n"));
}
module.exports = { discover, previewCommand, listenerPorts };
if (require.main === module || process.argv[1] === "-") {
  try { run(); }
  catch (err) { console.error("Preflight: " + (err instanceof Error ? err.message : "Discovery failed")); process.exitCode = 1; }
}
