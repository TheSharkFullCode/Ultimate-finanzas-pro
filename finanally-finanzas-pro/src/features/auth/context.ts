import { createContext, useContext } from 'react';

export interface AuthCtx {
  /** Email del usuario con sesión iniciada. */
  email: string;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthCtx | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthGate>');
  return ctx;
}
