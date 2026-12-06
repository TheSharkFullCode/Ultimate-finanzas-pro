import { describe, expect, it } from 'vitest';
import { loginErrorMessage, validateLogin } from './auth';

describe('validateLogin', () => {
  it('pide el email si está vacío', () => {
    expect(validateLogin('  ', 'secreta')).toBe('Escribe tu email.');
  });

  it('rechaza un email sin forma de email', () => {
    expect(validateLogin('oscar', 'secreta')).toBe('Ese email no parece válido.');
  });

  it('pide la contraseña si está vacía', () => {
    expect(validateLogin('oscar@ejemplo.com', '')).toBe('Escribe tu contraseña.');
  });

  it('da por buenos un email y una contraseña normales (ignora espacios del email)', () => {
    expect(validateLogin('  oscar@ejemplo.com ', 'secreta')).toBeNull();
  });
});

describe('loginErrorMessage', () => {
  it('credenciales malas → mensaje claro en español', () => {
    expect(loginErrorMessage({ code: 'invalid_credentials', message: 'Invalid login credentials' }))
      .toBe('Email o contraseña incorrectos.');
  });

  it('demasiados intentos → pide esperar', () => {
    expect(loginErrorMessage({ code: 'over_request_rate_limit', message: 'x' }))
      .toBe('Demasiados intentos. Espera un minuto y vuelve a probar.');
  });

  it('sin conexión → lo dice', () => {
    expect(loginErrorMessage({ name: 'AuthRetryableFetchError', message: 'Failed to fetch' }))
      .toBe('No hay conexión con el servidor. Revisa tu internet.');
  });

  it('cualquier otro error → mensaje genérico (no enseña detalles técnicos)', () => {
    expect(loginErrorMessage({ message: 'boom' })).toBe('No se pudo iniciar sesión. Inténtalo de nuevo.');
    expect(loginErrorMessage(null)).toBe('No se pudo iniciar sesión. Inténtalo de nuevo.');
  });
});
