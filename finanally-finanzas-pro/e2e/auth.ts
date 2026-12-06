// Ayudas de login para el robot: nunca habla con el Supabase real.
import type { Page } from '@playwright/test';
import { mockSupabase, type MockDb, type MockOptions } from './supabaseMock';

export const REF = 'xkyeptrcvmecvspjlamd';
export const TEST_EMAIL = 'robot@finanzas.test';

const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString('base64url');

/** Sesión falsa que caduca dentro de un año: Supabase la acepta sin llamar al servidor. */
function fakeSession() {
  const exp = Math.floor(Date.now() / 1000) + 365 * 24 * 3600;
  const user = { id: '00000000-0000-4000-8000-000000000001', aud: 'authenticated', role: 'authenticated', email: TEST_EMAIL };
  const jwt = `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ sub: user.id, exp, role: 'authenticated', email: TEST_EMAIL })}.firma`;
  return { access_token: jwt, refresh_token: 'refresh-falso', token_type: 'bearer', expires_in: 3600, expires_at: exp, user };
}

/** Sustituye Supabase por uno falso en memoria (sin sesión). */
export const blockSupabase = (page: Page, opts?: MockOptions) => mockSupabase(page, opts);

/** Entra en la app con sesión ya iniciada y un Supabase falso. Devuelve la "base de datos" falsa. */
export async function signedIn(page: Page, opts?: MockOptions): Promise<MockDb> {
  const db = await mockSupabase(page, opts);
  await page.addInitScript(([key, value]) => {
    if (!sessionStorage.getItem('e2e-signed-out')) localStorage.setItem(key, value);
  }, [`sb-${REF}-auth-token`, JSON.stringify(fakeSession())] as const);
  return db;
}
