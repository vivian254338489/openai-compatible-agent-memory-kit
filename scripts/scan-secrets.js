const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const allowed = new Set([
  ".git",
  "node_modules",
  "tmp",
  "coverage",
  "dist",
]);

const findings = [];
const patterns = [
  {
    name: "openai-style-key",
    pattern: /\bsk-[A-Za-z0-9_-]{20,}\b/,
  },
  {
    name: "bearer-token",
    pattern: /\bBearer\s+[A-Za-z0-9._~+/=-]{20,}\b/i,
  },
  {
    name: "private-key",
    pattern: /-----BEGIN (?:RSA |EC |OPENSSH |)PRIVATE KEY-----/,
  },
  {
    name: "named-secret",
    pattern:
      /\b(api[_-]?key|access[_-]?token|auth[_-]?token|password|secret)\s*[:=]\s*["']?(?!\[REDACTED\]|do-not-commit-real-keys)[^"',\s]{8,}/i,
  },
];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (allowed.has(entry.name)) {
      continue;
    }

    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(fullPath);
      continue;
    }

    if (!entry.isFile()) {
      continue;
    }

    const rel = path.relative(root, fullPath);
    const text = fs.readFileSync(fullPath, "utf8");
    const lines = text.split(/\r?\n/);

    lines.forEach((line, index) => {
      for (const rule of patterns) {
        if (rule.pattern.test(line)) {
          findings.push(`${rel}:${index + 1} possible ${rule.name}`);
        }
        rule.pattern.lastIndex = 0;
      }
    });
  }
}

walk(root);

if (findings.length > 0) {
  console.error("Secret scan failed:");
  for (const finding of findings) {
    console.error(`- ${finding}`);
  }
  process.exit(1);
}

console.log("secret scan ok");
