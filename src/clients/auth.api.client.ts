import type { APIRequestContext } from '@playwright/test';
import { expect } from '@playwright/test';
import { LoginResponseSchema, ErrorResponseSchema } from '../contracts/auth.contracts';

export class AuthApiClient {
  constructor(private readonly request: APIRequestContext) {}

  async login(email: string, password: string) {
    const response = await this.request.post('/api/auth/login', {
      data: { email, password }
    });

    expect(response.status(), 'login should return 200').toBe(200);
    return LoginResponseSchema.parse(await response.json());
  }

  async loginExpectFailure(email: string, password: string) {
    const response = await this.request.post('/api/auth/login', {
      data: { email, password }
    });
    expect(response.status(), 'login should return 401').toBe(401);
    return ErrorResponseSchema.parse(await response.json());
  }

  async logout() {
    const response = await this.request.post('/api/auth/logout');
    expect(response.status(), 'logout should return 200').toBe(200);
    return response.json();
  }
}
