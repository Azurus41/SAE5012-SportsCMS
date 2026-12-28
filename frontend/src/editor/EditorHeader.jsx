import { Link } from 'react-router-dom';
import can from '../auth/permissions.js';
import { StatusLabel } from '../components/ArticleCard.jsx';
import Icon from '../components/Icon.jsx';

// Barre du haut : état de l'enregistrement, aperçu, enregistrer, publier.
export default function EditorHeader({ draft, user, dirty, saving, preview, onPreview, onSave, onRemove }) {
  const isPublished = draft.status === 'published';
  const confirmLeave = (e) => {
    if (dirty && !window.confirm('Quitter sans enregistrer vos modifications ?')) e.preventDefault();
  };

  let state = draft.id ? 'Tout est enregistré' : 'Pas encore enregistré';
  if (saving) state = 'Enregistrement…';
  else if (dirty) state = 'Modifications non enregistrées';

  return (
    <header className="editor-header on-dark">
      <Link to="/studio/articles" className="icon-button" onClick={confirmLeave} title="Retour aux articles">
        <Icon name="arrow-left" label="Retour aux articles" />
      </Link>
      <p className="editor-title">
        <strong>{draft.title || 'Nouvel article'}</strong>
        <StatusLabel status={draft.status} />
      </p>
      <p className={`save-state ${dirty ? 'is-dirty' : ''}`} aria-live="polite">
        {state}
      </p>
      <div className="editor-actions">
        <button type="button" className="btn btn-sm btn-secondary" aria-pressed={preview} onClick={onPreview}>
          <Icon name={preview ? 'pencil' : 'eye'} /> {preview ? 'Modifier' : 'Aperçu'}
        </button>
        <button type="button" className={`btn btn-sm ${isPublished ? 'btn-signal' : 'btn-secondary'}`} disabled={saving} onClick={() => onSave()}>
          Enregistrer
        </button>
        {!isPublished && (
          <button type="button" className="btn btn-sm btn-signal" disabled={saving} onClick={() => onSave('published')}>
            Publier
          </button>
        )}
        {draft.id && (
          <details className="more-menu">
            <summary className="icon-button" title="Plus d’actions">
              <Icon name="ellipsis" label="Plus d’actions" />
            </summary>
            <div>
              <Link to={`/articles/${draft.slug}`} onClick={confirmLeave}>
                Voir la page de l’article
              </Link>
              {isPublished && (
                <button type="button" onClick={() => onSave('draft')}>
                  Repasser en brouillon
                </button>
              )}
              {can.deleteArticle(user, draft) && (
                <button type="button" className="danger" onClick={onRemove}>
                  Supprimer l’article
                </button>
              )}
            </div>
          </details>
        )}
      </div>
    </header>
  );
}
