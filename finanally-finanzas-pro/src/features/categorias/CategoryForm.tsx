import { useState } from 'react';
import { Button } from '../../components/ui/Button';
import { Segmented, SelectField, TextField } from '../../components/ui/Field';
import { Modal } from '../../components/ui/Modal';
import { COLOR_CHOICES, EMOJI_CHOICES } from '../../data/defaults';
import { slug } from '../../lib/id';
import { moveCategory } from '../../lib/movementsApi';
import { useFinance } from '../../store/context';
import type { Category } from '../../types/finance';
import { Swatches } from './Swatches';
import s from './Categorias.module.css';

export function CategoryForm({ category, defaultType, onClose }: { category?: Category; defaultType: 'income' | 'expense'; onClose: () => void }) {
  const { state, dispatch, toast } = useFinance();
  const [type, setType] = useState(category?.type ?? defaultType);
  const [name, setName] = useState(category?.name ?? '');
  const [emoji, setEmoji] = useState(category?.emoji ?? '📦');
  const [color, setColor] = useState(category?.color ?? COLOR_CHOICES[0]);
  const [fixed, setFixed] = useState(category?.fixed ?? false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const siblings = state.categories.filter((c) => c.type === type && c.id !== category?.id);
  const [moveTo, setMoveTo] = useState(siblings[siblings.length - 1]?.id ?? '');
  const used = category ? state.movements.filter((m) => m.categoryId === category.id).length : 0;

  const save = () => {
    const clean = name.trim();
    if (!clean) return setError('Ponle un nombre.');
    if (siblings.some((c) => c.name.toLowerCase() === clean.toLowerCase())) return setError('Ya existe una categoría con ese nombre.');
    dispatch({
      type: 'category/save',
      category: { id: category?.id ?? slug(clean), name: clean, type, emoji, color, fixed: type === 'expense' ? fixed : undefined },
    });
    toast(category ? 'Categoría actualizada' : 'Categoría creada');
    onClose();
  };

  const remove = async () => {
    if (!category || busy) return;
    if (!moveTo) return toast('Necesitas al menos otra categoría del mismo tipo', 'error');
    const target = siblings.find((c) => c.id === moveTo)?.name;
    const msg = used ? `¿Borrar "${category.name}"? Sus ${used} movimientos pasarán a "${target}".` : `¿Borrar "${category.name}"?`;
    if (!window.confirm(msg)) return;
    // Primero se mueven sus movimientos en Supabase; si falla, la categoría no se toca.
    if (used) {
      setBusy(true);
      try {
        await moveCategory(category.id, moveTo);
      } catch (e) {
        setBusy(false);
        return toast(e instanceof Error ? e.message : 'No se pudo borrar la categoría.', 'error');
      }
    }
    dispatch({ type: 'category/remove', id: category.id, moveTo });
    toast('Categoría borrada');
    onClose();
  };

  return (
    <Modal
      title={category ? 'Editar categoría' : 'Nueva categoría'}
      onClose={onClose}
      footer={
        <>
          {category && <Button variant="danger" onClick={() => { void remove(); }} className={s.left} disabled={busy}>Borrar</Button>}
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button onClick={save}>Guardar</Button>
        </>
      }
    >
      <div className={s.stack}>
        {!category && (
          <Segmented
            label="Tipo"
            value={type}
            onChange={setType}
            options={[{ value: 'expense', label: 'Gasto', tone: 'expense' }, { value: 'income', label: 'Ingreso', tone: 'income' }]}
          />
        )}
        <TextField label="Nombre" value={name} onChange={(e) => setName(e.target.value)} error={error} maxLength={30} placeholder="Ej.: Gimnasio" />
        {type === 'expense' && (
          <label className={s.check}>
            <input type="checkbox" checked={fixed} onChange={(e) => setFixed(e.target.checked)} />
            Es un gasto fijo de cada mes (aparecerá en la lista de pagos del Inicio)
          </label>
        )}
        <Swatches emoji={emoji} color={color} emojis={EMOJI_CHOICES} onEmoji={setEmoji} onColor={setColor} />
        {category && used > 0 && (
          <SelectField label="Si la borras, sus movimientos pasan a…" value={moveTo} onChange={(e) => setMoveTo(e.target.value)}>
            {siblings.map((c) => <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>)}
          </SelectField>
        )}
      </div>
    </Modal>
  );
}
