// Reglas del login sin dependencias (se prueban sin Supabase). Las llamadas reales están en features/auth.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Revisa el formulario antes de llamar al servidor. Devuelve el error a enseñar o null si está bien. */
export function validateLogin(email: string, password: string): string | null {
  const e = email.trim();
  if (!e) return 'Escribe tu email.';
  if (!EMAIL_RE.test(e)) return 'Ese email no parece válido.';
  if (!password) return 'Escribe tu contraseña.';
  return null;
}

interface AuthErrorLike {
  code?: string;
  name?: string;
  message?: string;
}

/** Traduce un error de Supabase Auth a un mensaje corto en español, sin detalles técnicos. */
export function loginErrorMessage(error: AuthErrorLike | null | undefined): string {
  if (error?.code === 'invalid_credentials') return 'Email o contraseña incorrectos.';
  if (error?.code === 'over_request_rate_limit') return 'Demasiados intentos. Espera un minuto y vuelve a probar.';
  if (error?.name === 'AuthRetryableFetchError') return 'No hay conexión con el servidor. Revisa tu internet.';
  return 'No se pudo iniciar sesión. Inténtalo de nuevo.';
}
