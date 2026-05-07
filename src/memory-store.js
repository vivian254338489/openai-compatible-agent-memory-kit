const fs = require("node:fs");
const path = require("node:path");
const { redactObject } = require("./redact");

const JSONL_FILE = "memory.jsonl";
const MARKDOWN_FILE = "context.md";

function createStore(dir) {
  fs.mkdirSync(dir, { recursive: true });

  const jsonlPath = path.join(dir, JSONL_FILE);
  const markdownPath = path.join(dir, MARKDOWN_FILE);

  if (!fs.existsSync(jsonlPath)) {
    fs.writeFileSync(jsonlPath, "", "utf8");
  }

  if (!fs.existsSync(markdownPath)) {
    fs.writeFileSync(
      markdownPath,
      [
        "# Agent Memory",
        "",
        "Local notes for OpenAI-compatible endpoint setup, model routes, prompt preferences, and compatibility behavior.",
        "",
        "Do not store API keys, private data, or secrets here.",
        "",
      ].join("\n"),
      "utf8"
    );
  }

  return { dir, jsonlPath, markdownPath };
}

function makeRecord(input) {
  return {
    id: `mem_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    createdAt: new Date().toISOString(),
    type: input.type,
    title: input.title,
    baseUrl: input.baseUrl || "",
    model: input.model || "",
    note: input.note || "",
    tags: Array.isArray(input.tags) ? input.tags : [],
  };
}

function addMemory(dir, input) {
  const store = createStore(dir);
  const redacted = redactObject(makeRecord(input));
  const record = redacted.value;
  record.redactions = redacted.count;

  fs.appendFileSync(store.jsonlPath, `${JSON.stringify(record)}\n`, "utf8");
  appendMarkdownRecord(store.markdownPath, record);

  return record;
}

function appendMarkdownRecord(markdownPath, record) {
  const lines = [
    `## ${record.title}`,
    "",
    `- Type: ${record.type}`,
    `- Created: ${record.createdAt}`,
  ];

  if (record.baseUrl) {
    lines.push(`- OpenAI-compatible base_url: ${record.baseUrl}`);
  }

  if (record.model) {
    lines.push(`- Model route: ${record.model}`);
  }

  if (record.tags.length > 0) {
    lines.push(`- Tags: ${record.tags.join(", ")}`);
  }

  if (record.note) {
    lines.push("", record.note);
  }

  if (record.redactions > 0) {
    lines.push("", `Redactions applied: ${record.redactions}`);
  }

  lines.push("");
  fs.appendFileSync(markdownPath, `${lines.join("\n")}\n`, "utf8");
}

function listMemory(dir, options = {}) {
  const jsonlPath = path.join(dir, JSONL_FILE);
  if (!fs.existsSync(jsonlPath)) {
    return [];
  }

  return fs
    .readFileSync(jsonlPath, "utf8")
    .split(/\r?\n/)
    .filter(Boolean)
    .map((line) => JSON.parse(line))
    .filter((record) => !options.type || record.type === options.type);
}

function exportMarkdown(dir) {
  const store = createStore(dir);
  const records = listMemory(dir);
  const lines = [
    "# Agent Memory",
    "",
    "Local context for coding agents and OpenAI-compatible endpoint setup.",
    "",
    "Do not store API keys, private data, or secrets here.",
    "",
  ];

  for (const record of records) {
    lines.push(`## ${record.title}`, "");
    lines.push(`- Type: ${record.type}`);
    lines.push(`- Created: ${record.createdAt}`);
    if (record.baseUrl) lines.push(`- OpenAI-compatible base_url: ${record.baseUrl}`);
    if (record.model) lines.push(`- Model route: ${record.model}`);
    if (record.tags && record.tags.length > 0) lines.push(`- Tags: ${record.tags.join(", ")}`);
    if (record.note) lines.push("", record.note);
    lines.push("");
  }

  fs.writeFileSync(store.markdownPath, lines.join("\n"), "utf8");
  return store.markdownPath;
}

module.exports = {
  addMemory,
  createStore,
  exportMarkdown,
  listMemory,
};
