import { useState } from 'react';
import { Button } from '../../components/ui/Button';
import { TextField } from '../../components/ui/Field';
import { Modal } from '../../components/ui/Modal';
import { COLOR_CHOICES, EMOJI_CHOICES } from '../../data/defaults';
import { parseAmount } from '../../lib/format';
import { slug } from '../../lib/id';
import { useFinance } from '../../store/context';
import type { Goal } from '../../types/finance';
import { Swatches } from '../categorias/Swatches';
import f from '../categorias/Categorias.module.css';

export function GoalForm({ goal, onClose }: { goal?: Goal; onClose: () => void }) {
  const { dispatch, toast } = useFinance();
  const [name, setName] = useState(goal?.name ?? '');
  const [target, setTarget] = useState(goal?.target ? String(goal.target) : '');
  const [initial, setInitial] = useState(goal?.initial ? String(goal.initial) : '');
  const [emoji, setEmoji] = useState(goal?.emoji ?? '🐷');
  const [color, setColor] = useState(goal?.color ?? COLOR_CHOICES[0]);
  const [error, setError] = useState('');

  const save = () => {
    const t = target.trim() ? parseAmount(target) : 0;
    const i = initial.trim() ? parseAmount(initial) : 0;
    if (!name.trim()) return setError('Ponle un nombre a la meta.');
    if (!Number.isFinite(t) || t < 0 || !Number.isFinite(i) || i < 0) return setError('Revisa las cantidades.');
    dispatch({ type: 'goal/save', goal: { id: goal?.id ?? slug(name), name: name.trim(), target: t, initial: i, emoji, color } });
    toast(goal ? 'Meta actualizada' : 'Meta creada');
    onClose();
  };

  const remove = () => {
    if (!goal || !window.confirm(`¿Borrar "${goal.name}" y todas sus aportaciones? No se puede deshacer.`)) return;
    dispatch({ type: 'goal/remove', id: goal.id });
    toast('Meta borrada');
    onClose();
  };

  return (
    <Modal
      title={goal ? 'Editar meta' : 'Nueva meta de ahorro'}
      onClose={onClose}
      footer={
        <>
          {goal && <Button variant="danger" onClick={remove} className={f.left}>Borrar</Button>}
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button onClick={save}>Guardar</Button>
        </>
      }
    >
      <div className={f.stack}>
        <TextField label="Nombre" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej.: Vacaciones en Nicaragua" error={error} maxLength={40} />
        <TextField label="Objetivo (€)" inputMode="decimal" value={target} onChange={(e) => setTarget(e.target.value)} hint="Déjalo vacío si es un fondo sin objetivo fijo." />
        <TextField label="Ya tenía ahorrado (€)" inputMode="decimal" value={initial} onChange={(e) => setInitial(e.target.value)} hint="Saldo que había antes de empezar a usar la app." />
        <Swatches emoji={emoji} color={color} onEmoji={setEmoji} onColor={setColor} emojis={EMOJI_CHOICES} />
      </div>
    </Modal>
  );
}
