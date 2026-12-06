// Movimientos contra Supabase (falso): alta, error sin perder lo escrito, carga fallida y borrado.
import { expect, test, type Page } from '@playwright/test';
import { signedIn } from './auth';

const today = new Date().toISOString().slice(0, 10);

async function newExpense(page: Page, amount: string) {
  await page.goto('/#/movimientos');
  await page.reload();
  await page.locator('main').getByRole('button', { name: '− Gasto' }).click();
  await page.getByLabel('Cantidad en euros').fill(amount);
  await page.getByRole('dialog').getByLabel('Categoría').selectOption({ index: 1 });
  await page.getByLabel('Nota (opcional)').fill('Prueba robot');
}

test('crear un gasto lo guarda en Supabase sin mandar user_id', async ({ page }) => {
  const db = await signedIn(page);
  await newExpense(page, '12,50');
  await page.getByRole('dialog').getByRole('button', { name: 'Guardar', exact: true }).click();
  await expect(page.getByText(/Gasto de 12,50\s€ guardado/)).toBeVisible();
  expect(db.rows).toHaveLength(1);
  expect(db.inserts[0]).toMatchObject({ type: 'expense', amount: 12.5, note: 'Prueba robot', date: today });
  expect(db.inserts[0]).not.toHaveProperty('user_id');
  expect(db.inserts[0]).not.toHaveProperty('id');
  await expect(page.locator('main').getByText('Prueba robot')).toBeVisible();
});

test('si falla la conexión al guardar, lo dice y no pierde lo escrito', async ({ page }) => {
  const db = await signedIn(page);
  await newExpense(page, '30');
  db.offline = true;
  await page.getByRole('dialog').getByRole('button', { name: 'Guardar', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('No hay conexión con el servidor');
  await expect(page.getByLabel('Cantidad en euros')).toHaveValue('30');
  await expect(page.getByLabel('Nota (opcional)')).toHaveValue('Prueba robot');
  db.offline = false;
  await page.getByRole('dialog').getByRole('button', { name: 'Guardar', exact: true }).click();
  await expect(page.getByText(/Gasto de 30,00\s€ guardado/)).toBeVisible();
  expect(db.rows).toHaveLength(1);
});

test('si no se pueden cargar los movimientos, avisa y deja reintentar', async ({ page }) => {
  test.setTimeout(40_000);
  const db = await signedIn(page, { movements: [{ id: 'm1', type: 'income', amount: 1500, date: today, categoryId: 'nomina', note: 'Nómina robot' }] });
  db.offline = true;
  await page.goto('/#/movimientos');
  await expect(page.getByText('Cargando tus movimientos…')).toBeVisible();
  // Supabase reintenta las lecturas unos segundos antes de rendirse.
  await expect(page.getByText('No se pudieron cargar tus movimientos')).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText(/No hay conexión con el servidor/)).toBeVisible();
  db.offline = false;
  await page.getByRole('button', { name: 'Reintentar' }).click();
  await expect(page.locator('main').getByText('Nómina robot')).toBeVisible();
});

test('borrar un movimiento lo borra en Supabase', async ({ page }) => {
  const db = await signedIn(page, { movements: [{ id: 'm1', type: 'expense', amount: 9, date: today, categoryId: 'comida', note: 'Para borrar' }] });
  await page.goto('/#/movimientos');
  await page.reload();
  await page.locator('main').getByText('Para borrar').click();
  page.once('dialog', (d) => d.accept());
  await page.getByRole('dialog').getByRole('button', { name: 'Borrar' }).click();
  await expect(page.getByText('Movimiento borrado')).toBeVisible();
  expect(db.rows).toHaveLength(0);
  await expect(page.locator('main').getByText('Para borrar')).toHaveCount(0);
});
