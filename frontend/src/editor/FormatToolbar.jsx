import Icon from '../components/Icon.jsx';
import { isTextBlock, kindOf } from './blocks.js';

const FORMATS = [
  { kind: 'bold', label: 'Gras', letter: 'G' },
  { kind: 'italic', label: 'Italique', letter: 'I' },
  { kind: 'link', label: 'Lien', icon: 'link' },
  { kind: 'list', label: 'Liste', icon: 'list' },
];

// Outils au-dessus de la feuille. Sur petit écran, les deux boutons des bouts ouvrent les panneaux.
export default function FormatToolbar({ selected, canUndo, canRedo, onUndo, onRedo, onFormat, onConvert, onInsert, openPanel, onPanel }) {
  const canFormat = ['text', 'quote'].includes(selected?.type);
  return (
    <div className="format-toolbar" role="toolbar" aria-label="Mise en forme">
      <button type="button" className="icon-button for-library" aria-expanded={openPanel === 'library'} onClick={() => onPanel('library')} title="Plan, images et données">
        <Icon name="panel-left" label="Plan, images et données" />
      </button>
      <button type="button" className="icon-button" onClick={onUndo} disabled={!canUndo} title="Annuler">
        <Icon name="undo-2" label="Annuler" />
      </button>
      <button type="button" className="icon-button" onClick={onRedo} disabled={!canRedo} title="Rétablir">
        <Icon name="redo-2" label="Rétablir" />
      </button>
      <hr />
      <select className="select" aria-label="Style du bloc" value={isTextBlock(selected) ? kindOf(selected) : 'text'} disabled={!isTextBlock(selected)} onChange={(e) => onConvert(e.target.value)}>
        <option value="text">Paragraphe</option>
        <option value="h2">Titre de section</option>
        <option value="h3">Sous-titre</option>
        <option value="h4">Petit titre</option>
        <option value="quote">Citation</option>
      </select>
      {/* onMouseDown : garder la sélection du texte au moment du clic. */}
      {FORMATS.map(({ kind, label, icon, letter }) => (
        <button key={kind} type="button" className="icon-button" disabled={!canFormat} title={label} onMouseDown={(e) => e.preventDefault()} onClick={() => onFormat(kind)}>
          {icon ? <Icon name={icon} label={label} /> : <span className={`letter is-${kind}`} role="img" aria-label={label}>{letter}</span>}
        </button>
      ))}
      <hr />
      <button type="button" className="icon-button" onClick={() => onInsert('image')} title="Insérer une image">
        <Icon name="image" label="Insérer une image" />
      </button>
      <button type="button" className="icon-button" onClick={() => onInsert('chart')} title="Insérer un graphique">
        <Icon name="chart" label="Insérer un graphique" />
      </button>
      <button type="button" className="icon-button for-settings" aria-expanded={openPanel === 'settings'} onClick={() => onPanel('settings')} title="Réglages">
        <Icon name="settings-2" label="Réglages" />
      </button>
    </div>
  );
}
