# AI Prompts

Ready-to-use prompts for common tasks in this framework. Each one assumes the agent has already read [`AGENTS.md`](../../AGENTS.md) at the repo root — these intentionally don't repeat the full framework conventions inline, they reference it.

| File | Use when |
|---|---|
| [new-test-prompts.md](new-test-prompts.md) | Writing a new API/UI/hybrid test, a negative-path test, or scaffolding a brand-new resource end-to-end |
| [refactor-prompts.md](refactor-prompts.md) | Cleaning up repeated logic across specs/page objects/clients without changing behavior |
| [review-prompts.md](review-prompts.md) | Reviewing a diff/PR — against the Definition of Done, shared-layer changes, or a full pre-merge pass |
| [debugging-prompts.md](debugging-prompts.md) | A test is red locally, in CI, or throwing a Zod parse error, and you need to root-cause it |
| [submission-prompts.md](submission-prompts.md) | Self-checking before opening a PR, drafting the PR summary, or summarizing coverage gaps |

## How to use these

1. Open the file for your task category and pick the matching section.
2. Fill in the bracketed placeholder(s).
3. Paste the filled-in prompt to the agent.

These prompts encode the same conventions as `AGENTS.md` by reference rather than by repetition; if the framework's conventions change, update `AGENTS.md` first and these prompts stay correct without edits.