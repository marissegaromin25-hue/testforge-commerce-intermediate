import dotenv from 'dotenv';

dotenv.config();

export const env = {
  baseUrl: process.env.BASE_URL ?? 'http://localhost:4173',
  apiBaseUrl: process.env.API_BASE_URL ?? process.env.BASE_URL ?? 'http://localhost:4173',
  email: process.env.E2E_EMAIL ?? 'admin@testforge.local',
  password: process.env.E2E_PASSWORD ?? 'Password123!'
};
