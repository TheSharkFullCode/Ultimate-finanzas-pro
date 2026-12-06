// Informes: los rankings son del mes elegido (no acumulados) y cuadran con Movimientos.
import { expect, test, type Page } from '@playwright/test';
import { signedIn } from './auth';

const pad = (n: number) => String(n).padStart(2, '0');
const now = new Date();
const thisMonth = `${now.getFullYear()}-${pad(now.getMonth() + 1)}`;
const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
const prevMonth = `${prev.getFullYear()}-${pad(prev.getMonth() + 1)}`;

const mov = (id: string, type: string, categoryId: string, amount: number, date: string) => ({
  id, type, categoryId, amount, date, note: '', method: 'Tarjeta',
});

const movements = [
  mov('1', 'income', 'nomina', 1000, `${prevMonth}-01`),
  mov('2', 'expense', 'comida', 300, `${prevMonth}-05`),
  mov('3', 'income', 'nomina', 1200, `${thisMonth}-01`),
  mov('4', 'expense', 'comida', 200, `${thisMonth}-02`),
  mov('5', 'expense', 'comida', 50, `${thisMonth}-03`),
];

async function seed(page: Page) {
  await signedIn(page);
  await page.goto('/');
  await page.evaluate((m) => {
    const s = JSON.parse(localStorage.getItem('finanzas-pro:v1')!);
    s.movements = m;
    s.settings.lastClose = new Date().toISOString().slice(0, 10);
    localStorage.setItem('finanzas-pro:v1', JSON.stringify(s));
  }, movements);
}

/** El € va con espacio de no separación: se busca con \s. */
const eur = (n: string) => new RegExp(`^${n}\\s€$`);
const eurIn = (n: string) => new RegExp(`${n}\\s€`);

async function open(page: Page, route: string) {
  await page.goto(`/#/${route}`);
  await page.reload();
}

test('el ranking de gastos muestra solo el mes y lo compara con el anterior', async ({ page }) => {
  await seed(page);
  await open(page, 'informes');
  const gastos = page.locator('section', { hasText: 'Ranking de gastos' });
  await expect(gastos.getByText('Supermercado')).toBeVisible();
  await expect(gastos.getByText(eur('250,00')).first()).toBeVisible(); // 200 + 50, no 550 acumulado
  await expect(gastos.getByText(eur('550,00'))).toHaveCount(0);
  await expect(gastos.getByText(new RegExp(`50,00\\s€ menos que en`)).first()).toBeVisible();

  const ingresos = page.locator('section', { hasText: 'De dónde viene el dinero' });
  await expect(ingresos.getByText(eur('1200,00')).first()).toBeVisible();
  await expect(ingresos.getByText(new RegExp(`200,00\\s€ más que en`)).first()).toBeVisible();
});

test('al cambiar de mes, el ranking cambia', async ({ page }) => {
  await seed(page);
  await open(page, 'informes');
  await page.locator('#detalle-mes').getByRole('button', { name: 'Mes anterior' }).click();
  const gastos = page.locator('section', { hasText: 'Ranking de gastos' });
  await expect(gastos.getByText(eur('300,00')).first()).toBeVisible();
});

test('el total del ranking cuadra con Movimientos', async ({ page }) => {
  await seed(page);
  await open(page, 'movimientos');
  await expect(page.locator('main').getByText(eur('250,00')).first()).toBeVisible();
  await open(page, 'informes');
  const total = page.locator('section', { hasText: 'Ranking de gastos' }).locator('strong').first();
  await expect(total).toHaveText(eurIn('250,00'));
});
