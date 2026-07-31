# AGENTS.md — TestForge Commerce Playwright Framework

This file is the operating manual for any AI agent (or human) writing, refactoring, or debugging tests in this repository. It documents how the framework is actually built today, including the rough edges. Read it before creating new tests or touching shared layers (clients, contracts, fixtures, page objects, factories).

The functional source of truth for *what to test* is [`user-stories-and-acceptance-criteria.md`](user-stories-and-acceptance-criteria.md). This file is the source of truth for *how to build it*.

---

## 1. Tech Stack

| Concern | Tool |
|---|---|
| Test runner | `@playwright/test` 1.49.1 |
| Language | TypeScript 5.7 (`strict: true`, `noUncheckedIndexedAccess: true`) |
| Schema validation | `zod` 3.24 (contracts only — no plain interfaces for API shapes) |
| Env loading | `dotenv` |
| Data generation | Hand-rolled (`src/data/unique.ts`), **no `@faker-js/faker`** |
| Reporters | `list` + `html` (no Allure) |
| CI | GitHub Actions (`.github/workflows/playwright.yml`) |

No ESLint/Prettier config exists in this repo. Match the surrounding file's style rather than inventing new formatting rules.

---

## 2. Directory Map

```
src/
  business-actions/   *.actions.ts    — multi-step UI workflows composed from page objects
  clients/            *.api.client.ts — one class per REST resource, wraps request + zod parse
  config/             env.ts          — single source for env vars (baseUrl, apiBaseUrl, email, password)
  contracts/          *.contracts.ts  — zod schemas + z.infer<> types, one file per resource
  data/               *.factory.ts    — build<Entity>(overrides) functions; unique.ts = shared ID generator
  fixtures/           api.fixtures.ts, ui.fixtures.ts — test.extend composition (see §5)
  pages/              *.pages.ts      — Page Object Model classes
  setup/              auth.setup.ts   — Playwright "setup" project, writes .auth/user.json storageState
  validations/        *.asserts.ts    — small named assertion-bundle helpers
tests/
  api/<area>/*.spec.ts   — API-only specs, run under the `api` project
  ui/<area>/*.spec.ts    — UI specs, run under the `ui-chromium` project (depends on `setup`)
docs/ai-prompts/         — ready-to-use prompts for common agent tasks (this doc's companion)
```

`<area>` folders mirror the resource: `auth`, `products`, `customer`, `reports`, `orders`, `smoke`.

---

## 3. Layered Architecture

### API-driven flow (used both by API tests directly and by UI tests for setup/verification)

```
Client (src/clients/*.api.client.ts)
    ↓ validates response with
Contract (src/contracts/*.contracts.ts, zod)
    ↑ built from
Data Factory (src/data/*.factory.ts)
    ↓ all wired together by
Fixture (src/fixtures/api.fixtures.ts)
    ↓ injected into
Test (tests/api/**/*.spec.ts or tests/ui/**/*.spec.ts)
```

### UI flow

```
Page Object (src/pages/*.pages.ts)
    ↓ composed into
Business Action (src/business-actions/*.actions.ts)   [only for multi-step workflows]
    ↓ both injected via
Fixture (src/fixtures/ui.fixtures.ts, which extends api.fixtures.ts's `test`)
    ↓ injected into
Test (tests/ui/**/*.spec.ts)
```

**Key fact:** `ui.fixtures.ts` does `import { test as base } from './api.fixtures'` — it does not import from `@playwright/test` directly. This means every UI test automatically has access to every API fixture (`productsApiContext`, `customerApiContext`, `reportsApiContext`, `orderApiContext`, `unauthenticatedApiContext`, `authApi`) for setup and cross-layer verification, alongside the page-object fixtures. Never re-derive an API client inline inside a UI test — request it as a fixture.

### Client example (`src/clients/order.api.client.ts`)

