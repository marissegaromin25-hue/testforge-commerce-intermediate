# TestForge Commerce — Intermediate Automation Framework

Playwright automation framework for UI and API testing against the TestForge Commerce application. Built with TypeScript, Page Object Model, custom fixtures, Zod contract validation, and a shared authentication setup.

For the full, up-to-date conventions (layered architecture, naming rules, known gaps, debugging tips), see [`AGENTS.md`](AGENTS.md) — this README covers setup and a structural overview.

---

## Working with Claude Code (and other AI agents)

This repo is built to be extended with an AI coding agent (Claude Code or similar) alongside a human reviewer, not just hand-written test-by-test. Two files make that work reliably:

- **[`AGENTS.md`](AGENTS.md)** — the operating manual for any agent touching this codebase. It documents how the framework is *actually* built today, including the rough edges (known gaps, intentional naming drift, why `workers: 1` is required, etc.), not just the happy path. **Any agent (or human) should read this before writing or refactoring a test, or touching a shared layer** (clients, contracts, fixtures, page objects, factories).
- **[`docs/ai-prompts/`](docs/ai-prompts/)** — ready-to-use, fill-in-the-blank prompts for the most common tasks, so you don't have to re-explain the framework's conventions every time:

  | File | Use when |
  |---|---|
  | [`new-test-prompts.md`](docs/ai-prompts/new-test-prompts.md) | Writing a new API/UI/hybrid test, a negative-path test, or scaffolding a brand-new resource end-to-end |
  | [`refactor-prompts.md`](docs/ai-prompts/refactor-prompts.md) | Cleaning up repeated logic across specs/page objects/clients without changing behavior |
  | [`review-prompts.md`](docs/ai-prompts/review-prompts.md) | Reviewing a diff/PR — against the Definition of Done, shared-layer changes, or a full pre-merge pass |
  | [`debugging-prompts.md`](docs/ai-prompts/debugging-prompts.md) | A test is red locally, in CI, or throwing a Zod parse error, and you need to root-cause it |
  | [`submission-prompts.md`](docs/ai-prompts/submission-prompts.md) | Self-checking before opening a PR, drafting the PR summary, or summarizing coverage gaps |

**Typical way to kick off a task with an agent:**

```text
Read AGENTS.md first.

Then read:
docs/ai-prompts/README.md
docs/ai-prompts/new-test-prompts.md

Task: [describe the test/feature you want]

Requirements:
- [specific, concrete asks — e.g. "keep selectors out of the spec", "no arbitrary waits"]

Before coding, inspect the existing tests/page objects/clients this would reuse, and show the code first for review before implementation.
```

Pointing the agent at `AGENTS.md` first (rather than letting it guess conventions from a handful of example files) is what keeps new tests consistent with the existing layered architecture, naming rules, and cleanup pattern — and keeps a human in the loop for review before anything is implemented.

---

## Project Structure

```
testforge-commerce-intermediate/
├── src/
│   ├── business-actions/
│   ├── clients/
│   ├── config/
│   ├── contracts/
│   ├── data/
│   ├── fixtures/
│   ├── pages/
│   ├── setup/
│   └── validations/
├── tests/
│   ├── api/
│   │   ├── auth/
│   │   ├── customer/
│   │   ├── orders/
│   │   ├── products/
│   │   ├── reports/
│   │   └── smoke/
│   └── ui/
│       ├── auth/
│       ├── customer/
│       ├── orders/
│       ├── products/
│       └── reports/
├── docs/ai-prompts/
├── .env
├── .env.example
├── AGENTS.md
├── playwright.config.ts
├── tsconfig.json
└── package.json
```

---

## Setup

**1. Install dependencies**
```bash
npm install
```

**2. Install browsers**
```bash
npm run install:browsers
```

**3. Create your environment file**

Copy `.env.example` and rename it to `.env`, then fill in your values:
```
BASE_URL=http://localhost:4173
API_BASE_URL=http://localhost:4173
E2E_EMAIL=admin@testforge.local
E2E_PASSWORD=Password123!
```

---

## Running Tests

| Command | What it runs |
|---|---|
| `npm test` | All tests (UI + API) |
| `npm run test:ui` | UI tests only (Chromium) |
| `npm run test:api` | API tests only |
| `npm run test:smoke` | Tests tagged with `@smoke` |
| `npm run test:products` | Tests tagged with `@products` |
| `npm run test:customers` | Tests tagged with `@customers` |
| `npm run test:orders` | Tests tagged with `@orders` |
| `npm run report` | Opens the HTML test report |
| `npm run typecheck` | Type-checks all TypeScript without running tests |

There's no `test:reports` or `test:dashboard` script yet — use `npx playwright test --grep @reports` (reports) in the meantime; dashboard tests don't exist yet (Story 10 not started).

---

## Folder Breakdown

### `src/` — Shared test support code

All reusable logic lives here. Nothing in `src/` is a test itself — it exists to support the tests in `tests/`.

---

#### `src/setup/`

**`auth.setup.ts`** — Runs once before UI tests to log in and save the browser session.

