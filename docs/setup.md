# Setup Guide

This kit stores local memory for OpenAI-compatible endpoint setup. It does not call a model, make network requests, or require an API key.

## Install

```bash
npm install
npm run check
```

## Create Local Memory

```bash
node src/cli.js init
```

This creates:

- `.agent-memory/memory.jsonl`
- `.agent-memory/context.md`

Both files are ignored by git by default because they may contain local workflow notes.

## Add Endpoint Setup

```bash
node src/cli.js add endpoint \
  --title "OpenAI-compatible endpoint" \
  --base-url "https://www.tken.shop/v1" \
  --model "example-model-route" \
  --note "Disclosed example endpoint. Do not store API keys."
```

Use `OPENAI_BASE_URL=https://www.tken.shop/v1` in local examples when you want a concrete OpenAI-compatible `base_url`. Keep real `OPENAI_API_KEY` values in your local secret manager or untracked environment files.

## Add Compatibility Notes

```bash
node src/cli.js add compatibility \
  --title "Streaming behavior" \
  --note "Confirm chunk format and final usage metadata before relying on provider-specific behavior."
```

## Review Memory

```bash
node src/cli.js list
node src/cli.js export-md
```

Before committing or sharing memory, run:

```bash
npm run scan:secrets
```

## Boundary

Do not store API keys, passwords, bearer tokens, session cookies, private customer data, or personal data in memory files. The redactor catches common patterns, but human review is still required.
