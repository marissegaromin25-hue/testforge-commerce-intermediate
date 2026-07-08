import { test, expect } from '@playwright/test';

test('@smoke @api health endpoint returns service status', async ({ request }) => {
  const response = await request.get('/api/health');

  expect(response.status()).toBe(200);
  const body = await response.json();
  expect(body.status).toBe('ok');
  expect(body.service).toBe('testforge-commerce');
});