```ts
export class OrdersApiClient {
  constructor(private readonly request: APIRequestContext) {}

  async getAllOrders() {
    const response = await this.request.get('/api/orders');
    expect(response.status(), 'get all orders should return 200').toBe(200);
    return OrderListSchema.parse(await response.json());
  }

  async createOrder(order: OrderData) {
    const response = await this.request.post('/api/orders', { data: order });
    expect(response.status(), 'create order should return 201').toBe(201);
    return OrderSchema.parse(await response.json());
  }

  // "Raw" variant for negative-path tests — no status assertion, caller inspects the response.
  async createRaw(order: Partial<OrderData>) {
    return await this.request.post('/api/orders', { data: order });
  }

  async deleteOrder(id: string) {
    const response = await this.request.delete(`/api/orders/${id}`);
    expect(response.status(), 'delete order should return 204').toBe(204);
  }
}
```

Convention: every mutating/creating method has an asserted happy-path version AND, when negative tests are needed for that resource, a `createRaw`/unasserted sibling that returns the raw `APIResponse` so the test can assert the failure status/body itself.

### Contract example (`src/contracts/order.contracts.ts`)

Contracts are pure Zod — build a base object schema, a list schema, a search/empty-result schema, and export `z.infer<>` types. Contracts compose across resources (e.g. `OrderSchema` embeds `CustomerSchema`):

```ts
export const OrderSchema = z.object({
  id: z.string(),
  orderNumber: z.string(),
  customerId: z.string(),
  status: z.enum(['COMPLETED', 'CANCELLED', 'REFUNDED']),
  items: z.array(OrderItemSchema),
  subtotal: z.number(),
  tax: z.number(),
  total: z.number(),
  createdAt: z.string(),
  updatedAt: z.string(),
  cancelledAt: z.string().nullable(),
  refundedAt: z.string().nullable(),
  customer: CustomerSchema,
});
export const OrderListSchema = z.array(OrderSchema);
export const OrderSearchEmptyResponseSchema = z.object({ message: z.string() });
export type Order = z.infer<typeof OrderSchema>;
```

### Data factory example (`src/data/product.factory.ts`)

```ts
export function buildProduct(overrides: Partial<ProductData> = {}): ProductData {
  const id = uniqueId('SKU');
  return {
    sku: id,
    name: `Automation Product ${id}`,
    category: 'Automation',
    price: 249.99,
    stock: 12,
    status: 'ACTIVE',
    ...overrides,     // overrides always spread LAST so callers can override any default
  };
}
```

`uniqueId(prefix)` (`src/data/unique.ts`) returns `PREFIX-<14-digit-timestamp>-<6-char-random>`. **Every factory that creates a real, collidable entity (product, customer) must generate its unique identity through `uniqueId`.** `order.factory.ts` is a known exception/gap — see §8.

### Business action example (`src/business-actions/order.actions.ts`)

```ts
export async function createOrderthroughUI(orderFormPage: OrderFormPage, orderData: OrderData) {
    await orderFormPage.fill(orderData);
    await orderFormPage.submit();
}

//TO DO Implement cancelOrderthroughUI and refundOrderthroughUI functions
```

Business actions are free functions (not classes), named `create<Entity>throughUI` (this exact casing/no-space style is used consistently — match it, don't "fix" it to `createEntityThroughUI` unless asked to do a deliberate rename pass). They take a page object plus factory data and call page-object methods only — no raw locators, no `expect()` inside a business action. If a workflow variant isn't implemented yet, leave a `//TO DO` comment naming it, matching the existing pattern.

### Page object example (`src/pages/orders.pages.ts`, abridged)

```ts
export class OrdersPage {
    readonly page: Page;
    readonly orderListTable: Locator;
    readonly orderSearchInput: Locator;

    constructor(page: Page) {
        this.page = page;
        this.orderListTable = page.getByTestId("orders-table");
        this.orderSearchInput = page.getByTestId('order-search-input');
    }

    async expectLoaded(): Promise<void> {
        await expect(this.page).toHaveURL(/orders/);
        await expect(this.orderListTable).toBeVisible();
    }

    async searchOrder(term: string): Promise<void> {
        await this.orderSearchInput.fill(term);
        await this.orderSearchButton.click();
    }

    async expectOrderVisible(orderNumber: string): Promise<void> {
        await expect(this.orderRowByNumber(orderNumber)).toBeVisible();
    }
}
```

Rules:
- All locators are `readonly` fields built in the constructor with `getByTestId`/`getByRole`. Never build a locator inline in a test.
- Methods split into **actions** (`fill`, `save`, `search*`, `click*`) and **assertions** (`expect*`) that live on the same class as the locators they touch — there is no separate global UI-assertion file.
- Every page object exposes an `expectLoaded()` (and, for forms reused for editing, `expectEditLoaded()`) used by the fixture immediately after navigation.

---

## 4. Naming Conventions — and where they currently drift

Follow the **majority pattern** below for new code. Where the codebase already drifts, match whichever sibling file you're extending (e.g. if you add to `customer.pages.ts`, match its style even though it isn't the majority), but do not introduce a *third* variant.

