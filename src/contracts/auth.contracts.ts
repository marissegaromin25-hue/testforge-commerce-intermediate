import { z } from 'zod';

export const UserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().email(),
  role: z.string()
});

export const LoginResponseSchema = z.object({
  message: z.string(),
  user: UserSchema
});

export const ErrorResponseSchema = z.object({
  message: z.string()
});


