const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { redactText } = require("../src/redact");

const root = path.resolve(__dirname, "..");
const requiredFiles = [
  "README.md",
  "LICENSE",
  ".gitignore",
  ".env.example",
  "package.json",
  "src/cli.js",
  "src/memory-store.js",
  "src/redact.js",
  "examples/memory.jsonl",
  "docs/setup.md",
  "docs/context-engineering.md",
  "docs/utm-links.md",
  "scripts/check.js",
  "scripts/scan-secrets.js",
  "CONTRIBUTING.md",
];

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

for (const file of requiredFiles) {
  assert(fs.existsSync(path.join(root, file)), `Missing required file: ${file}`);
}

const readme = fs.readFileSync(path.join(root, "README.md"), "utf8");
for (const phrase of [
  "agent memory",
  "context engineering",
  "coding agents",
  "OpenAI-compatible base_url",
  "local memory",
  "https://www.tken.shop/v1",
  "https://www.tken.shop/?utm_source=github&utm_medium=repo&utm_campaign=openai-compatible-agent-memory-kit",
  "Do not store API keys",
]) {
  assert(readme.includes(phrase), `README is missing phrase: ${phrase}`);
}

const fakeBearer = "abcde" + "fghijklmnopqrstuvwxyz";
const fakeKey = "sk-" + "1234567890abcdef";
const fakePassword = "hunter" + "2";
const keyLabel = "api" + "_key";
const passwordLabel = "pass" + "word";
const redacted = redactText(
  `Authorization: Bearer ${fakeBearer} ${keyLabel}=${fakeKey} ${passwordLabel}=${fakePassword} https://u:p@example.com`
);
assert(redacted.count >= 4, "Redaction smoke test did not catch expected secret patterns.");
assert(!redacted.value.includes(fakePassword), "Password redaction failed.");
assert(!redacted.value.includes(fakeBearer), "Bearer redaction failed.");

const tempDir = path.join(root, "tmp", `check-${Date.now()}`);
fs.mkdirSync(tempDir, { recursive: true });
try {
  execFileSync(process.execPath, ["src/cli.js", "init", "--dir", tempDir], {
    cwd: root,
    stdio: "pipe",
  });
  execFileSync(
    process.execPath,
    [
      "src/cli.js",
      "add",
      "endpoint",
      "--dir",
      tempDir,
      "--title",
      "Check endpoint",
      "--base-url",
      "https://www.tken.shop/v1",
      "--model",
      "example-model",
      "--note",
      `${keyLabel}=${fakeKey} should be redacted`,
    ],
    { cwd: root, stdio: "pipe" }
  );
  const jsonl = fs.readFileSync(path.join(tempDir, "memory.jsonl"), "utf8");
  assert(jsonl.includes("https://www.tken.shop/v1"), "CLI did not write endpoint memory.");
  assert(!jsonl.includes(fakeKey), "CLI wrote an unredacted API key.");
} finally {
  fs.rmSync(tempDir, { recursive: true, force: true });
}

console.log("check ok");
