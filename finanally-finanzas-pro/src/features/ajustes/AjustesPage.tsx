import { useRef, useState } from 'react';
import { PageHeader } from '../../components/ui/Bits';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Segmented, TextField } from '../../components/ui/Field';
import { DETAIL_MONTHS, daysSinceClose, storageKB } from '../../lib/archive';
import { dayLabel } from '../../lib/format';
import { downloadBackup, readBackup } from '../../lib/storage';
import { useFinance } from '../../store/context';
import { useAuth } from '../auth/context';
import s from './Ajustes.module.css';

export function AjustesPage() {
  const { state, dispatch, toast } = useFinance();
  const { email, signOut } = useAuth();
  const fileRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(state.settings.name);
  const days = daysSinceClose(state);

  const importFile = async (file?: File) => {
    if (!file) return;
    try {
      const data = await readBackup(file);
      if (!window.confirm(`Vas a cargar ${data.movements.length} movimientos y sustituir los datos actuales. ¿Seguir?`)) return;
      dispatch({ type: 'data/replace', state: data });
      toast('Copia cargada correctamente');
    } catch (e) {
      toast(e instanceof Error ? e.message : 'No se pudo leer el archivo', 'error');
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const reset = () => {
    if (!window.confirm('¿Borrar TODOS tus movimientos, metas, categorías y presupuestos? Te recomiendo descargar una copia antes.')) return;
    if (!window.confirm('Última confirmación: esto no se puede deshacer.')) return;
    dispatch({ type: 'data/reset' });
    toast('Datos borrados. La app está como nueva.');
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

        <Card title="💾 Copia de seguridad" subtitle="Tus datos viven solo en este navegador. Descarga una copia de vez en cuando por si cambias de PC o borras el navegador." className={s.wide}>
          <div className={s.actions}>
            <Button onClick={() => { downloadBackup(state); toast('Copia descargada'); }}>⬇️ Descargar copia</Button>
            <Button variant="secondary" onClick={() => fileRef.current?.click()}>⬆️ Cargar copia</Button>
            <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => importFile(e.target.files?.[0])} />
          </div>
          <p className={s.stats}>
            Ahora mismo hay <b>{state.movements.length}</b> movimientos, <b>{state.categories.length}</b> categorías y <b>{state.goals.length}</b> metas guardadas.
          </p>
        </Card>

        <Card
          title="🧹 Limpieza automática"
          subtitle={`No tienes que hacer nada: una vez por semana, al abrir la app, se resumen solos los meses con más de ${DETAIL_MONTHS} meses. Los últimos ${DETAIL_MONTHS} meses se guardan con todo el detalle y tus saldos, informes y metas no cambian.`}
          className={s.wide}
        >
          <p className={s.text}>
            Última limpieza: <b>{state.settings.lastClose ? `${dayLabel(state.settings.lastClose)} (${days === 0 ? 'hoy' : days === 1 ? 'ayer' : `hace ${days} días`})` : 'todavía ninguna'}</b> ·
            Espacio usado en el navegador: <b>{storageKB(state)} KB</b> de unos 5.000 KB.
          </p>
          <p className={s.stats}>¿Quieres guardar tu registro completo en el PC? Usa “⬇️ Descargar copia” de arriba cuando te apetezca.</p>
        </Card>

        <Card title="🔐 Sesión" className={s.wide}>
          <div className={s.session}>
            <p className={s.text}>Has entrado como <b>{email}</b>.</p>
            <Button variant="secondary" onClick={() => { void signOut(); }}>Cerrar sesión</Button>
          </div>
        </Card>

        <Card title="🔒 Privacidad" className={s.wide}>
          <p className={s.text}>
            Entras con tu cuenta, pero tus movimientos siguen guardados solo en este navegador: no se suben a ningún servidor
            ni hay anuncios. El siguiente paso de la hoja de ruta es guardarlos también en Supabase para verlos en el móvil.
          </p>
        </Card>

        <Card title="⚠️ Zona peligrosa" className={`${s.wide} ${s.danger}`}>
          <div className={s.actions}>
            <Button variant="danger" onClick={reset}>Borrar todos los datos</Button>
          </div>
        </Card>
      </div>
    </>
  );
}
