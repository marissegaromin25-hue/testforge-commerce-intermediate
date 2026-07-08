import { test, expect } from '../../../src/fixtures/api.fixtures';
import { env } from '../../../src/config/env';
import { invalidAuth } from '../../../src/data/invalidAuth.data';


test.describe('Story 1 - API Login', () => {

  test('@smoke @api @auth valid user can login through API', async ({ authApi }) => {
    const result = await authApi.login(env.email, env.password);

    expect(result.message).toBe('Login successful.');
    expect(result.user.email).toBe(env.email);
  });

  test('@api @auth invalid user cannot login through API', async ({ authApi }) => {
    const result = await authApi.loginExpectFailure(
      invalidAuth.wrongCredentials.email,
      invalidAuth.wrongCredentials.password
    );

    expect(result.message).toBe('Invalid email or password.');

  });

});


test.describe('Story 8 - Protected API Access', () => {

  test('@api @auth protected products endpoint requires authentication', async ({ unauthenticatedApiContext }) => {
    const response = await test.step('Request products endpoint without authentication', async () => {
      return await unauthenticatedApiContext.get('/api/products');
    });

    await test.step('Verify authentication error is returned', async () => {
      expect(response.status()).toBe(401);
    });
  });

  test('@api @auth protected reports endpoint requires authentication', async ({ unauthenticatedApiContext }) => {
    const response = await test.step('Request reports endpoint without authentication', async () => {
      return await unauthenticatedApiContext.get('/api/reports/sales');
    });

    await test.step('Verify authentication error is returned', async () => {
      expect(response.status()).toBe(401);
    });
  });

});