- Navigates to the login page and signs in using credentials from `.env`
- Waits for the URL to reach `/dashboard` to confirm success
- Saves cookies and localStorage to `.auth/user.json`

UI tests load this saved session via `storageState` instead of logging in on every run. Defined as a dependency of the `ui-chromium` project in `playwright.config.ts`.

---

#### `src/config/`

**`env.ts`** — Single source of truth for environment variables.

Loads `.env` via dotenv and exports a typed `env` object used throughout the framework:

```ts
import { env } from './src/config/env';

env.baseUrl      // http://localhost:4173
env.apiBaseUrl   // http://localhost:4173
env.email        // admin@testforge.local
env.password     // Password123!
```

---

#### `src/pages/`

Page Object classes. Each file maps to one page or major section of the UI. Methods represent user actions and assertions rather than raw Playwright calls.

| File | Page it models |
|---|---|
| `login.pages.ts` | Login page — `goto()`, `login()`, `expectLoaded()` |
| `dashboard.page.ts` | Dashboard — navigation and landing checks |
| `products.pages.ts` | Products list — search, table rows, edit button |
| `productForm.pages.ts` | Product create/edit form — fill fields, save, expect loaded |
| `customer.pages.ts` | Customers list — search and row assertions |
| `customerForm.pages.ts` | Customer create/edit form — fill fields, save, expect loaded |
| `reports.pages.ts` | Reports page — sales/inventory widget checks |
| `orders.pages.ts` | Orders list — search, status badges, cancel/refund actions |
| `ordersForm.pages.ts` | Order create form — select customer/product, quantity, submit |

Tests never interact with Playwright selectors directly — they call page object methods, which keeps tests readable and locator changes isolated to one place.

---

#### `src/fixtures/`

Custom Playwright `test` objects with pre-built, ready-to-use fixtures. Import `test` from here instead of `@playwright/test` to get access to pages and clients automatically set up before each test.

**`api.fixtures.ts`** — Fixtures for API tests. Each fixture follows the same pattern: create a Playwright HTTP request context pointed at `env.apiBaseUrl`, optionally log in (so the session is stored in that context), wrap it in a typed client class, hand it to the test via `use()`, then dispose the context after the test.

| Fixture | What it gives you |
|---|---|
| `authApi` | An `AuthApiClient` with a fresh, unauthenticated request context — use this to test auth endpoints (login, logout) |
| `productsApiContext` | An authenticated `ProductsApiClient` |
| `customerApiContext` | An authenticated `CustomerApiClient` |
| `reportsApiContext` | An authenticated `ReportsApiClient` |
| `orderApiContext` | An authenticated `OrdersApiClient` |
| `unauthenticatedApiContext` | A raw `APIRequestContext` with no login — used for protected-endpoint/auth tests |

**`ui.fixtures.ts`** — extends `api.fixtures.ts`'s `test`, so every UI test also has access to every fixture above, plus:

| Fixture | What it gives you |
|---|---|
| `loginPage` | A `LoginPage` instance already navigated to the login URL |
| `authenticatedPage` | A `Page` that inherits the saved auth session, navigated to `/dashboard` |
| `unauthenticatedPage` | A fresh browser context with no session (for testing logged-out behavior) |
| `productsPage` / `productFormPage` | Products list / create-form page, already navigated |
| `productEditFormPage` | Callable fixture — pass a SKU to navigate to and return that product's edit form |
| `customersPage` / `customerFormPage` | Customers list / create-form page, already navigated |
| `customerEditFormPage` | Callable fixture — pass a customer ID to navigate to and return that customer's edit form |
| `reportsPage` | Reports page, already navigated |
| `ordersPage` / `orderFormPage` | Orders list / create-form page, already navigated |

See AGENTS.md §5 for the callable-fixture pattern used by `productEditFormPage`/`customerEditFormPage`.

---

#### `src/clients/`

API client classes that wrap Playwright's `APIRequestContext`. Each method calls one endpoint, asserts the status code, and parses the response through a Zod schema. Every resource follows the same shape: `getAllX()`, `getXById(id)`, `searchX(query)`, `createX(data)` (201), `createRaw(data)` (unasserted, for negative tests), `editX(id, data)` (`PUT`, 200), `deleteX(id)` (204).

| Client | Resource |
|---|---|
| `auth.api.client.ts` | Login/logout — `login()` (200), `loginExpectFailure()` (401), `logout()` (200) |
| `products.api.client.ts` | Products |
| `customer.api.client.ts` | Customers (no `getAllCsutomer` typo fixed — see AGENTS.md §4 for other intentional naming drift) |
| `reports.api.client.ts` | Sales/inventory reports (`getSalesReport()`, `getInventoryReport()`, both read-only) |
| `order.api.client.ts` | Orders |

---

#### `src/contracts/`

Zod schemas that define the shape of API responses. Used by clients to validate that the API returns the expected structure. One file per resource: `auth.contracts.ts`, `products.contracts.ts`, `customer.contracts.ts`, `reports.contracts.ts`, `order.contracts.ts` (the last composes `CustomerSchema` for the embedded `customer` field on an order).

