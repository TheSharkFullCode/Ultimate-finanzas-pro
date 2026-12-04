// Gráficos en SVG puro: barras agrupadas, donut y anillo de progreso.
import { useState } from 'react';
import { money, moneyShort, percent } from '../../lib/format';
import s from './Charts.module.css';

export interface BarGroup {
  label: string;
  values: { key: string; value: number; color: string; name: string }[];
}

/** Barras agrupadas (por ejemplo ingresos vs gastos de cada mes). */
export function BarChart({ data, height = 220 }: { data: BarGroup[]; height?: number }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...data.flatMap((g) => g.values.map((v) => v.value)));
  const nice = niceMax(max);
  const W = 640;
  const H = height;
  const padL = 52;
  const padB = 28;
  const plotH = H - padB - 8;
  const groupW = (W - padL) / data.length;
  const per = data[0]?.values.length ?? 1;
  const barW = Math.min(22, (groupW * 0.6) / per);
  const ticks = [0, 0.25, 0.5, 0.75, 1];

  return (
    <div className={s.wrap}>
      <svg viewBox={`0 0 ${W} ${H}`} className={s.svg} role="img" aria-label="Gráfico de barras">
        {ticks.map((t) => {
          const y = 8 + plotH * (1 - t);
          return (
            <g key={t}>
              <line x1={padL} x2={W} y1={y} y2={y} className={s.grid} />
              <text x={padL - 8} y={y + 4} className={s.axis} textAnchor="end">
                {moneyShort(nice * t)}
              </text>
            </g>
          );
        })}
        {data.map((g, gi) => {
          const cx = padL + groupW * gi + groupW / 2;
          const start = cx - (barW * per + 4 * (per - 1)) / 2;
          return (
            <g key={g.label} onMouseEnter={() => setHover(gi)} onMouseLeave={() => setHover(null)}>
              <rect x={padL + groupW * gi} y={0} width={groupW} height={H} className={hover === gi ? s.hoverBand : s.band} />
              {g.values.map((v, vi) => {
                const h = (v.value / nice) * plotH;
                return (
                  <rect
                    key={v.key}
                    x={start + vi * (barW + 4)}
                    y={8 + plotH - h}
                    width={barW}
                    height={Math.max(h, v.value > 0 ? 2 : 0)}
                    rx={4}
                    fill={v.color}
                  />
                );
              })}
              <text x={cx} y={H - 8} className={s.axis} textAnchor="middle">{g.label}</text>
            </g>
          );
        })}
      </svg>
      {hover !== null && (
        <div className={s.tooltip}>
          <strong>{data[hover].label}</strong>
          {data[hover].values.map((v) => (
            <span key={v.key}>
              <i style={{ background: v.color }} /> {v.name}: <b className="num">{money(v.value)}</b>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function niceMax(n: number) {
  const pow = 10 ** Math.floor(Math.log10(n));
  const steps = [1, 2, 2.5, 5, 10];
  const step = steps.find((x) => x * pow >= n) ?? 10;
  return step * pow;
}

export interface Slice {
  id: string;
  label: string;
  value: number;
  color: string;
}

/** Donut con el total en el centro. */
export function Donut({ data, size = 200, centerLabel }: { data: Slice[]; size?: number; centerLabel: string }) {
  const [active, setActive] = useState<string | null>(null);
  const total = data.reduce((a, d) => a + d.value, 0);
  const r = 70;
  const C = 2 * Math.PI * r;
  let offset = 0;
  const current = data.find((d) => d.id === active);

  return (
    <div className={s.donut} style={{ width: size, height: size }}>
      <svg viewBox="0 0 180 180" role="img" aria-label="Gráfico circular">
        <circle cx="90" cy="90" r={r} className={s.ringTrack} strokeWidth="22" fill="none" />
        {total > 0 &&
          data.map((d) => {
            const len = (d.value / total) * C;
            const el = (
              <circle
                key={d.id}
                cx="90"
                cy="90"
                r={r}
                fill="none"
                stroke={d.color}
                strokeWidth={active === d.id ? 26 : 22}
                strokeDasharray={`${Math.max(len - 1.5, 0.5)} ${C}`}
                strokeDashoffset={-offset}
                transform="rotate(-90 90 90)"
                className={s.slice}
                onMouseEnter={() => setActive(d.id)}
                onMouseLeave={() => setActive(null)}
              />
            );
            offset += len;
            return el;
          })}
      </svg>
      <div className={s.center}>
        <span className={s.centerLabel}>{current ? current.label : centerLabel}</span>
        <strong className="num">{money(current ? current.value : total)}</strong>
        {current && <span className={s.centerLabel}>{percent((current.value / total) * 100)}</span>}
      </div>
    </div>
  );
}

/** Anillo de progreso para metas. */
export function Ring({ value, color, size = 120, children }: { value: number; color: string; size?: number; children?: React.ReactNode }) {
  const r = 52;
  const C = 2 * Math.PI * r;
  const v = Math.min(Math.max(value, 0), 100);
  return (
    <div className={s.donut} style={{ width: size, height: size }}>
      <svg viewBox="0 0 120 120" aria-hidden>
        <circle cx="60" cy="60" r={r} className={s.ringTrack} strokeWidth="12" fill="none" />
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={`${(v / 100) * C} ${C}`}
          transform="rotate(-90 60 60)"
          className={s.slice}
        />
      </svg>
      <div className={s.center}>{children}</div>
    </div>
  );
}