| Layer | Majority pattern | Known drift (do not replicate in new files) |
|---|---|---|
| Clients | `<entity>.api.client.ts`, class `<Entity>ApiClient` | none |
| Contracts | `<entity>.contracts.ts` | none |
| Business actions | `<entity>.actions.ts`, fn `create<Entity>throughUI` | none |
| Factories | `<entity>.factory.ts`, `type <Entity>Data`, `build<Entity>()` | `order.factory.ts` doesn't call `uniqueId()` (see §8) |
| Pages | `<entity>.pages.ts` (plural file suffix), class `PascalCase` (`OrdersPage`, `ProductsPage`) | `dashboard.page.ts` is singular; form-page classes are inconsistently cased: `productsFormPage` / `costumerFormPage` (lowercase-leading) vs `OrderFormPage` (PascalCase) |
| Customer vs "costumer" | Should be `customer` | `costumerFormPage`, `api-costumer.spec.ts`, `@customer` tag, and comments consistently misspell it as "costumer" — this is baked into class/fixture names already in use; **do not silently rename** across the codebase without an explicit refactor task, since it'll break imports across layers. Flag it, don't fix it opportunistically. |
| Test specs | `<area>-<entity>.spec.ts` (e.g. `ui-orders.spec.ts`, `api-product.spec.ts`) | `login.api.spec.ts` / `login.ui.spec.ts` use the suffix style instead; `health.api.spec.ts` is a one-off. New specs should use the prefix style (`ui-<entity>.spec.ts`, `api-<entity>.spec.ts`) since it's what the newest (orders) work uses. |
| Validations | `<entity>.asserts.ts` in `src/validations/` folder, fn `expect<Entity>MatchesInput` / `expectValid<Report>` | folder name (`validations`) vs file suffix (`.asserts.ts`) mismatch — keep as-is, it's established |

---

## 5. Fixtures

`api.fixtures.ts` — each fixture: opens an `APIRequestContext` via `request.newContext({ baseURL: env.apiBaseUrl })`, logs in via `AuthApiClient` if the resource is protected, wraps it in the typed client, `use()`s it, disposes the context after:

```ts
orderApiContext: async ({ }, use) => {
    const apiContext = await playwrightRequest.newContext({ baseURL: env.apiBaseUrl });
    const authClient = new AuthApiClient(apiContext);
    await authClient.login(env.email, env.password);
    const client = new OrdersApiClient(apiContext);
    await use(client);
    await apiContext.dispose();
},
```

Available: `authApi`, `productsApiContext`, `customerApiContext`, `reportsApiContext`, `orderApiContext`, `unauthenticatedApiContext` (no login — used for Story 8/protected-endpoint tests).

`ui.fixtures.ts` extends the above `test` and adds page-object fixtures that navigate + call `expectLoaded()` before handing off:

```ts
ordersPage: async ({ authenticatedPage }, use) => {
    const ordersPage = new OrdersPage(authenticatedPage);
    await authenticatedPage.goto('/orders');
    await ordersPage.expectLoaded();
    await use(ordersPage);
},
```

Available: `loginPage`, `authenticatedPage`, `unauthenticatedPage`, `productsPage`, `productFormPage`, `productEditFormPage`, `customersPage`, `customerFormPage`, `customerEditFormPage`, `reportsPage`, `ordersPage`, `orderFormPage`.

