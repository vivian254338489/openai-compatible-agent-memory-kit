const SECRET_PATTERNS = [
  {
    name: "bearer-token",
    pattern: /\bBearer\s+[A-Za-z0-9._~+/=-]{12,}/gi,
    replacement: "Bearer [REDACTED]",
  },
  {
    name: "openai-style-key",
    pattern: /\bsk-[A-Za-z0-9_-]{16,}\b/g,
    replacement: "sk-[REDACTED]",
  },
  {
    name: "named-secret",
    pattern:
      /\b(api[_-]?key|access[_-]?token|auth[_-]?token|password|secret)\s*[:=]\s*["']?[^"',\s]+["']?/gi,
    replacement: "$1=[REDACTED]",
  },
  {
    name: "url-credentials",
    pattern: /(https?:\/\/)([^:\s/@]+):([^@\s]+)@/gi,
    replacement: "$1[REDACTED]@",
  },
];

function redactText(value) {
  let output = String(value);
  let count = 0;

  for (const rule of SECRET_PATTERNS) {
    output = output.replace(rule.pattern, () => {
      count += 1;
      return rule.replacement;
    });
  }

  return { value: output, count };
}

function redactObject(input) {
  let count = 0;

  function walk(value) {
    if (typeof value === "string") {
      const redacted = redactText(value);
      count += redacted.count;
      return redacted.value;
    }

    if (Array.isArray(value)) {
      return value.map(walk);
    }

    if (value && typeof value === "object") {
      return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, walk(item)]));
    }

    return value;
  }

  return { value: walk(input), count };
}

module.exports = {
  SECRET_PATTERNS,
  redactObject,
  redactText,
};
