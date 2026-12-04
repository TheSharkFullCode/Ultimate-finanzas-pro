import { COLOR_CHOICES } from '../../data/defaults';
import s from './Categorias.module.css';

interface Props {
  emoji: string;
  color: string;
  emojis: string[];
  onEmoji: (e: string) => void;
  onColor: (c: string) => void;
}

/** Elegir icono y color (para categorías y metas). */
export function Swatches({ emoji, color, emojis, onEmoji, onColor }: Props) {
  return (
    <>
      <fieldset className={s.fieldset}>
        <legend>Icono</legend>
        <div className={s.emojis}>
          {emojis.map((e) => (
            <button key={e} type="button" aria-pressed={emoji === e} className={emoji === e ? s.picked : ''} onClick={() => onEmoji(e)}>
              {e}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset className={s.fieldset}>
        <legend>Color</legend>
        <div className={s.colors}>
          {COLOR_CHOICES.map((c) => (
            <button
              key={c}
              type="button"
              aria-label={`Color ${c}`}
              aria-pressed={color === c}
              className={color === c ? s.pickedColor : ''}
              style={{ background: c }}
              onClick={() => onColor(c)}
            />
          ))}
        </div>
      </fieldset>
    </>
  );
}
