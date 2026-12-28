import { SPORT_OBJECTS } from '../components/SportCover.jsx';
import { SPORTS } from '../constants.js';
import { surfaceOf } from '../home/sports.js';

// Choix du sport en grand. Plusieurs sports peuvent être actifs ; aucun = tous.
export default function SportPicker({ selected, counts, onToggle, onReset }) {
  return (
    <div className="sport-picker" role="group" aria-label="Filtrer par sport">
      <button type="button" className="sport-tile is-all" aria-pressed={!selected.length} onClick={onReset}>
        <strong>Tous</strong>
        <span>{plural(counts.all)}</span>
      </button>
      {Object.entries(SPORTS).map(([key, label]) => {
        const colors = surfaceOf(key);
        return (
          <button
            key={key}
            type="button"
            className="sport-tile"
            style={{ '--sport-surface': colors?.surface, '--sport-text': colors?.text }}
            aria-pressed={selected.includes(key)}
            onClick={() => onToggle(key)}
          >
            <strong>{label}</strong>
            <span>{plural(counts[key] ?? 0)}</span>
            <img src={SPORT_OBJECTS[key]} width="560" height="560" alt="" />
          </button>
        );
      })}
    </div>
  );
}

const plural = (count) => `${count} article${count > 1 ? 's' : ''}`;
