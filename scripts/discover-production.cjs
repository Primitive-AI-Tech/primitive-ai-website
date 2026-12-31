// Sent via SSH on stdin. Only emit the verified directory and entry hash.
const fs = require("node:fs");
const { createHash } = require("node:crypto");
const { execFileSync } = require("node:child_process");

const directory = "/var/www/primitive-ai.com";
const domain = "primitive-ai.com";
const sha256 = bytes => createHash("sha256").update(bytes).digest("hex");

function discover(expectedDirectory, environment) {
  if (expectedDirectory && expectedDirectory !== directory)
    throw new Error("Unexpected production directory");
  const root = directory + "/dist";
  if (environment.realpath(root) !== root || environment.realpath(root + "/index.html") !== root + "/index.html")
    throw new Error("Refusing a redirected production root or index");
  if (!environment.vhost.includes("include /etc/nginx/snippets/primitive-ai-static.conf;") ||
      !environment.snippet.includes("root " + root + ";") ||
      /\bproxy_pass\b/.test(environment.snippet + environment.vhost))
    throw new Error("The Nginx site must serve the static build directly");
  const entry = environment.read(root + "/index.html");
  if (!entry.length) throw new Error("Empty production entry");
  const hash = sha256(entry);
  if (sha256(environment.origin()) !== hash || sha256(environment.public()) !== hash)
    throw new Error("Nginx, public HTTPS and the local entry must match");
  return { directory, hash };
}

if (require.main === module || process.argv[1] === "-") {
  const fetch = (...args) => execFileSync("curl", [
    "-fsS", "--compressed", "--max-time", "20", ...args, "https://" + domain + "/",
  ]);
  const result = discover(process.argv[2], {
    realpath: fs.realpathSync,
    read: fs.readFileSync,
    vhost: fs.readFileSync("/etc/nginx/sites-enabled/primitive-ai.com", "utf8"),
    snippet: fs.readFileSync("/etc/nginx/snippets/primitive-ai-static.conf", "utf8"),
    origin: () => fetch("--resolve", domain + ":443:127.0.0.1"),
    public: () => fetch(),
  });
  console.log(result.directory);
  console.log(result.hash);
}
module.exports = { discover };
