# TestForge Commerce — Intermediate Automation Framework

Playwright automation framework for UI and API testing against the TestForge Commerce application. Built with TypeScript, Page Object Model, custom fixtures, Zod contract validation, and a shared authentication setup.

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
│   │   ├── Customers/
│   │   └── Products/
│   ├── fixtures/
│   ├── pages/
│   ├── setup/
│   └── validations/
├── tests/
│   ├── api/
│   │   ├── auth/
│   │   ├── customer/
│   │   ├── products/
│   │   └── smoke/
│   └── ui/
│       ├── auth/
│       ├── customer/
│       └── products/
├── .env
├── .env.example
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
| `npm run test:reports` | Tests tagged with `@reports` |
| `npm run report` | Opens the HTML test report |
| `npm run typecheck` | Type-checks all TypeScript without running tests |

---

## Folder Breakdown

### `src/` — Shared test support code

All reusable logic lives here. Nothing in `src/` is a test itself — it exists to support the tests in `tests/`.

---

#### `src/setup/`

**`auth.setup.ts`** — Runs once before UI tests to log in and save the browser session.

- Navigates to the login page and signs in using credentials from `.env`
- Waits for the URL to reach `/dashboard/` to confirm success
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

Tests never interact with Playwright selectors directly — they call page object methods, which keeps tests readable and locator changes isolated to one place.

---

#### `src/fixtures/`

Custom Playwright `test` objects with pre-built, ready-to-use fixtures. Import `test` from here instead of `@playwright/test` to get access to pages and clients automatically set up before each test.

**`ui.fixtures.ts`** — Fixtures for UI tests:

| Fixture | What it gives you |
|---|---|
| `loginPage` | A `LoginPage` instance already navigated to the login URL |
| `authenticatedPage` | A `Page` that inherits the saved auth session |
| `unauthenticatedPage` | A fresh browser context with no session (for testing logged-out behavior) |
| `productsPage` | A `ProductsPage` already navigated to `/products` |
| `productFormPage` | A product create form already loaded at `/products/new` |
| `productEditFormPage` | A factory — call it with a SKU to navigate to and return that product's edit form |
| `customersPage` | A `CustomersPage` already navigated to `/customers` |
| `productsApiContext` | An authenticated `ProductsApiClient` for API setup/teardown within UI tests |

**`api.fixtures.ts`** — Fixtures for API tests. Each fixture follows the same pattern: create a Playwright HTTP request context pointed at `env.apiBaseUrl`, optionally log in (so the session is stored in that context), wrap it in a typed client class, hand it to the test via `use()`, then dispose the context after the test. This means tests just declare the fixture they need and receive a ready-to-use client — no boilerplate required.

| Fixture | What it gives you |
|---|---|
| `authApi` | An `AuthApiClient` with a fresh, unauthenticated request context — use this to test auth endpoints (login, logout) |
| `productsApiContext` | A `ProductsApiClient` with an already-authenticated request context — use this for product endpoint tests |
| `costumerApiContext` | A `CustomerApiClient` with an already-authenticated request context — use this for customer endpoint tests |

---

#### `src/clients/`

API client classes that wrap Playwright's `APIRequestContext`. Each method calls one endpoint, asserts the status code, and parses the response through a Zod schema.

**`auth.api.client.ts`**

| Method | Endpoint | What it does |
|---|---|---|
| `login(email, password)` | `POST /api/auth/login` | Logs in, asserts 200, returns parsed user |
| `loginExpectFailure(email, password)` | `POST /api/auth/login` | Expects 401, returns error body |
| `logout()` | `POST /api/auth/logout` | Logs out, asserts 200 |

**`products.api.client.ts`**

| Method | Endpoint | What it does |
|---|---|---|
| `getAllProducts()` | `GET /api/products` | Returns all products as a validated list |
| `getProductById(id)` | `GET /api/products/:id` | Returns one product by ID |
| `searchProducts(query)` | `GET /api/products?search=` | Returns matching products |
| `searchProductsExpectEmpty(query)` | `GET /api/products?search=` | Asserts the result list is empty |
| `createProduct(product)` | `POST /api/products` | Creates a product, asserts 201 |
| `createRaw(product)` | `POST /api/products` | Creates without status assertion (for negative tests) |
| `editProduct(id, data)` | `PATCH /api/products/:id` | Updates a product, asserts 200 |
| `deleteProduct(id)` | `DELETE /api/products/:id` | Deletes a product, asserts 200 |

