import { useEffect, useRef } from 'react';
import Icon from '../components/Icon.jsx';

const TYPES = [
  { type: 'text', label: 'Texte', hint: 'Paragraphe, liens, listes', icon: 'text' },
  { type: 'heading', label: 'Titre', hint: 'Nouvelle section', icon: 'heading' },
  { type: 'chart', label: 'Graphique', hint: 'À partir d’un jeu de données', icon: 'chart' },
  { type: 'image', label: 'Image', hint: 'Depuis la médiathèque', icon: 'image' },
  { type: 'quote', label: 'Citation', hint: 'Une phrase mise en avant', icon: 'quote' },
];

// Choix du type de bloc à insérer. Se ferme avec Échap ou un clic ailleurs ; les flèches passent d'un choix à l'autre.
export default function InsertMenu({ onPick, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current.querySelector('button').focus();
    ref.current.scrollIntoView({ block: 'nearest' });
    const onMouseDown = (e) => !ref.current?.contains(e.target) && onClose();
    document.addEventListener('mousedown', onMouseDown);
    return () => document.removeEventListener('mousedown', onMouseDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onKeyDown = (e) => {
    if (e.key === 'Escape') onClose();
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const buttons = [...ref.current.querySelectorAll('button')];
    const index = buttons.indexOf(document.activeElement);
    buttons[(index + step + buttons.length) % buttons.length].focus();
  };

  return (
    <div className="insert-menu" role="menu" aria-label="Type de bloc" ref={ref} onKeyDown={onKeyDown}>
      {TYPES.map(({ type, label, hint, icon }) => (
        <button key={type} type="button" role="menuitem" onClick={() => onPick(type)}>
          <Icon name={icon} />
          <span>
            <strong>{label}</strong>
            <span className="muted">{hint}</span>
          </span>
        </button>
      ))}
    </div>
  );
}
