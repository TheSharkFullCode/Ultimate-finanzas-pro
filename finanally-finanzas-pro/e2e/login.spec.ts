// Login: sin sesión solo se ve el login; con sesión, la app; cerrar sesión vuelve al login.
import { expect, test } from '@playwright/test';
import { blockSupabase, signedIn, TEST_EMAIL } from './auth';

test('sin sesión solo se ve la pantalla de login', async ({ page }) => {
  await blockSupabase(page);
  await page.goto('/#/movimientos');
  await expect(page.getByRole('heading', { name: 'Finanzas Pro' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Entrar' })).toBeVisible();
  await expect(page.getByRole('navigation')).toHaveCount(0);
});

test('valida el formulario y traduce el error de credenciales', async ({ page }) => {
  await page.route('**/auth/v1/token**', (route) => route.fulfill({
    status: 400,
    contentType: 'application/json',
    body: JSON.stringify({ code: 'invalid_credentials', error_code: 'invalid_credentials', msg: 'Invalid login credentials' }),
  }));
  await page.goto('/');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.getByRole('alert')).toHaveText('Escribe tu email.');
  await page.getByLabel('Email').fill('oscar@ejemplo.com');
  await page.getByLabel('Contraseña').fill('mala');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.getByRole('alert')).toHaveText('Email o contraseña incorrectos.');
});

test('con sesión se ve la app, sigue tras recargar y se puede cerrar sesión', async ({ page }) => {
  await signedIn(page);
  await page.goto('/#/ajustes');
  await page.reload();
  await expect(page.getByText(TEST_EMAIL)).toBeVisible();
  await page.evaluate(() => sessionStorage.setItem('e2e-signed-out', '1'));
  await page.getByRole('button', { name: 'Cerrar sesión' }).click();
  await expect(page.getByRole('button', { name: 'Entrar' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Entrar' })).toBeVisible();
});