**Callable-fixture pattern** — for edit-form navigation that needs a runtime argument (fixtures can't take params directly), the fixture resolves to a function instead of a value:

```ts
productEditFormPage: async ({ productsPage }, use) => {
  await use(async (sku: string) => {
    await productsPage.clickEditProduct(sku);
    const editForm = new productsFormPage(productsPage.page);
    await editForm.expectEditLoaded();
    return editForm;
  });
},
```

Use this pattern (a fixture whose value is `async (arg) => ...`) any time a new page needs parameterized navigation (e.g. a future `orderEditFormPage` or `orderDetailPage`).

`authenticatedPage` simply navigates the already-logged-in `page` fixture (via storageState from the `setup` project) to `/dashboard`; `unauthenticatedPage`/`loginPage` explicitly open a fresh context with `storageState: undefined` to test unauthenticated/login flows.

---

## 6. Auth & Session Handling

- `src/setup/auth.setup.ts` runs as its own Playwright project (`setup`), logs in through the UI once, and writes `.auth/user.json` via `page.context().storageState()`.
- The `ui-chromium` project declares `dependencies: ['setup']` and loads `storageState: '.auth/user.json'`, so **all UI tests start already logged in** unless they use the `loginPage`/`unauthenticatedPage` fixtures, which force a fresh context with no storage state.
- Never call `loginPage.login()` inside a test that isn't specifically testing the login flow — use `authenticatedPage`/the per-resource page fixtures instead, which are already authenticated.
- API-side auth is separate: `AuthApiClient.login()` is called inside each authenticated API fixture per test run (not cached), and `unauthenticatedApiContext` is the one fixture that deliberately skips it.

---

## 7. Test Conventions

- **Tags are plain strings embedded in the test title**, not the Playwright `tag` API or annotations: `test('@smoke @ui @orders can create order through UI and verify through API', ...)`. Grep-based scripts (`npm run test:smoke`, `test:products`, etc.) depend on this. When adding a test, include every applicable tag: layer (`@api`/`@ui`), area (`@products`/`@customers`/`@orders`/`@reports`/`@auth`), and `@smoke` if it's the one representative happy-path test for that story.
- `test.describe()` blocks are named after the user story: `test.describe('@ui Story 9 - Order List and search', ...)`. Prefixing the describe title with a tag is inconsistent across the suite — either is acceptable, but the individual `test()` titles must always carry the tags regardless.
- `test.step()` wraps every logical phase of a test — this is the primary way test intent shows up in the HTML report and trace viewer. Don't write a multi-action test without `test.step` breakdown.
- **Cleanup pattern:** any test that creates data goes:
  ```ts
  const created = await someApiContext.createX(data);
  try {
    // ... test.step()s ...
  } finally {
    await someApiContext.deleteX(created.id).catch(() => {});
  }
  ```
  The `.catch(() => {})` on the delete call is used when cleanup itself isn't the point of the test (don't let a failed cleanup mask the real assertion failures already reported). Always wrap creation-then-verification in `try/finally`, never rely on end-of-file ordering.
- No arbitrary `page.waitForTimeout()`/sleeps anywhere in the suite — rely on Playwright's web-first auto-waiting assertions and `page.waitForURL()`. This is an explicit Definition-of-Done requirement (see `user-stories-and-acceptance-criteria.md`), not just a style preference.
- Never hardcode shared/seeded data as the subject of a mutation or deletion — only ever mutate data your own test created via a factory. Read-only assertions against seeded data (e.g. "Monitor" search in `api-product.spec.ts`) are fine.
- `CustomerApiClient.deleteCustomer(id)` works (expects 204) — clean up automation-created customers in `finally` like any other resource, per the pattern above.

---

## 8. Known Gaps / Tech Debt (check before extending this area)

Be aware of these when working in the codebase — either work around them deliberately or fix them as part of the task you were asked to do, but don't "fix" them silently as a drive-by inside an unrelated task.

