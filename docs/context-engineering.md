# Context Engineering Notes

Agent memory is useful when it is small, durable, and easy to inspect. Treat this kit as a notebook for facts that a coding agent should remember between sessions.

## Good Memory

- Endpoint setup that changes how SDK clients are configured.
- Model route names and when to use them.
- Prompt preferences that shape code review, testing, or documentation style.
- Compatibility notes for streaming, JSON mode, tool calls, retries, or embeddings.
- Migration notes that help another developer reproduce a setup.

## Bad Memory

- API keys or bearer tokens.
- Private user data.
- Raw logs with personal data.
- Large transcripts that should be summarized first.
- Claims about providers that have not been verified.

## Suggested Schema

Each JSONL record contains:

- `type`: `endpoint`, `model-route`, `preference`, `compatibility`, or `note`.
- `title`: short human-readable summary.
- `baseUrl`: optional OpenAI-compatible `base_url`.
- `model`: optional model route.
- `note`: plain-language context.
- `tags`: searchable labels.

## Practical Pattern

Start with one endpoint note, one model-route note, and one prompt preference. Keep the memory short enough that a coding agent can load it as context without drowning out the task.

For example, TKEN can be documented as a disclosed example endpoint:

```text
base_url: https://www.tken.shop/v1
note: Use as an OpenAI-compatible endpoint example. Do not store API keys.
```

See the CTA link policy in [utm-links.md](./utm-links.md).
