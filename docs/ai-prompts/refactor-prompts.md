# Refactor Prompts

## Reduce Duplication Across Specs

```text
You are cleaning up this Playwright TypeScript framework without changing test behavior or coverage. Read AGENTS.md first.

Scope:
[paste file(s) or folder]

Find and remove duplication:
- Repeated inline setup sequences that should be a shared business action or client/factory method instead of copy-pasted per test.
- Repeated assertion sequences that should become a named helper in src/validations.
- Drifted test titles/tags versus user-stories-and-acceptance-criteria.md's suggested naming.

Do not:
- Rename existing classes/files as a side effect of this refactor (known naming inconsistencies are tracked in AGENTS.md — leave them unless renaming is the explicit task).
- Add new test cases or change assertion behavior.
- Introduce a new abstraction layer outside the existing client/contract/factory/fixture/page/business-action structure.

Run npm run typecheck and re-run every file you touched. Return a concise summary of changed files, verification results, and any residual risk.
```

## Extract Shared Assertion Helper

```text
Multiple tests in this framework repeat the same block of expect() calls for [entity/scenario]. Read AGENTS.md and the existing src/validations/*.asserts.ts files for the established pattern.

Extract a helper:
- Name it expect[Entity]MatchesInput or expectValid[Thing], matching existing naming.
- Take the actual (contract-typed) object and the expected input/factory data as parameters.
- Replace the repeated expect() blocks at each call site with a call to the new helper — don't leave the old inline assertions behind.

Run npm run typecheck and re-run every test file touched. Return a concise summary of changed files, verification results, and any residual risk.
```

## Extract Shared Business Action / Page Object Method

```text
The same multi-step UI sequence for [workflow] is duplicated across [file(s)]. Read AGENTS.md's business-actions and page-object conventions before extracting.

Extract:
- If the duplication is a full user workflow (fill + submit), move it into src/business-actions, named create/cancel/refund[Entity]throughUI to match the existing style.
- If the duplication is page-local behavior (a locator sequence, a text-extraction regex), add it as a method on the relevant page object instead.
- Update every call site to use the extracted method — no partial migration.

Run npm run typecheck and re-run every test file touched. Return a concise summary of changed files, verification results, and any residual risk.
```