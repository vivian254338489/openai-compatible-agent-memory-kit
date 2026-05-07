#!/usr/bin/env node

const path = require("node:path");
const {
  addMemory,
  createStore,
  exportMarkdown,
  listMemory,
} = require("./memory-store");

const DEFAULT_DIR = ".agent-memory";
const ALLOWED_TYPES = new Set([
  "endpoint",
  "model-route",
  "preference",
  "compatibility",
  "note",
]);

function printHelp() {
  console.log(`OpenAI-Compatible Agent Memory Kit

Usage:
  node src/cli.js init [--dir .agent-memory]
  node src/cli.js add <type> --title "..." [--base-url "..."] [--model "..."] [--note "..."] [--tag "..."]
  node src/cli.js list [--dir .agent-memory] [--type endpoint]
  node src/cli.js export-md [--dir .agent-memory]

Types:
  endpoint, model-route, preference, compatibility, note

This tool is local-only by default and never requires an API key.`);
}

function parseArgs(argv) {
  const args = { _: [] };

  for (let index = 0; index < argv.length; index += 1) {
    const item = argv[index];

    if (!item.startsWith("--")) {
      args._.push(item);
      continue;
    }

    const eqIndex = item.indexOf("=");
    if (eqIndex !== -1) {
      args[item.slice(2, eqIndex)] = item.slice(eqIndex + 1);
      continue;
    }

    const key = item.slice(2);
    const next = argv[index + 1];
    if (!next || next.startsWith("--")) {
      args[key] = true;
      continue;
    }

    args[key] = next;
    index += 1;
  }

  return args;
}

function resolveMemoryDir(args) {
  return path.resolve(process.cwd(), args.dir || DEFAULT_DIR);
}

function requireValue(args, key) {
  if (!args[key] || args[key] === true) {
    throw new Error(`Missing required --${key} value.`);
  }

  return String(args[key]);
}

function buildTags(args) {
  const rawTags = []
    .concat(args.tag || [])
    .concat(args.tags ? String(args.tags).split(",") : []);

  return rawTags
    .flatMap((tag) => String(tag).split(","))
    .map((tag) => tag.trim())
    .filter(Boolean);
}

function normalizeType(type) {
  const normalized = String(type || "").trim().toLowerCase();
  if (!ALLOWED_TYPES.has(normalized)) {
    throw new Error(
      `Unsupported memory type "${type}". Use one of: ${Array.from(ALLOWED_TYPES).join(", ")}.`
    );
  }

  return normalized;
}

function run(argv) {
  const args = parseArgs(argv);
  const command = args._[0];

  if (!command || args.help || args.h) {
    printHelp();
    return;
  }

  if (command === "init") {
    const store = createStore(resolveMemoryDir(args));
    console.log(`Created local agent memory at ${store.dir}`);
    console.log(`- ${store.jsonlPath}`);
    console.log(`- ${store.markdownPath}`);
    return;
  }

  if (command === "add") {
    const type = normalizeType(args._[1]);
    const dir = resolveMemoryDir(args);
    const record = addMemory(dir, {
      type,
      title: requireValue(args, "title"),
      baseUrl: args["base-url"],
      model: args.model,
      note: args.note,
      tags: buildTags(args),
    });

    console.log(`Saved ${record.type} memory: ${record.title}`);
    if (record.redactions > 0) {
      console.log(`Redacted ${record.redactions} possible secret value(s) before writing.`);
    }
    return;
  }

  if (command === "list") {
    const records = listMemory(resolveMemoryDir(args), {
      type: args.type ? normalizeType(args.type) : undefined,
    });

    if (records.length === 0) {
      console.log("No memory records found.");
      return;
    }

    for (const record of records) {
      const parts = [
        record.createdAt,
        record.type,
        record.title,
        record.model ? `model=${record.model}` : "",
        record.baseUrl ? `base_url=${record.baseUrl}` : "",
      ].filter(Boolean);
      console.log(parts.join(" | "));
    }
    return;
  }

  if (command === "export-md") {
    const markdownPath = exportMarkdown(resolveMemoryDir(args));
    console.log(`Exported Markdown memory to ${markdownPath}`);
    return;
  }

  throw new Error(`Unknown command "${command}". Run with --help for usage.`);
}

if (require.main === module) {
  try {
    run(process.argv.slice(2));
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exitCode = 1;
  }
}

module.exports = {
  parseArgs,
  run,
};
