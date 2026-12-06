// Supabase falso para el robot: guarda los movimientos en memoria y entiende las peticiones que hace la app.
import type { Page, Route } from '@playwright/test';

export interface MockRow {
  id: string;
  type: string;
  amount: number;
  date: string;
  category_id: string;
  note: string;
  method: string;
  archived: boolean;
}

export interface MockOptions {
  /** Movimientos que ya hay en Supabase, en formato de la app (categoryId). */
  movements?: { id: string; type: string; amount: number; date: string; categoryId: string; note?: string; method?: string }[];
}

export interface MockDb {
  rows: MockRow[];
  /** Cuerpos recibidos en cada alta (para comprobar qué manda la app). */
  inserts: Record<string, unknown>[];
  /** true = las peticiones a la base de datos fallan como si no hubiera internet. */
  offline: boolean;
}

const json = (route: Route, status: number, body: unknown) =>
  route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });

/** Filtros simples de PostgREST: ?id=eq.X&type=neq.saving */
function matches(row: MockRow, params: URLSearchParams) {
  for (const [key, value] of params) {
    if (!(key in row)) continue;
    const [op, ...rest] = value.split('.');
    const v = rest.join('.');
    const cell = String(row[key as keyof MockRow]);
    if (op === 'eq' && cell !== v) return false;
    if (op === 'neq' && cell === v) return false;
  }
  return true;
}

export async function mockSupabase(page: Page, opts: MockOptions = {}): Promise<MockDb> {
  const db: MockDb = {
    rows: (opts.movements ?? []).map((m) => ({
      id: m.id, type: m.type, amount: m.amount, date: m.date, category_id: m.categoryId,
      note: m.note ?? '', method: m.method ?? 'Tarjeta', archived: false,
    })),
    inserts: [],
    offline: false,
  };
  let next = 1;

  await page.route('https://*.supabase.co/**', async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    if (url.pathname.endsWith('/auth/v1/logout')) return route.fulfill({ status: 204 });
    if (!url.pathname.endsWith('/rest/v1/movements')) return route.abort();
    if (db.offline) return route.abort('internetdisconnected');

    const single = (req.headers()['accept'] ?? '').includes('vnd.pgrst.object');
    const found = db.rows.filter((r) => matches(r, url.searchParams));
    const method = req.method();

    if (method === 'GET') return json(route, 200, [...found].sort((a, b) => b.date.localeCompare(a.date)));
    if (method === 'POST') {
      const body = req.postDataJSON() as Record<string, unknown>;
      db.inserts.push(body);
      const row = { ...(body as Omit<MockRow, 'id' | 'archived'>), id: `00000000-0000-4000-8000-${String(next++).padStart(12, '0')}`, archived: false };
      db.rows.push(row);
      return json(route, 201, single ? row : [row]);
    }
    if (method === 'PATCH') {
      const patch = req.postDataJSON() as Partial<MockRow>;
      found.forEach((r) => Object.assign(r, patch));
      return json(route, 200, single ? found[0] : found);
    }
    if (method === 'DELETE') {
      db.rows = db.rows.filter((r) => !found.includes(r));
      return route.fulfill({ status: 204 });
    }
    return route.abort();
  });
  return db;
}
