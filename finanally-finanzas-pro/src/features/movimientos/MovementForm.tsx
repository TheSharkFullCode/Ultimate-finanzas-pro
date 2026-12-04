import { useState, type FormEvent } from 'react';
import { Button } from '../../components/ui/Button';
import { Segmented, SelectField, TextField } from '../../components/ui/Field';
import { Modal } from '../../components/ui/Modal';
import { PAY_METHODS } from '../../data/defaults';
import { round2 } from '../../lib/calc';
import { money, parseAmount, todayISO } from '../../lib/format';
import { newId } from '../../lib/id';
import { useFinance } from '../../store/context';
import type { Movement, MovementType, PayMethod } from '../../types/finance';
import s from './MovementForm.module.css';

interface Props {
  type?: MovementType;
  movement?: Movement;
  categoryId?: string;
  onClose: () => void;
}

const TYPE_OPTIONS = [
  { value: 'expense' as const, label: '− Gasto', tone: 'expense' as const },
  { value: 'income' as const, label: '+ Ingreso', tone: 'income' as const },
  { value: 'saving' as const, label: '🏦 Ahorro', tone: 'saving' as const },
];

export function MovementForm({ type: initialType = 'expense', movement, categoryId: preset, onClose }: Props) {
  const { state, dispatch, toast } = useFinance();
  const editing = !!movement;

  const [type, setType] = useState<MovementType>(movement?.type ?? initialType);
  const [amount, setAmount] = useState(movement ? String(movement.amount).replace('.', ',') : '');
  const [categoryId, setCategoryId] = useState(movement?.categoryId ?? preset ?? '');
  const [date, setDate] = useState(movement?.date ?? todayISO());
  const [method, setMethod] = useState<PayMethod>(movement?.method ?? 'Tarjeta');
  const [note, setNote] = useState(movement?.note ?? '');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const options =
    type === 'saving'
      ? state.goals.map((g) => ({ id: g.id, label: `${g.emoji} ${g.name}` }))
      : state.categories.filter((c) => c.type === type).map((c) => ({ id: c.id, label: `${c.emoji} ${c.name}` }));

  const changeType = (t: MovementType) => {
    setType(t);
    setCategoryId('');
    setErrors({});
  };

  const submit = (e: FormEvent, again = false) => {
    e.preventDefault();
    const value = parseAmount(amount);
    const errs: Record<string, string> = {};
    if (!Number.isFinite(value) || value <= 0) errs.amount = 'Escribe una cantidad mayor que 0.';
    else if (value > 1_000_000) errs.amount = 'La cantidad parece demasiado grande.';
    if (!options.some((o) => o.id === categoryId)) errs.category = type === 'saving' ? 'Elige una meta.' : 'Elige una categoría.';
    if (!date) errs.date = 'Elige una fecha.';
    setErrors(errs);
    if (Object.keys(errs).length) return;

    const data: Movement = {
      id: movement?.id ?? newId(),
      type,
      amount: round2(value),
      categoryId,
      date,
      method,
      note: note.trim(),
    };
    dispatch({ type: editing ? 'movement/update' : 'movement/add', movement: data });
    const word = type === 'income' ? 'Ingreso' : type === 'expense' ? 'Gasto' : 'Aportación';
    toast(`${word} de ${money(data.amount)} ${editing ? 'actualizado' : 'guardado'}`);

    if (again) {
      setAmount('');
      setNote('');
    } else onClose();
  };

  const remove = () => {
    if (!movement) return;
    if (!window.confirm('¿Borrar este movimiento? No se puede deshacer.')) return;
    dispatch({ type: 'movement/remove', id: movement.id });
    toast('Movimiento borrado');
    onClose();
  };

  const title = editing ? 'Editar movimiento' : 'Nuevo movimiento';

  return (
    <Modal
      title={title}
      onClose={onClose}
      footer={
        <>
          {editing && (
            <Button variant="danger" onClick={remove} className={s.left}>
              Borrar
            </Button>
          )}
          {!editing && (
            <Button variant="secondary" onClick={(e) => submit(e, true)}>
              Guardar y añadir otro
            </Button>
          )}
          <Button type="submit" form="movement-form">
            Guardar
          </Button>
        </>
      }
    >
      <form id="movement-form" className={s.form} onSubmit={(e) => submit(e)} noValidate>
        <Segmented label="Tipo de movimiento" value={type} options={TYPE_OPTIONS} onChange={changeType} />

        <label className={`${s.amount} ${s[type]}`}>
          <span className="sr-only">Cantidad en euros</span>
          <input
            inputMode="decimal"
            placeholder="0,00"
            value={amount}
            onChange={(e) => setAmount(e.target.value.replace(/[^\d.,]/g, ''))}
            aria-invalid={!!errors.amount}
            autoFocus
          />
          <span className={s.currency}>€</span>
        </label>
        {errors.amount && <p className={s.error}>{errors.amount}</p>}

        <SelectField
          label={type === 'saving' ? 'Meta de ahorro' : 'Categoría'}
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          error={errors.category}
        >
          <option value="">Elige…</option>
          {options.map((o) => (
            <option key={o.id} value={o.id}>{o.label}</option>
          ))}
        </SelectField>

        <div className={s.row}>
          <TextField label="Fecha" type="date" value={date} onChange={(e) => setDate(e.target.value)} error={errors.date} />
          <SelectField label="Cómo" value={method} onChange={(e) => setMethod(e.target.value as PayMethod)}>
            {PAY_METHODS.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </SelectField>
        </div>

        <TextField
          label="Nota (opcional)"
          placeholder={type === 'income' ? 'Ej.: nómina de diciembre' : type === 'expense' ? 'Ej.: compra en Mercadona' : 'Ej.: aportación del mes'}
          value={note}
          maxLength={80}
          onChange={(e) => setNote(e.target.value)}
        />

        {type === 'saving' && (
          <p className={s.info}>
            💡 Una aportación pasa dinero de tu cuenta a una meta. No es un gasto: cuenta como <b>ahorrado</b>.
          </p>
        )}
      </form>
    </Modal>
  );
}
