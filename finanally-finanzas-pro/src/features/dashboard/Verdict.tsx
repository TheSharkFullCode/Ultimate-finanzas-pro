import { money, percent } from '../../lib/format';
import type { MonthSummary } from '../../types/finance';
import s from './Dashboard.module.css';

/** El mensaje del mes: felicitación si ahorras, aviso si hay déficit. */
export function Verdict({ sum, isCurrent, carry }: { sum: MonthSummary; isCurrent: boolean; carry: number }) {
  const saldo = sum.balance + carry;
  const cuenta = (
    <span className={s.verdictMath}>
      Cuenta: <b className="num">{money(carry)}</b> del mes anterior {sum.net < 0 ? '−' : '+'} <b className="num">{money(Math.abs(sum.net))}</b> de este mes
      {sum.saving > 0 && <> − <b className="num">{money(sum.saving)}</b> a tus metas</>} = <b className="num">{money(saldo)}</b> en cuenta.
    </span>
  );
  if (sum.income === 0 && sum.expense === 0) return null;

  if (sum.net < 0) {
    return (
      <div className={`${s.verdict} ${s.verdictBad}`} role="status">
        <span className={s.verdictIcon} aria-hidden>⚠️</span>
        <div>
          <strong>Déficit de {money(Math.abs(sum.net))}</strong>
          <p>
            {isCurrent ? 'Este mes llevas gastado' : 'Ese mes gastaste'} más de lo que {isCurrent ? 'has' : 'habías'} ingresado.
            Mira abajo en qué categorías se va más dinero.
          </p>
          {cuenta}
        </div>
      </div>
    );
  }

  const great = sum.savingsRate >= 20;
  return (
    <div className={`${s.verdict} ${s.verdictGood}`} role="status">
      <span className={s.verdictIcon} aria-hidden>{great ? '🏆' : '🎉'}</span>
      <div>
        <strong>{great ? '¡Enhorabuena, Oscar! Mes de campeón' : '¡Bien hecho! Vas en positivo'}</strong>
        <p>
          {isCurrent ? 'Este mes te sobran' : 'Ese mes te sobraron'} <b className="num">{money(sum.net)}</b>, el {percent(sum.savingsRate)} de
          tus ingresos.{' '}
          {great ? 'Ahorrar más del 20 % es una meta de manual. ¡Sigue así!' : 'Si llegas al 20 %, el mes será de campeón.'}
        </p>
        {cuenta}
      </div>
    </div>
  );
}
