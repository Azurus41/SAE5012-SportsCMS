import { useEffect, useRef } from 'react';

const TYPE_LABELS = { cat: 'catégorielle', num: 'numérique' };

// Informations du sport ouvert : ce que disent les données, l'article à lire, le jeu de données utilisé.
export default function SportDetails({ sport, onClose }) {
  const { key, name, article, articleCount, featured, dataset, finding, story, hint } = sport;
  // Le focus entre dans le panneau : lecteur d'écran et clavier partent du bon endroit.
  const panel = useRef(null);
  useEffect(() => panel.current.focus({ preventScroll: true }), []);

  return (
    <div className="details" ref={panel} tabIndex={-1}>
      <button type="button" className="details-close" onClick={onClose}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
        Revenir à la roue
      </button>

      {/* `key` rejoue l'apparition du texte quand on change de sport sans fermer. */}
      <div className="details-body" key={key}>
        <h2>{name}</h2>
        <p className="finding">
          <strong>{finding.figure}</strong>
          <span>{finding.text}</span>
        </p>

        <div className="details-article">
          <h3>{featured.title}</h3>
          <p>{featured.summary}</p>
          <p className="byline">{featured.kind} de {featured.author}</p>
        </div>

        {dataset && (
          <div>
            <p className="file-name">{dataset.name}</p>
            <ul className="variables">
              {dataset.variables.map(([label, type]) => (
                <li key={label} className={`is-${type}`} title={`Variable ${TYPE_LABELS[type]}`}>
                  {label}<span className="sr-only"> ({TYPE_LABELS[type]})</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="details-actions">
          <a className="button is-solid" href="#articles">Lire l’article</a>
          <a className="button" href="#ecrire">Écrire sur {article}</a>
          {articleCount > 1 && <a className="plain-link" href="#articles">Voir les {articleCount} articles</a>}
        </div>

        {story.groups && (
          <ul className="legend">
            {story.groups.map((group) => (
              <li key={group.name} style={{ '--dot': group.color }}>{group.name}</li>
            ))}
          </ul>
        )}
        <p className="hint">{hint}{dataset && ' Données fictives.'}</p>
      </div>
    </div>
  );
}
