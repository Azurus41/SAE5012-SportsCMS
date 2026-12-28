import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { SPORTS } from '../constants.js';
import ScoreFigure from './ScoreFigure.jsx';

const TYPE_LABELS = { categorical: 'catégorielle', numeric: 'numérique' };

// Le sport ouvert : ce que disent ses données, son dernier article, le jeu de données utilisé.
export default function SportDetails({ sport, story, articles, canWrite, onClose }) {
  const [latest] = articles;
  // Le focus entre dans le panneau : lecteur d'écran et clavier partent du bon endroit.
  const panel = useRef(null);
  useEffect(() => panel.current.focus({ preventScroll: true }), []);

  return (
    <div className="sport-details" ref={panel} tabIndex={-1}>
      <button type="button" className="details-close" onClick={onClose}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
        Changer de sport
      </button>

      {/* `key` rejoue l'apparition du texte quand on change de sport sans fermer. */}
      <div className="details-body" key={sport.key}>
        <h2>{SPORTS[sport.key]}</h2>
        {story ? (
          <p className="finding">
            <ScoreFigure>{story.figure}</ScoreFigure>
            <span>{story.text}</span>
          </p>
        ) : (
          <p className="finding">
            <strong className="score-figure">À vous</strong>
            <span>Pas encore de données sur {sport.article}. Le premier récit chiffré reste à écrire.</span>
          </p>
        )}

        {latest && (
          <div className="details-article">
            <h3>{latest.title}</h3>
            <p>{latest.summary}</p>
            {latest.authorName && <p className="details-small">Par {latest.authorName}</p>}
          </div>
        )}

        {story && <DatasetSummary dataset={story.dataset} />}

        <div className="details-actions">
          {latest && (
            <Link className="arcade-button is-solid" to={`/articles/${latest.slug}`}>
              Lire l’article
            </Link>
          )}
          {canWrite && (
            <Link className="arcade-button" to={`/editeur/nouveau?sport=${sport.key}`}>
              Écrire sur {sport.article}
            </Link>
          )}
          {articles.length > 1 && (
            <Link className="details-link" to={`/articles?sport=${sport.key}`}>
              Voir les {articles.length} articles
            </Link>
          )}
        </div>

        {story?.groups && (
          <ul className="details-legend">
            {story.groups.map((group) => (
              <li key={group.name} style={{ '--dot': group.color }}>
                {group.name}
              </li>
            ))}
          </ul>
        )}
        <p className="details-small">{story?.hint ?? 'Attrapez l’objet pour le faire tourner.'}</p>
      </div>
    </div>
  );
}

function DatasetSummary({ dataset }) {
  return (
    <div className="details-dataset">
      <p>
        <strong>{dataset.name}</strong> {dataset.description}
      </p>
      <ul>
        {dataset.variables.slice(0, 4).map(({ name, kind }) => (
          <li key={name} className={`is-${kind}`} title={`Variable ${TYPE_LABELS[kind]}`}>
            {name}
            <span className="sr-only"> ({TYPE_LABELS[kind]})</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