- **Compile error, `src/pages/ordersForm.pages.ts:2`**: imports `OrderFormData` from `../data/order.factory`, but that module only exports `OrderData`. `npx tsc --noEmit` currently fails on this. Anyone picking up order-form work needs to either export an `OrderFormData` type from `order.factory.ts` or change the import to `OrderData`.
- **`src/data/order.factory.ts` is still incomplete**: `buildOrder()` defaults `customerId`/`productId` to `''` and never calls `uniqueId()`. The reference API now hard-rejects empty IDs with a 400 (`"Active customer/product is required."`), so every test in `tests/ui/orders/ui-orders.spec.ts` and `tests/api/orders/api-order.spec.ts` now creates a real customer + product via API first and passes their IDs into `buildOrder({ customerId, productId })` — but the factory itself hasn't been updated to require this at the type level. Any new order test must keep doing this manually.
- **`orders.pages.ts` cancel/refund gotchas** (found while wiring up the first status-transition test that actually reached this code): `cancelOrderButton(orderId)`/`orderRefundButton(orderId)` build locators as `cancel-order-${orderId}`/`refund-order-${orderId}`, but the app's actual `data-testid` is keyed by **`orderNumber`** (e.g. `cancel-order-ORD-10007`), not the internal `.id` — pass `.orderNumber`, not `.id`. Also, clicking Cancel/Refund submits a form and reloads the page, which **resets any active search filter** — `expectOrderStatus()` uses a single unscoped `status-badge` locator, so re-issue `searchOrder()` immediately after cancel/refund, before checking status, or it'll match every row on the page (strict-mode violation).
- **`tests/api/orders/api-order.spec.ts` now exists** (`@smoke @api @orders can create and retrieve an order through API`), but Story 9's other suggested API tests are still missing: a dedicated contract-shape assertion, a status-update-via-API test, and the protected-orders-endpoint auth check.
- **No `test:reports` or `test:dashboard` npm script** despite `reports.pages.ts`/`reports.api.client.ts`/`@reports`-tagged tests already existing, and `@dashboard` specified in the user stories for Story 10 (not yet started). `test:orders` now exists (see §9).
- **`.env.local` is not covered by `.gitignore`** (only `.env` is). Don't put real/shared secrets in `.env.local` beyond local dev defaults; if this repo starts using it for anything other than the 4 documented keys, revisit `.gitignore`.
- **`playwright.config.ts` and `src/config/env.ts` independently call `dotenv.config()` and read `process.env.BASE_URL`/`API_BASE_URL`** with duplicated fallback defaults instead of the config importing `env` from `src/config/env.ts`. Keep both in sync if you change a default.
- **No multi-environment switch** despite `user-stories-and-acceptance-criteria.md` defining Local/Test/Stage environments and per-story environment coverage — today, environment selection is purely whatever `.env`/CI secrets are present at run time, and Stage-safety is enforced only by convention (`@smoke`-only tests are safe to run against Stage; nothing prevents `test:stage` running everything).
- **`workers: 1` is intentional, not a bug**: the reference app under test persists mutations through a shared in-memory store that loses updates under concurrent writers. Do not "fix" this by bumping worker count — it will cause flaky, order-dependent failures. If true parallelism is ever needed, it requires the app itself to support isolated/per-worker data, which is out of scope for the test framework.
- **`README.md` was rewritten to match current structure** — if it drifts again as new resources are added, prefer this AGENTS.md's directory map (§2) over the README's when they conflict.

---

## 9. Commands

```bash
npm run typecheck       # tsc --noEmit — run this before npm test, CI does the same
npm test                # full suite (api + setup + ui-chromium projects)
npm run test:api        # --project=api only
npm run test:ui         # --project=ui-chromium only
npm run test:smoke      # --grep @smoke
npm run test:products   # --grep @products
npm run test:customers  # --grep @customers
npm run test:orders     # --grep @orders
npm run report          # opens the last HTML report
```

There is no `test:reports` or `test:dashboard` script yet — use `npx playwright test --grep @reports` in the meantime. Note `test:orders` runs `--grep @orders` across **every** project (api + ui-chromium), not just one — add `--project=ui-chromium` (or `--project=api`) to scope it to a single layer.

---

## 10. Debugging Failures

