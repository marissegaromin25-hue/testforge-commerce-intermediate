# Submission Prompts

## Definition of Done Self-Check Before Opening a PR

```text
Before opening a PR against this Playwright TypeScript framework, self-check the current working-tree changes. Read AGENTS.md section 11 and user-stories-and-acceptance-criteria.md's Definition of Done first.

Run: git status && git diff main

For every new/changed test, confirm:
- Clear purpose, correct tags, no hardcoded shared data, factory-built entities.
- Selectors stay inside page objects; API clients used for setup/verification.
- Meaningful assertions; cleanup protected by finally; no sleeps or order dependency.
- npm run typecheck and npm test pass locally.

List anything that fails the checklist as a blocking item before I open the PR.
```

## Prepare Pull Request Summary

```text
Draft a PR summary for the current branch's changes to this Playwright TypeScript framework.

Run: git log main..HEAD and git diff main --stat first, then read the actual diff.

Summary should cover:
- Which story/stories in user-stories-and-acceptance-criteria.md this covers, and which acceptance criteria are now satisfied.
- New framework layers touched (client/contract/factory/fixture/page/business-action) and why.
- Any known gap from AGENTS.md section 8 that this PR fixes, partially fixes, or intentionally leaves open.
- Test plan: exact commands used to verify (npm run typecheck, the relevant --grep/--project commands) and their results.

Keep it factual and short — no marketing language, no restating the diff line-by-line.
```

## Coverage Gap Summary

```text
Compare current test coverage in this framework against user-stories-and-acceptance-criteria.md. Read AGENTS.md's Coverage Map context and grep the tests/ folder for existing tags per story.

For each story (1 through 10):
- List whether API coverage, UI coverage, or both exist, and whether the suggested test titles/tags from the acceptance criteria are present.
- Call out any story with no coverage yet, or with only partial coverage (e.g. happy path only, no negative/validation test).
- Cross-reference AGENTS.md section 8 for gaps already known to be incomplete (e.g. missing order status-update/contract-shape/auth API tests, missing test:reports/test:dashboard scripts).

Output a table: Story | API coverage | UI coverage | Gaps. No prose beyond the table and a one-line takeaway.
```