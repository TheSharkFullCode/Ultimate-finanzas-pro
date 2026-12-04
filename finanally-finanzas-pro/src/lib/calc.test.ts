// Tests de las cuentas: cada cifra visible de la app sale de aquí.
import { describe, expect, it } from 'vitest';
import type { Category, Movement } from '../types/finance';
import { accountBalance, carryOver, categoryRanking, monthSummary } from './calc';

const cats: Category[] = [
  { id: 'comida', name: 'Supermercado', type: 'expense', emoji: '🛒', color: '#f00' },
  { id: 'ocio', name: 'Ocio', type: 'expense', emoji: '🍽️', color: '#0f0' },
  { id: 'nomina', name: 'Nómina', type: 'income', emoji: '💼', color: '#00f' },
];

let n = 0;
const mov = (type: Movement['type'], categoryId: string, amount: number, date: string): Movement => ({
  id: String(++n), type, categoryId, amount, date, note: '', method: 'Tarjeta',
});

const data: Movement[] = [
  mov('income', 'nomina', 1000, '2026-11-01'),
  mov('expense', 'comida', 300, '2026-11-05'),
  mov('expense', 'ocio', 100, '2026-11-10'),
  mov('income', 'nomina', 1200, '2026-12-01'),
  mov('expense', 'comida', 200, '2026-12-03'),
  mov('expense', 'comida', 50, '2026-12-20'),
  mov('expense', 'ocio', 150, '2026-12-21'),
  mov('saving', 'bote', 100, '2026-12-22'),
];
const NOV = { year: 2026, month: 10 };
const DIC = { year: 2026, month: 11 };

describe('saldo', () => {
  it('lo que sobra un mes pasa al siguiente', () => {
    expect(carryOver(data, DIC)).toBe(600); // 1000 − 300 − 100
    expect(accountBalance(data, DIC)).toBe(600 + 1200 - 400 - 100);
  });
  it('sin meses anteriores no hay arrastre', () => {
    expect(carryOver(data, NOV)).toBe(0);
  });
});

describe('ranking por categoría (del mes, no acumulado)', () => {
  it('solo cuenta el mes pedido', () => {
    const rows = categoryRanking(data, cats, DIC, 'expense');
    expect(rows.map((r) => [r.category.id, r.total])).toEqual([
      ['comida', 250],
      ['ocio', 150],
    ]);
  });
  it('calcula el % del mes y la comparación con el mes anterior', () => {
    const [comida, ocio] = categoryRanking(data, cats, DIC, 'expense');
    expect(comida.share).toBe(62.5);
    expect(comida.previous).toBe(300);
    expect(comida.change).toBe(-50); // 50 € menos que en noviembre
    expect(ocio.change).toBe(50); // 50 € más
  });
  it('incluye categorías que el mes anterior tuvieron gasto y este no', () => {
    const rows = categoryRanking(data, cats, { year: 2027, month: 0 }, 'expense');
    expect(rows.every((r) => r.total === 0)).toBe(true);
    expect(rows.map((r) => r.category.id).sort()).toEqual(['comida', 'ocio']);
  });
  it('los ingresos también van por mes', () => {
    const [nomina] = categoryRanking(data, cats, DIC, 'income');
    expect(nomina.total).toBe(1200);
    expect(nomina.change).toBe(200);
  });
  it('el total del ranking cuadra con el resumen del mes', () => {
    const total = categoryRanking(data, cats, DIC, 'expense').reduce((a, r) => a + r.total, 0);
    expect(total).toBe(monthSummary(data, DIC).expense);
  });
});