- **First stop: the HTML report** (`npm run report`, or open `playwright-report/index.html` after a CI run downloads the artifact). Failed tests retain a trace (`trace: 'retain-on-failure'`) and a screenshot (`screenshot: 'only-on-failure'`); video is off.
- **Trace viewer**: `npx playwright show-trace test-results/<test-folder>/trace.zip` — step through `test.step()` boundaries, inspect network requests/responses (useful since so much verification goes through API clients), and DOM snapshots at each action.
- **Reproduce locally first**: `npx playwright test <path/to/spec.ts> -g "<test title fragment>" --project=ui-chromium` (or `--project=api`). Since `workers: 1`, failures are rarely about test isolation — check for genuine app-state issues (data left over from a prior failed run's incomplete cleanup) before assuming a race condition.
- **Leftover data from failed cleanup**: because cleanup runs in `finally` but a `.catch(() => {})` may swallow a failed delete, a prior failing run can leave orphaned products/customers/orders in the shared store. If a test fails with an unexpected "already exists" or a search returning more rows than expected, check whether stale automation-created data (names/SKUs prefixed `Automation`/`SKU-`/`ORD-`) needs manual cleanup via the API before re-running.
- **Auth/session failures**: if UI tests fail immediately on navigation/`expectLoaded()`, check whether `.auth/user.json` is stale or missing — rerun the `setup` project alone: `npx playwright test --project=setup`.
- **Zod parse errors** (`ZodError` thrown from a client method) mean the API response shape no longer matches the contract — this is a legitimate contract-vs-API drift, not a flaky test; compare the actual JSON body (visible in the trace's network tab) against the schema in `src/contracts/`.
- **TypeScript errors before a test even runs**: always run `npm run typecheck` first when something fails oddly at collection time — see the known `OrderFormData` issue in §8.
- **CI-only failures**: CI sets `CI=true`, which flips `headless: true`, `retries: 1`, and `forbidOnly`. A test that leaves a focused/`.only` locally will fail CI's `forbidOnly` check specifically — check for a stray `.only` first.

---

## 11. Checklist Before Opening a PR (Definition of Done)

Per `user-stories-and-acceptance-criteria.md`, a test is acceptable when it:

- [ ] Has a clear, single purpose
- [ ] Uses meaningful tags (`@smoke`, `@api`/`@ui`, area tag)
- [ ] Uses a data factory for any new entity — no hardcoded shared data
- [ ] Keeps all selectors inside page objects (never a raw locator in a test)
- [ ] Uses API clients for setup/verification where appropriate
- [ ] Validates meaningful outcomes (contract fields, status codes), not just "button was clicked"
- [ ] Never mutates or deletes seeded records
- [ ] Cleans up automation-created data, protected by `finally`
- [ ] Contains no arbitrary sleeps and no execution-order dependency
- [ ] Passes `npm run typecheck` and `npm test` locally

---

## 12. Adding a New Resource (e.g. a future "Dashboard" or "Inventory Alert" area)

Order of construction, following the existing `orders` build-out as the template:

1. `src/contracts/<entity>.contracts.ts` — zod schema(s) + inferred type(s) first; this defines the shape everything else depends on.
2. `src/clients/<entity>.api.client.ts` — CRUD/query methods against the contract.
3. `src/data/<entity>.factory.ts` — `type <Entity>Data` + `build<Entity>()`, using `uniqueId()` for any field that must not collide.
4. Register a fixture in `src/fixtures/api.fixtures.ts` (`<entity>ApiContext`).
5. If there's a UI: `src/pages/<entity>.pages.ts` (+ a `*Form.pages.ts` if there's a create/edit form), then register `<entity>Page`(/`<entity>FormPage`) fixtures in `src/fixtures/ui.fixtures.ts`.
6. If the UI workflow spans multiple steps: `src/business-actions/<entity>.actions.ts`.
7. If verification needs multi-field comparison: `src/validations/<entity>.asserts.ts`.
8. Tests: `tests/api/<entity>/api-<entity>.spec.ts` and/or `tests/ui/<entity>/ui-<entity>.spec.ts`, `test.describe`d per story, tagged per §7.
9. Add an npm script (`test:<entity>`) mirroring the existing `test:products`/`test:customers`/`test:reports` pattern.
