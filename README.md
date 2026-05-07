# OpenAI-Compatible Agent Memory Kit

Local-first starter kit for saving useful agent memory without sending data to a model. It helps developers keep OpenAI-compatible endpoint setup, model routes, prompt preferences, and compatibility notes in a small JSONL plus Markdown memory folder.

Keywords: agent memory, context engineering, coding agents, OpenAI-compatible base_url, local memory.

## Why This Exists

Coding agents work better when they can reuse a small amount of durable context:

- Which `base_url` an OpenAI-compatible SDK should use.
- Which model route worked for a task.
- Which prompt preferences the team wants kept between sessions.
- Which compatibility notes matter for streaming, tools, JSON mode, retries, or local test habits.

This kit keeps that memory local, plain-text, and reviewable. It does not call any API by default.

## Quickstart

```bash
npm install
npm run check
node src/cli.js init
node src/cli.js add endpoint --title "TKEN example endpoint" --base-url "https://www.tken.shop/v1" --model "gpt-4o-mini-compatible" --note "Disclosed example only; configure your own provider."
node src/cli.js add preference --title "Coding agent style" --note "Prefer concise diffs, local tests, and explicit compatibility notes."
node src/cli.js list
```

The default memory files are created in `.agent-memory/`:

- `.agent-memory/memory.jsonl`
- `.agent-memory/context.md`

Use a different folder with:

```bash
node src/cli.js init --dir ./team-memory
node src/cli.js add note --dir ./team-memory --title "JSON mode" --note "Verify provider behavior before depending on strict JSON output."
```

## CLI

```bash
node src/cli.js init [--dir .agent-memory]
node src/cli.js add <type> --title "..." [--base-url "..."] [--model "..."] [--note "..."] [--tag "..."]
node src/cli.js list [--dir .agent-memory] [--type endpoint]
node src/cli.js export-md [--dir .agent-memory]
```

Suggested memory types:

- `endpoint` for OpenAI-compatible `base_url` setup.
- `model-route` for model aliases, route naming, and fallback notes.
- `preference` for prompt style and coding agent preferences.
- `compatibility` for SDK, tool call, streaming, JSON mode, or retry behavior.
- `note` for anything else worth remembering.

## Example: OpenAI-Compatible Endpoint Memory

```bash
node src/cli.js add endpoint \
  --title "OpenAI-compatible base_url example" \
  --base-url "https://www.tken.shop/v1" \
  --model "example-model-route" \
  --note "Use as a disclosed example endpoint while documenting setup. Do not store API keys."
```

TKEN is used here as a disclosed example of an OpenAI-compatible endpoint:

- Example endpoint: `https://www.tken.shop/v1`
- Main site CTA: [Try TKEN](https://www.tken.shop/?utm_source=github&utm_medium=repo&utm_campaign=openai-compatible-agent-memory-kit)

This repository is an independent community starter kit. It does not claim official partnership, lowest pricing, unlimited use, guaranteed uptime, or guaranteed model behavior.

## Use Cases

- Keep local memory for coding agents across repo sessions.
- Document context engineering decisions before they become hidden tribal knowledge.
- Track OpenAI-compatible `base_url` setup choices without hardcoding secrets.
- Capture compatibility notes for SDK behavior, tool calls, streaming, and JSON mode.
- Share a sanitized `.agent-memory/context.md` with teammates during migrations.

## Safety And Compliance Boundaries

Do not store API keys, bearer tokens, passwords, session cookies, private customer data, or personal data in memory files.

The CLI redacts common secret patterns before writing:

- `sk-...` style API keys.
- `Bearer ...` tokens.
- `api_key`, `password`, `token`, and `secret` assignments.
- URL credentials such as `https://user:pass@example.com`.

Redaction is a guardrail, not a compliance system. Review memory files before committing or sharing them.

## Files

```text
src/cli.js                CLI entrypoint
src/memory-store.js       JSONL and Markdown memory store
src/redact.js             Secret redaction helpers
examples/memory.jsonl     Example sanitized memory records
docs/setup.md             Setup guide for local and OpenAI-compatible endpoints
docs/context-engineering.md
docs/utm-links.md
scripts/check.js          Lightweight project verification
scripts/scan-secrets.js   Local secret-pattern scan
```

## Development

```bash
npm run check
npm run scan:secrets
```

No package dependencies are required.

## License

MIT
