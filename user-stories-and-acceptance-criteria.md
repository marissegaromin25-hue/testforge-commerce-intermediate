# TestForge Commerce — Initial Automation User Stories and Acceptance Criteria

This document defines the behavior in scope. It says what the product should do; the participant workbook explains the take-home deliverables. Treat these acceptance criteria as the source of truth unless you obtain evidence that the requirement itself has changed.

## Automation scope for the take-home activity

Initial coverage should include:

1. Authentication smoke coverage
2. Product API and UI coverage
3. Customer API and UI coverage
4. Reports contract and UI smoke coverage
5. A small number of negative/validation tests
6. A clear split between API setup, UI workflows, page objects, data factories, and assertions

Out of scope for the first pass:

- Full order lifecycle automation
- Exhaustive field validation
- Visual testing
- Performance testing
- Full CI/CD pipeline implementation
- Complex role-based authorization

---

## Story 1 — User Login

As an authorized TestForge Commerce user, I want to log in using valid credentials so that I can access protected areas of the application.

### Acceptance Criteria

- Given I am on the login page
- When I enter a valid email and password
- And I submit the login form
- Then I should be redirected to the dashboard
- And the dashboard summary widgets should be visible

### Suggested UI Tests

- `@smoke @ui @auth valid user can login through UI`
- `@ui @auth invalid login shows validation message`

### Suggested API Tests

- `@smoke @api @auth valid user can login through API`
- `@api @auth invalid user cannot login through API`

### Automation Notes

The login test is a good early smoke test, but avoid repeating UI login in every future test. As the framework matures, authentication should move toward a fixture or storage-state strategy.

---

## Story 2 — Product List and Search

As an authenticated user, I want to view and search products so that I can find products by SKU, name, category, or status.

### Acceptance Criteria

- Given I am logged in
- When I open the Products page
- Then the products table should be visible
- When I search using an existing product SKU
- Then matching product rows should be displayed
- And unrelated product rows should not be the focus of the assertion

### Suggested UI Tests

- `@ui @products product search filters by SKU`

### Suggested API Tests

- `@api @products can list products`
- `@api @products can search product by SKU`

### Automation Notes

Use API-created data for the search setup. Do not rely only on seeded product names unless the test is explicitly validating seeded data.

---

## Story 3 — Create Product

As an authenticated user, I want to create a product so that it becomes available for ordering and inventory reporting.

### Acceptance Criteria

- Given I am logged in
- And I have unique product data
- When I create a product with SKU, name, category, price, stock, and status
- Then the product should be saved successfully
- And the product should be searchable from the Products page
- And the product should be retrievable through the API

### Suggested UI Tests

- `@smoke @ui @products can create product through UI and verify through API`

### Suggested API Tests

- `@smoke @api @products can create and retrieve a product through API`

### Automation Notes

This is a good example of layered validation:

- UI validates that the user can complete the workflow.
- API validates that the record exists beyond the success message.
- Dynamic data prevents duplicate SKU collisions.
- Cleanup should remove only the automation-created product.

---

## Story 4 — Duplicate Product SKU Validation

As an authenticated user, I want duplicate product SKUs to be rejected so that product identity remains unique.

### Acceptance Criteria

- Given a product already exists with a specific SKU
- When I create another product using the same SKU
- Then the system should reject the request with a validation response
- And the response errors should explain that the SKU already exists
- And the original product should remain unchanged

### Suggested API Tests

- `@api @products duplicate SKU is rejected`

### Suggested UI Tests

- Optional for the first pass: duplicate SKU validation from the product form

### Automation Notes

Start this as an API test because it is faster, clearer, and less brittle. UI validation for the same rule can be added later if the error display behavior is important to the user experience.

---

## Story 5 — Create Customer

As an authenticated user, I want to create a customer so that the customer can be used in future order workflows.

### Acceptance Criteria

- Given I am logged in
- And I have unique customer data
- When I create a customer with name, email, phone, tier, and status
- Then the customer should be saved successfully
- And the customer should be searchable by email

### Suggested UI Tests

- `@ui @customers create customer through UI and verify through API`

### Suggested API Tests

- `@api @customers can create and search a customer through API`

### Automation Notes

This assignment follows the product pattern while requiring you to extend `CustomersPage` and design customer-form responsibilities. Avoid copying `ProductFormPage` mechanically: choose methods and assertions that describe the customer experience.

The current reference API does not expose customer deletion. Use unique factory data, never mutate seeded customers, and make this constraint visible in the test review.

---

## Story 6 — Duplicate Customer Email Validation

As an authenticated user, I want duplicate customer emails to be rejected so that each customer account remains uniquely identifiable.

### Acceptance Criteria

- Given a customer already exists with a specific email
- When I create another customer using the same email
- Then the system should reject the request with a validation response
- And the response errors should explain that the email already exists

### Suggested API Tests

- `@api @customers duplicate email is rejected`

### Automation Notes

This is another strong API-first validation scenario. It tests a business rule without needing a long UI workflow.

---

## Story 7 — Reports Smoke and Contract Validation

As an authenticated user, I want to view sales and inventory reports so that I can understand store activity and stock status.

### Acceptance Criteria

- Given I am logged in
- When I open the Reports page
- Then sales report widgets should be visible
- And inventory report widgets should be visible
- And the reports API should return the expected response structure

### Suggested UI Tests

- `@ui @reports reports page displays sales and inventory widgets`

### Suggested API Tests

- `@api @reports sales report returns expected contract shape`
- `@api @reports inventory report returns expected contract shape`

### Automation Notes

For the initial pass, focus on contract shape and visible widgets. Exact report calculations are out of scope until the framework controls order creation and refund scenarios.

---

## Story 8 — Protected API Access

As a system, I want protected API endpoints to require authentication so that unauthenticated users cannot access business data.

### Acceptance Criteria

- Given I am not logged in
- When I request protected product, customer, order, or report endpoints
- Then the API should return an authentication error

### Suggested API Tests

- `@api @auth protected products endpoint requires authentication`
- `@api @auth protected reports endpoint requires authentication`

### Automation Notes

This is a good API-only assignment. It reinforces the idea that not all valuable automation needs a browser.

---

# Coverage Map

- Authentication and smoke coverage provide completed reference examples.
- Product API and UI coverage provide completed architecture examples plus one required validation extension.
- Customer API coverage is complete; customer UI creation is a required exercise.
- Reports API coverage is complete; reports UI smoke coverage is a required exercise.
- Protected endpoint coverage is a required API exercise.

---

# Definition of Done for Initial Automation Work

A test is considered acceptable when:

- It has a clear purpose.
- It uses meaningful tags such as `@smoke`, `@api`, `@ui`, `@products`, or `@customers`.
- It does not use hardcoded random shared data unless intentional.
- It uses a data factory for new entities.
- It keeps selectors inside page objects when the flow is UI-based.
- It uses API clients for setup and verification where appropriate.
- It validates meaningful outcomes, not just button clicks.
- It does not delete or modify seeded records unless the scenario explicitly requires it.
- It cleans up automation-created data when practical.
- Cleanup is protected by `finally` when the API supports deletion.
- It contains no arbitrary sleeps or execution-order dependency.
- `SUBMISSION.md` identifies whether a documented failure belongs to the environment, automation, product, or test data.

For exercise deliverables, checkpoints, and assessment criteria, see `docs/participant-workbook.md`.
