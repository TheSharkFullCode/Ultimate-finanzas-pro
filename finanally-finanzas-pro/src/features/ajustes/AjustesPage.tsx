import { useRef, useState } from 'react';
import { PageHeader } from '../../components/ui/Bits';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Segmented, TextField } from '../../components/ui/Field';
import { downloadBackup, readBackup, storageKB } from '../../lib/storage';
import { useFinance } from '../../store/context';
import { useAuth } from '../auth/context';
import s from './Ajustes.module.css';

export function AjustesPage() {
  const { state, dispatch, toast } = useFinance();
  const { email, signOut } = useAuth();
  const fileRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(state.settings.name);

  const importFile = async (file?: File) => {
    if (!file) return;
    try {
      const data = await readBackup(file);
      if (!window.confirm('Vas a sustituir tus categorías, metas, presupuestos y ajustes por los de la copia. Tus movimientos (en Supabase) no cambian. ¿Seguir?')) return;
      dispatch({ type: 'data/replace', state: data });
      toast('Copia cargada correctamente');
    } catch (e) {
      toast(e instanceof Error ? e.message : 'No se pudo leer el archivo', 'error');
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const reset = () => {
    if (!window.confirm('¿Borrar tus metas, categorías y presupuestos de este navegador? Tus movimientos (en Supabase) no se borran. Te recomiendo descargar una copia antes.')) return;
    if (!window.confirm('Última confirmación: esto no se puede deshacer.')) return;
    dispatch({ type: 'data/reset' });
    toast('Categorías, metas y presupuestos borrados. Tus movimientos siguen en Supabase.');
  };

  return (
    <>
      <PageHeader title="Ajustes" subtitle="Apariencia, tu nombre y tus copias de seguridad." />
      <div className={s.grid}>
        <Card title="🎨 Apariencia">
          <Segmented
            label="Tema"
            value={state.settings.theme}
            onChange={(theme) => dispatch({ type: 'settings/update', patch: { theme } })}
            options={[{ value: 'light', label: '☀️ Claro' }, { value: 'dark', label: '🌙 Noche' }]}
          />
        </Card>

        <Card title="👤 Tu nombre">
          <form
            className={s.row}
            onSubmit={(e) => {
              e.preventDefault();
              dispatch({ type: 'settings/update', patch: { name: name.trim() || 'Oscar' } });
              toast('Nombre guardado');
            }}
          >
            <TextField label="Cómo te saluda la app" value={name} onChange={(e) => setName(e.target.value)} maxLength={24} />
            <Button type="submit" variant="secondary">Guardar</Button>
          </form>
        </Card>

        <Card title="💾 Copia de seguridad" subtitle="Tus movimientos están guardados en Supabase. Las categorías, metas, presupuestos y ajustes viven en este navegador: descarga una copia de vez en cuando por si cambias de PC o lo borras." className={s.wide}>
          <div className={s.actions}>
            <Button onClick={() => { downloadBackup(state); toast('Copia descargada'); }}>⬇️ Descargar copia</Button>
            <Button variant="secondary" onClick={() => fileRef.current?.click()}>⬆️ Cargar copia</Button>
            <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => importFile(e.target.files?.[0])} />
          </div>
          <p className={s.stats}>
            La copia guarda <b>{state.categories.length}</b> categorías y <b>{state.goals.length}</b> metas. Tus <b>{state.movements.length}</b> movimientos están en Supabase y no van en la copia.
          </p>
        </Card>

        <Card title="🧹 Limpieza automática" className={s.wide}>
          <p className={s.text}>
            Ya no hace falta: tus movimientos están en Supabase y se guardan todos, con todo el detalle, sin resumir ni borrar nada.
            En el navegador solo quedan categorías, metas, presupuestos y ajustes (<b>{storageKB(state)} KB</b> de unos 5.000 KB).
          </p>
        </Card>

        <Card title="🔐 Sesión" className={s.wide}>
          <div className={s.session}>
            <p className={s.text}>Has entrado como <b>{email}</b>.</p>
            <Button variant="secondary" onClick={() => { void signOut(); }}>Cerrar sesión</Button>
          </div>
        </Card>

        <Card title="🔒 Privacidad" className={s.wide}>
          <p className={s.text}>
            Entras con tu cuenta y tus movimientos se guardan en tu proyecto de Supabase: solo tu usuario puede verlos o tocarlos.
            Las categorías, metas y presupuestos siguen en este navegador. Sin anuncios.
          </p>
        </Card>

        <Card title="⚠️ Zona peligrosa" className={`${s.wide} ${s.danger}`}>
          <div className={s.actions}>
            <Button variant="danger" onClick={reset}>Borrar categorías, metas y presupuestos</Button>
          </div>
        </Card>
      </div>
    </>
  );
}
