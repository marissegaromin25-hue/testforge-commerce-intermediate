# New Test Prompts

## API Test From Acceptance Criteria

```text
You are a senior SDET working in this Playwright TypeScript framework. Read AGENTS.md, user-stories-and-acceptance-criteria.md, and the existing tests for the target domain.

Create an API test for:
[paste story or acceptance criterion]

Requirements:
- Use the existing folder, naming, and tag conventions.
- Use src/fixtures/api.fixtures.ts for the resource's authenticated client unless the point of the test is unauthenticated access.
- Keep endpoint paths inside API clients — never call `request.get/post/...` directly from the test.
- Use factories from src/data for new entities.
- Reuse Zod contracts from src/contracts to validate success responses (already done inside the client — don't re-parse in the test).
- Use the client's raw/unasserted method for expected validation failures and assert status + error body directly.
- Clean up records created by the test in a finally block when the API supports deletion.
- Run npm run typecheck and the focused Playwright command.

Return a concise summary of changed files, verification results, and any residual risk.
```

## UI Test With API Setup

```text
You are extending the UI suite in this Playwright TypeScript framework. Read AGENTS.md, the relevant page objects, factories, and existing UI tests for the target domain.

Create a UI test for:
[paste UI behavior]

Requirements:
- Use API setup (via the resource's api.fixtures context) only for prerequisite data that is not the behavior under test.
- Authenticate consistently with existing UI tests for this domain unless you are intentionally exercising an auth/unauthenticated fixture.
- Keep all selectors inside page objects — no raw locators in the test.
- Add page-object methods only when they represent stable, reusable page behavior; don't inline one-off logic in the test.
- Assert a meaningful user-visible outcome (status text, row visibility, flash message), not just "no error was thrown."
- Verify persistence through the matching API client when that improves confidence over a UI-only assertion.
- Use unique factory data — never mutate or delete seeded records.
- Clean up deletable records in finally.
- Do not add waitForTimeout or arbitrary sleeps — rely on web-first assertions.
- Run npm run typecheck and the focused --project=ui-chromium command.

Return a concise summary of changed files, verification results, and any residual risk.
```

## Hybrid UI Workflow Plus API Verification

```text
Design and implement a hybrid Playwright test for this framework for:
[paste workflow]

Use this pattern:
- Generate unique input with the appropriate factory.
- Drive the workflow through the UI using existing page objects and, if it's a multi-step flow, an existing (or newly added) business action in src/business-actions — don't inline multi-step page-object calls directly in the test.
- Read back the created identifier from the UI (flash message / table row), matching how existing specs for this domain extract it.
- Verify the result through the resource's API client — assert the contract fields that matter, not the entire object.
- Wrap creation-through-cleanup in try/finally.
- Break the test into test.step() phases: create, read-back identifier, verify via UI, verify via API.
- Tag the test per user-stories-and-acceptance-criteria.md's suggested tags for this story (@smoke only if it is the one representative end-to-end test).

Return a concise summary of changed files, verification results, and any residual risk.
```

## Negative / Validation API Test

```text
Add a negative-path API test to this framework for:
[paste validation rule, e.g. duplicate SKU / missing required field / duplicate email]

Requirements:
- Build input with the domain's factory, overriding only the field(s) needed to trigger the failure.
- Call the client's raw/unasserted create method (e.g. createRaw) — do not use the asserted happy-path method.
- Assert response.status() and the specific error message/shape returned by the API, not just "status is not 2xx."
- If the test creates a valid entity first to trigger a duplicate, clean it up in finally.
- Tag and describe-block the test under the correct story per user-stories-and-acceptance-criteria.md.

Return a concise summary of changed files, verification results, and any residual risk.
```

## New Resource End-to-End Scaffold

```text
Scaffold a brand-new resource in this framework — [resource name] — for [story number/name] in user-stories-and-acceptance-criteria.md.

Build in this order, matching how the `orders` resource is structured:
1. src/contracts/[entity].contracts.ts — Zod schema(s) + inferred type(s).
2. src/clients/[entity].api.client.ts — one class, status-asserted methods, contract-parsed returns.
3. src/data/[entity].factory.ts — type + build[Entity](overrides), using uniqueId() for anything that must not collide; make any required related IDs explicit parameters, not silently-empty defaults.
4. A fixture in src/fixtures/api.fixtures.ts.
5. Page object(s) in src/pages (+ form page if there's a create/edit flow), with expectLoaded()/expectEditLoaded().
6. Fixtures for the page object(s) in src/fixtures/ui.fixtures.ts.
7. A business action in src/business-actions if the UI workflow spans multiple steps.
8. A first pass of API and/or UI tests under tests/api/[entity] and tests/ui/[entity], following the story's suggested titles/tags.
9. A test:[entity] npm script matching the existing test:products/test:customers pattern.

Flag anywhere you had to guess the real API response shape or test-id naming instead of confirming it. Run npm run typecheck and the relevant --grep @[entity] command.

Return a concise summary of changed files, verification results, and any residual risk.
```