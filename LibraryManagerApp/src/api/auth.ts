import type { AuthData, Credentials, ApiError } from '../types';

/**
 * Dummy token-based auth so the app runs anywhere. Swapping in a real endpoint
 * later only means changing the bodies of these two functions.
 */

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function makeFakeToken(email: string): string {
  const encoded = email.replace(/[^a-zA-Z0-9]/g, '');
  const random = Math.random().toString(36).slice(2);
  return `dummy.${encoded}.${random}`;
}

export async function signIn({ email, password }: Credentials): Promise<AuthData> {
  await delay(700);
  if (!email || !password) {
    const err: ApiError = { type: 'validation', message: 'Email and password are required.' };
    throw err;
  }
  if (password.length < 4) {
    const err: ApiError = { type: 'validation', message: 'Invalid credentials.' };
    throw err;
  }
  return { token: makeFakeToken(email), user: { id: 'u1', email, name: email.split('@')[0] } };
}

export async function signUp({ email, password }: Credentials): Promise<AuthData> {
  await delay(700);
  if (!email || !password) {
    const err: ApiError = { type: 'validation', message: 'Email and password are required.' };
    throw err;
  }
  return { token: makeFakeToken(email), user: { id: 'u1', email, name: email.split('@')[0] } };
}
