// Datos de arranque. Para cambiar categorías o metas iniciales, se edita SOLO este archivo.
import type { Category, FinanceState, Goal, PayMethod } from '../types/finance';

export const INCOME_CATEGORIES: Category[] = [
  { id: 'nomina', name: 'Nómina', type: 'income', emoji: '💼', color: '#0E9F6E' },
  { id: 'segundo-trabajo', name: 'Segundo trabajo', type: 'income', emoji: '🧰', color: '#14B8A6' },
  { id: 'extra', name: 'Extra', type: 'income', emoji: '✨', color: '#22C55E' },
  { id: 'freelance', name: 'Freelance', type: 'income', emoji: '💻', color: '#06B6D4' },
  { id: 'retirada-ahorro', name: 'Retirada de ahorro', type: 'income', emoji: '🏧', color: '#84CC16' },
  { id: 'otros-ingresos', name: 'Otros ingresos', type: 'income', emoji: '➕', color: '#10B981' },
];

export const EXPENSE_CATEGORIES: Category[] = [
  { id: 'alquiler', name: 'Alquiler', type: 'expense', emoji: '🏠', color: '#6366F1', fixed: true },
  { id: 'luz', name: 'Luz', type: 'expense', emoji: '💡', color: '#F59E0B', fixed: true },
  { id: 'agua', name: 'Agua', type: 'expense', emoji: '💧', color: '#38BDF8', fixed: true },
  { id: 'telefono', name: 'Teléfono e internet', type: 'expense', emoji: '📱', color: '#8B5CF6', fixed: true },
  { id: 'prestamos', name: 'Préstamos', type: 'expense', emoji: '🏦', color: '#0EA5E9', fixed: true },
  { id: 'impuestos', name: 'Impuestos', type: 'expense', emoji: '📋', color: '#64748B', fixed: true },
  { id: 'hucha-comun', name: 'Hucha común', type: 'expense', emoji: '🐷', color: '#EC4899', fixed: true },
  { id: 'comida', name: 'Supermercado', type: 'expense', emoji: '🛒', color: '#F97316' },
  { id: 'transporte', name: 'Transporte', type: 'expense', emoji: '⛽', color: '#EF4444' },
  { id: 'ocio', name: 'Cenas y ocio', type: 'expense', emoji: '🍽️', color: '#D946EF' },
  { id: 'ropa', name: 'Ropa y calzado', type: 'expense', emoji: '👟', color: '#A855F7' },
  { id: 'hogar', name: 'Hogar e higiene', type: 'expense', emoji: '🧴', color: '#14B8A6' },
  { id: 'salud', name: 'Salud', type: 'expense', emoji: '🩺', color: '#F43F5E' },
  { id: 'formacion', name: 'Formación', type: 'expense', emoji: '🎓', color: '#3B82F6' },
  { id: 'suscripciones', name: 'Suscripciones', type: 'expense', emoji: '🔁', color: '#7C3AED' },
  { id: 'vacaciones', name: 'Vacaciones', type: 'expense', emoji: '✈️', color: '#06B6D4' },
  { id: 'imprevistos', name: 'Imprevistos', type: 'expense', emoji: '⚠️', color: '#DC2626' },
  { id: 'otros-gastos', name: 'Otros gastos', type: 'expense', emoji: '📦', color: '#94A3B8' },
];

export const DEFAULT_GOALS: Goal[] = [
  { id: 'bote-72k', name: 'Bote 72K · Entrada del piso', emoji: '🏡', color: '#4F46E5', target: 72000, initial: 0 },
  { id: 'caixabank', name: 'Fondo CaixaBank', emoji: '🔵', color: '#0284C7', target: 0, initial: 0 },
  { id: 'openbank', name: 'Fondo Openbank', emoji: '🔴', color: '#E11D48', target: 0, initial: 0 },
];

export const PAY_METHODS: PayMethod[] = ['Tarjeta', 'Efectivo', 'Transferencia', 'Bizum', 'Domiciliación'];

/** Paleta para categorías y metas nuevas. */
export const COLOR_CHOICES = [
  '#4F46E5', '#0EA5E9', '#14B8A6', '#0E9F6E', '#84CC16', '#F59E0B',
  '#F97316', '#EF4444', '#EC4899', '#D946EF', '#8B5CF6', '#64748B',
];

export const EMOJI_CHOICES = [
  '🏠', '💡', '🛒', '⛽', '🍽️', '👟', '🩺', '🎓', '✈️', '🎁', '🐶', '🎮',
  '📚', '💪', '🚗', '🧾', '💼', '✨', '💻', '🏧', '🐷', '📦', '🔁', '⚠️',
];

export const STORAGE_KEY = 'finanzas-pro:v1';

export function createInitialState(): FinanceState {
  return {
    version: 1,
    movements: [],
    categories: [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES],
    goals: DEFAULT_GOALS,
    budgets: {},
    settings: { theme: 'light', name: 'Oscar' },
  };
}
