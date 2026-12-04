// Formateo de cantidades y fechas en español.
import type { MonthKey } from '../types/finance';

const eur = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });
const eurShort = new Intl.NumberFormat('es-ES', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
});

export const money = (n: number) => eur.format(n);
export const moneyShort = (n: number) => eurShort.format(n);

export const percent = (n: number) => `${n.toLocaleString('es-ES', { maximumFractionDigits: 1 })} %`;

export const MONTHS = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];

export const monthLabel = ({ year, month }: MonthKey) => `${MONTHS[month]} ${year}`;
export const monthShort = (month: number) => MONTHS[month].slice(0, 3);

export function dayLabel(iso: string) {
  const d = new Date(`${iso}T12:00:00`);
  return d.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
}

export function todayISO() {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** Acepta "12,50" o "12.50" y devuelve un número, o NaN si no es válido. */
export function parseAmount(raw: string) {
  const clean = raw.trim().replace(/\s/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.');
  return clean === '' ? NaN : Number(clean);
}
