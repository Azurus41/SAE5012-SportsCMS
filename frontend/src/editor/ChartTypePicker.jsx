import { CHART_TYPES } from '../data/chartRules.js';

// Petit dessin de chaque visualisation, dans un cadre de 40 × 28.
const DRAWINGS = {
  line: 'M3 22L13 12L23 17L37 5',
  bar: 'M6 25V14M15 25V6M24 25V11M33 25V3',
  pie: 'M20 14V3a11 11 0 1 1 -9.5 16.5ZM20 14L10.5 19.5A11 11 0 0 1 20 3',
  scatter: 'M7 21h.1M14 13h.1M20 18h.1M26 9h.1M33 5h.1M31 17h.1',
  histogram: 'M4 25V18H11V9H18V4H25V12H32V20H37V25Z',
  kpi: 'M6 8L11 4V24M20 8a6 6 0 0 1 12 1C32 14 20 18 20 24H33',
  ranking: 'M4 6H36M4 14H27M4 22H16',
  versus: 'M18 6H5M18 14H10M18 22H3M22 6H31M22 14H37M22 22H28',
  heatmap: 'M3 4H37V24H3ZM20 4V24M12 10h.1M28 15h.1M32 9h.1',
};

// Choix visuel du type de graphique. Les types incompatibles avec les variables du jeu sont désactivés.
export default function ChartTypePicker({ value, allowed, onChange }) {
  return (
    <fieldset className="field">
      <legend>Type de visualisation</legend>
      <div className="type-grid">
        {Object.entries(CHART_TYPES).map(([key, { label }]) => {
          const isAllowed = allowed.includes(key);
          return (
            <button
              key={key}
              type="button"
              aria-pressed={value === key}
              disabled={!isAllowed}
              title={isAllowed ? undefined : 'Variables incompatibles avec ce graphique'}
              onClick={() => onChange(key)}
            >
              <svg viewBox="0 0 40 28" aria-hidden="true">
                <path d={DRAWINGS[key]} />
              </svg>
              {label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
