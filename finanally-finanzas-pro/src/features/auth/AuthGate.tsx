import { useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../../lib/supabase';
import { AuthContext } from './context';
import { LoginPage } from './LoginPage';

/**
 * Puerta de la app: sin sesión solo se ve el login; con sesión, la app normal.
 * Supabase guarda la sesión en el navegador, así que sobrevive a recargar.
 */
export function AuthGate({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null | undefined>(undefined);

  useEffect(() => {
    // INITIAL_SESSION llega al suscribirse: cubre la carga inicial y cualquier login/logout posterior.
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  const value = useMemo(
    () => (session ? {
      email: session.user.email ?? '',
      // 'local' cierra siempre en este dispositivo (aunque no haya internet) y revoca esta sesión en el servidor.
      signOut: async () => { await supabase.auth.signOut({ scope: 'local' }); },
    } : null),
    [session],
  );

  if (session === undefined) return null; // un instante, mientras lee la sesión guardada
  if (!value) return <LoginPage />;
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