---

#### `src/contracts/`

Zod schemas that define the shape of API responses. Used by clients to validate that the API returns the expected structure.

**`auth.contracts.ts`** — Schemas for auth responses:
- `UserSchema` — `{ id, name, email, role }`
- `LoginResponseSchema` — `{ message, user }`
- `ErrorResponseSchema` — `{ message }`

**`products.contracts.ts`** — Schemas for product responses:
- `ProductSchema` — single product shape with all fields
- `ProductListSchema` — array of products
- `ProductSearchResponseSchema` — `{ products: [...] }`
- `Product` — TypeScript type inferred from `ProductSchema`

If the API returns an unexpected shape, Zod throws immediately and the test fails with a clear parse error rather than a confusing undefined property error later.

---

#### `src/data/`

Static test data used across tests. Split into two categories:

**Seeded data** — Records that already exist in the app's database before tests run. Tests that only read data (search, view) use these.

- `Products/seededProducts.data.ts` — Pre-existing products (`monitor`, `mechanicalKeyboard`, `wirelessMouse`)
- `Customers/seededCustomer.data.ts` — Pre-existing customers (`customer1`, `customer2`)

**Factory data** — Helpers for generating fresh data for tests that create records.

- `Product.factory.ts` — Defines the `ProductData` type and exports `buildProduct()`, a factory function that generates a unique product. Accepts overrides for any field.

```ts
buildProduct()                          // unique defaults
buildProduct({ status: 'INACTIVE' })    // override one field
```

- `unique.ts` — Exports `uniqueId(prefix)`, a utility that generates a collision-resistant identifier by combining a timestamp (formatted as `YYYYMMDDHHmmss`) with a 6-character random alphanumeric suffix.

```ts
uniqueId('SKU')  // e.g. "SKU-20260707143022-A3FK9Z"
```

Used by factory functions to ensure every generated record has a distinct name and SKU, so parallel or repeated test runs do not conflict with each other.

---

#### `src/business-actions/`

Multi-step UI workflows extracted into reusable functions. Used when the same sequence of page interactions appears in multiple tests.

**`product.actions.ts`** — `createProduct(productForm, data)`:

Fills in all fields of the product form and saves. Tests that need to create a product as a precondition call this instead of repeating the same steps inline.

---

#### `src/validations/`

Shared assertion helpers that check whether an API response matches the input data used to create or edit a record.

**`products.asserts.ts`** — `expectProductMatchesInput(actual, expected)`:

Compares a `Product` returned from the API against the `ProductData` used as input, asserting each field matches. Used in API tests after create or edit operations.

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
| `customer/` | Customer API tests (in progress) |
| `smoke/` | Health check — confirms the API is reachable before other tests run |

---

#### `tests/ui/`

UI tests run in Chromium. They inherit the saved auth session from `auth.setup.ts` and use `src/fixtures/ui.fixtures.ts` for page objects.

| Folder | What's tested |
|---|---|
| `auth/` | Login form behavior and session persistence |
| `products/` | Product create, edit, and search through the browser |
| `customer/` | Customer search through the browser |

---

### Root-level files

| File | Purpose |
|---|---|
| `playwright.config.ts` | Main Playwright config — projects, timeouts, reporters, browser settings |
| `tsconfig.json` | TypeScript settings — strict mode, Node16 modules, no emit |
| `package.json` | Dependencies and npm scripts |
| `.env` | Real credentials and URLs — **never commit this** |
| `.env.example` | Template showing which variables are required |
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
- **workers: 1** — one browser at a time (app uses a shared store that breaks under concurrent writes)
- **retries** — 1 retry on CI, none locally
- **trace / screenshot** — captured automatically on failure for debugging
