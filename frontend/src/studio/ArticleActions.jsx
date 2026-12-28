import { Link } from 'react-router-dom';
import api, { mutate } from '../api/index.js';
import can from '../auth/permissions.js';
import Icon from '../components/Icon.jsx';
import { useAction } from '../components/Toast.jsx';

// Boutons d'un article dans les listes du studio, selon les droits du compte.
export default function ArticleActions({ article, user }) {
  const run = useAction();
  const isDeleted = article.status === 'deleted';
  const remove = () => {
    if (window.confirm(`Supprimer « ${article.title} » ?`)) run(mutate(api.articles.remove(article.id)), 'Article supprimé.');
  };

  return (
    <div className="row-actions">
      {can.moderate(user) && article.reports?.length > 0 && (
        <button type="button" className="btn btn-sm btn-secondary" onClick={() => run(mutate(api.articles.clearReports(article.id)), 'Signalements classés.')}>
          Classer
        </button>
      )}
      {isDeleted && can.moderate(user) && (
        <button type="button" className="btn btn-sm btn-secondary" onClick={() => run(mutate(api.articles.restore(article.id)), 'Article restauré.')}>
          Restaurer
        </button>
      )}
      {!isDeleted && (
        <Link className="icon-button" to={`/articles/${article.slug}`} title="Voir">
          <Icon name="eye" label={`Voir « ${article.title} »`} />
        </Link>
      )}
      {!isDeleted && can.editArticle(user, article) && (
        <Link className="icon-button" to={`/editeur/${article.id}`} title="Modifier">
          <Icon name="pencil" label={`Modifier « ${article.title} »`} />
        </Link>
      )}
      {!isDeleted && can.deleteArticle(user, article) && (
        <button type="button" className="icon-button danger" onClick={remove} title="Supprimer">
          <Icon name="trash" label={`Supprimer « ${article.title} »`} />
        </button>
      )}
    </div>
  );
}
