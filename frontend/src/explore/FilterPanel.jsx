import { TOPICS } from '../constants.js';
import { DATES, TIMES } from './articleFilters.js';

// Filtres secondaires, repliés par défaut : sujet, durée de lecture, date, favoris.
export default function FilterPanel({ filters, update, toggle }) {
  return (
    <div className="filter-panel" id="filtres">
      <Choices legend="Sujet" options={TOPICS} selected={filters.topics} onToggle={(key) => toggle('topic', filters.topics, key)} />
      <Choices legend="Temps de lecture" options={TIMES} selected={filters.times} onToggle={(key) => toggle('time', filters.times, key)} />
      <div className="filter-group">
        <label className="field">
          <span>Date de publication</span>
          <select value={filters.date} onChange={(e) => update({ date: e.target.value === 'all' ? '' : e.target.value })}>
            {Object.entries(DATES).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="check">
          <input type="checkbox" checked={filters.favorites} onChange={(e) => update({ favoris: e.target.checked ? '1' : '' })} />
          Mes favoris seulement
        </label>
      </div>
    </div>
  );
}

function Choices({ legend, options, selected, onToggle }) {
  return (
    <fieldset className="filter-group">
      <legend className="group-label">{legend}</legend>
      {Object.entries(options).map(([key, label]) => (
        <label className="check" key={key}>
          <input type="checkbox" checked={selected.includes(key)} onChange={() => onToggle(key)} />
          {label}
        </label>
      ))}
    </fieldset>
  );
}