If the API returns an unexpected shape, Zod throws immediately and the test fails with a clear parse error rather than a confusing undefined-property error later.

---

#### `src/data/`

Factory functions that generate fresh, unique test data — no static/seeded data files in this project.

| File | Exports |
|---|---|
| `unique.ts` | `uniqueId(prefix)` — collision-resistant ID: `PREFIX-<14-digit-timestamp>-<6-char-random>` |
| `product.factory.ts` | `ProductData` type, `buildProduct(overrides)` |
| `customer.factory.ts` | `CustomerData` type, `buildCustomer(overrides)` |
| `order.factory.ts` | `OrderData` type, `buildOrder(overrides)` — **does not** call `uniqueId()`; `customerId`/`productId` default to `''`, so any order test must pass real IDs via overrides (see AGENTS.md §8) |
| `invalidAuth.data.ts` | Fixed bad-credential data for login-failure tests |

```ts
buildProduct()                          // unique defaults
buildProduct({ status: 'INACTIVE' })    // override one field
buildOrder({ customerId, productId })   // required for any real order creation
```

---

#### `src/business-actions/`

Multi-step UI workflows extracted into reusable functions, named `create<Entity>throughUI`. Used when the same sequence of page interactions appears in multiple tests. Free functions (not classes) — take a page object plus factory data, call page-object methods only, no raw locators or `expect()` inside them.

| File | Exports |
|---|---|
| `product.actions.ts` | `createProductthroughUI(productFormPage, product)` |
| `customer.actions.ts` | `createCustomerthroughUI(customerFormPage, customer)` |
| `order.actions.ts` | `createOrderthroughUI(orderFormPage, order)` |

---

#### `src/validations/`

Shared assertion helpers that check whether an API response matches the input data used to create or edit a record.

| File | Exports |
|---|---|
| `products.asserts.ts` | `expectProductMatchesInput(actual, expected)` |
| `customer.asserts.ts` | `expectCustomerMatchesInput(actual, expected)` |
| `reports.asserts.ts` | `expectValid<Report>`-style helpers for report contract shape |

---

### `tests/` — Test files

All actual test specs live here, organized by layer (`api` / `ui`) and then by feature.

---

#### `tests/api/`

API tests use `src/fixtures/api.fixtures.ts` for request context and make direct HTTP calls without a browser.

| Folder | What's tested |
|---|---|
| `auth/` | Login success and failure scenarios |
| `products/` | Product create, edit, and search via the API |
| `customer/` | Customer create, edit, and search via the API |
| `orders/` | Order create-and-retrieve via the API |
| `reports/` | Sales/inventory report contract shape |
| `smoke/` | Health check — confirms the API is reachable before other tests run |

---

#### `tests/ui/`

UI tests run in Chromium. They inherit the saved auth session from `auth.setup.ts` and use `src/fixtures/ui.fixtures.ts` for page objects.

| Folder | What's tested |
|---|---|
| `auth/` | Login form behavior and session persistence |
| `products/` | Product create, edit, and search through the browser |
| `customer/` | Customer create and search through the browser |
| `orders/` | Order create, search, and status transitions (cancel/refund) through the browser |
| `reports/` | Reports page widgets |

---

### Root-level files

| File | Purpose |
|---|---|
| `AGENTS.md` | Full framework conventions, layered architecture, known gaps, debugging playbook — the authoritative reference |
| `user-stories-and-acceptance-criteria.md` | Source of truth for *what* to test, story by story |
| `docs/ai-prompts/` | Ready-to-use prompts for common agent tasks (new tests, refactors, reviews, debugging, PR prep) |
| `playwright.config.ts` | Main Playwright config — projects, timeouts, reporters, browser settings |
| `tsconfig.json` | TypeScript settings — strict mode, Node16 modules, no emit |
| `package.json` | Dependencies and npm scripts |
| `.env` | Real credentials and URLs — **never commit this** |
| `.env.example` | Template showing which variables are required |
| `.env.local` | Local-only overrides — **not** covered by `.gitignore` (only `.env` is), so keep it to the 4 documented keys and nothing sensitive |
| `.gitignore` | Excludes `.env`, `node_modules/`, `playwright-report/`, `test-results/`, `.auth/` |

### `playwright.config.ts` — Project setup

Three execution projects:

| Project | Matches | Notes |
|---|---|---|
| `api` | `tests/api/**/*.spec.ts` | No browser; uses `API_BASE_URL` |
| `setup` | `src/setup/auth.setup.ts` | Runs first; produces `.auth/user.json` |
| `ui-chromium` | `tests/ui/**/*.spec.ts` | Depends on `setup`; loads saved session; Desktop Chrome |

Other settings:
- **timeout** — 30 seconds per test, 5 seconds per assertion
- **workers: 1** — one browser/worker at a time, intentionally (the app under test uses a shared in-memory store that breaks under concurrent writers — see AGENTS.md §8, do not raise this)
- **retries** — 1 retry on CI, none locally
- **trace / screenshot** — captured automatically on failure for debugging