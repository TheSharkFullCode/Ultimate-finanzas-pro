import { createClient } from '@supabase/supabase-js';

/**
 * Cliente único de Supabase. Lee la URL y la clave publicable de `.env.local`.
 * De momento la app sigue guardando en localStorage (ver `storage.ts`).
 */
function requireEnv(name: 'VITE_SUPABASE_URL' | 'VITE_SUPABASE_PUBLISHABLE_KEY'): string {
  const value = import.meta.env[name];
  if (!value) {
    throw new Error(
      `Falta la variable de entorno ${name}. Añádela a .env.local (junto a package.json) y reinicia "npm run dev".`,
    );
  }
  return value;
}

export const supabase = createClient(
  requireEnv('VITE_SUPABASE_URL'),
  requireEnv('VITE_SUPABASE_PUBLISHABLE_KEY'),
);
