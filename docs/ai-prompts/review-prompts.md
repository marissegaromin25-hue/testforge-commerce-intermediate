# Review Prompts

## Review New Test Against Definition of Done

```text
Review this diff against the Definition of Done for this Playwright TypeScript framework. Read AGENTS.md section 11 and user-stories-and-acceptance-criteria.md's Definition of Done first.

Diff / files to review:
[paste diff or file list]

Check each of these and flag violations by file:line:
- Clear single purpose per test.
- Correct tags (@api/@ui + area tag, @smoke only for the one representative happy path).
- No hardcoded shared/seeded data used as the subject of mutation or deletion.
- New entities built via a data factory, not inline literals.
- No raw locators in tests — all element access via page objects.
- Meaningful assertions (contract fields, status codes, specific error text), not just "no error thrown."
- Created data cleaned up in finally, unless the resource has no delete endpoint (must be stated).
- No sleeps, no execution-order dependency.
- No new naming variant introduced outside what AGENTS.md section 4 documents.
- npm run typecheck passes.

Output a pass/fail line per item that applies, then a short list of required changes (file:line — issue — fix). No general narrative.
```

## Review Page Object / Fixture Changes

```text
Review changes to shared framework layers (page objects, fixtures, clients, contracts) in this diff. Read AGENTS.md sections 3 and 5 first.

Diff / files to review:
[paste diff or file list]

Check:
- Locators remain readonly fields built in the constructor — none added inline in a method.
- New fixtures follow the existing new-context / login-if-protected / use() / dispose() shape.
- New page-object fixtures call expectLoaded() (or expectEditLoaded()) before use().
- Contract changes are backward compatible with existing tests, or every affected test/client is updated in the same diff.
- Business actions stay UI-only (no expect() calls) and page-object-only (no raw locators).

Output a pass/fail line per item, then required changes as file:line — issue — fix.
```

## Pre-Merge Full Diff Review

```text
Do a pre-merge review of the full working-tree diff for this Playwright TypeScript framework. Read AGENTS.md in full first.

Run: git diff main

Confirm:
- Every new/changed test passes the Definition of Done checklist (AGENTS.md section 11).
- npm run typecheck and npm test both pass.
- No stray .only or .skip left in any spec.
- Any known gap touched by this diff (AGENTS.md section 8) is either fixed or explicitly still open — not silently worsened.
- New files match the naming conventions in AGENTS.md section 4, or explicitly note any deviation and why.

Return a merge/no-merge recommendation with the specific blocking issues, if any.
```
