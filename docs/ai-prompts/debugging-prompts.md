# Debugging Prompts

## Diagnose a Failing Test Locally

```text
A test is failing locally in this Playwright TypeScript framework. Read AGENTS.md section 10 (Debugging Failures) and section 8 (Known Gaps) first — several current failure modes are already documented there.

Failing test: [file path]
Test title / -g filter: [title fragment]
Error output:
[paste full error/stack trace verbatim]

Investigate in order:
1. npm run typecheck — rule out a compile error in a shared file this test imports.
2. Reproduce in isolation: npx playwright test [file] -g "[title]" --project=[api|ui-chromium]
3. For UI failures, open the trace (npx playwright show-trace test-results/.../trace.zip) and check expectLoaded() failures, stale .auth/user.json (rerun --project=setup), and locator/test-id mismatches.
4. For a ZodError, treat it as contract/API drift — compare the raw response body against src/contracts, not a flaky-test guess.
5. For "already exists" or unexpected row counts, check for leftover Automation-prefixed data from a prior run's incomplete cleanup.

Do not fix the failure with a sleep/waitForTimeout or by raising workers above 1 — both are explicitly disallowed by this framework's conventions.

Report the root cause, the responsible file/line, and the minimal fix, distinguishing "test is wrong" vs "shared layer is wrong" vs "known gap already tracked in AGENTS.md section 8."
```

## Diagnose a CI-Only Failure

```text
A test passes locally but fails in CI for this Playwright TypeScript framework. Read AGENTS.md section 10 first.

CI run / failing job: [link or paste log]

Check:
- forbidOnly is true on CI — search the touched spec(s) for a stray .only.
- CI secrets (BASE_URL, API_BASE_URL, E2E_EMAIL, E2E_PASSWORD) match what the test expects — compare against .env.example.
- headless:true and retries:1 are CI-only config differences from local — confirm the failure isn't timing-sensitive under headless execution.
- workers:1 is unchanged between local and CI — if not, that's the bug, not the test.

Report the root cause and the minimal fix. If it's timing-sensitive, propose a web-first-assertion fix, not a sleep.
```

## Diagnose a Contract / Zod Parse Failure

```text
An API client call in this framework is throwing a ZodError. Read AGENTS.md section 3 (contracts) and section 10 first.

Client method / test: [paste]
Error: [paste ZodError output]

Steps:
- Capture the raw JSON response (log it before .parse(), or read it from the trace's network tab) and compare field-by-field against the schema in src/contracts/[entity].contracts.ts.
- Determine whether the API response shape changed (real drift — schema needs updating) or the test/factory is sending data that produces an unexpected shape (test/factory bug).
- If the schema needs updating, check every other client/test that imports it for knock-on breakage before changing it.

Report which side is wrong (API drift vs. framework bug) and the minimal fix, plus every file affected by a schema change.
```