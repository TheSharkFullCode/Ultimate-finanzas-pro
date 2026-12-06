import { useState, type FormEvent } from 'react';
import { Button } from '../../components/ui/Button';
import { TextField } from '../../components/ui/Field';
import { loginErrorMessage, validateLogin } from '../../lib/auth';
import { supabase } from '../../lib/supabase';
import s from './LoginPage.module.css';

/** Pantalla de entrada: solo email y contraseña (los registros están desactivados en Supabase). */
export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const invalid = validateLogin(email, password);
    if (invalid) return setError(invalid);
    setBusy(true);
    setError(null);
    const { error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    // Si va bien, AuthGate recibe la sesión y enseña la app.
    if (authError) setError(loginErrorMessage(authError));
  };

  return (
    <main className={s.page}>
      <form className={s.card} onSubmit={submit} noValidate>
        <div className={s.logo} aria-hidden>💶</div>
        <h1 className={s.title}>Finanzas Pro</h1>
        <p className={s.subtitle}>Entra para ver tus cuentas.</p>
        <TextField label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} autoFocus />
        <TextField label="Contraseña" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p className={s.error} role="alert">{error}</p>}
        <Button type="submit" block disabled={busy}>{busy ? 'Entrando…' : 'Entrar'}</Button>
      </form>
    </main>
  );
}
