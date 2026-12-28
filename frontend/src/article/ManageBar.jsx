import { Link, useNavigate } from 'react-router-dom';
import api, { mutate } from '../api/index.js';
import can from '../auth/permissions.js';
import { StatusLabel } from '../components/ArticleCard.jsx';
import Icon from '../components/Icon.jsx';
import { useAction } from '../components/Toast.jsx';

// Bandeau au-dessus de l'article pour ceux qui peuvent le modifier ou le modérer. Rien pour les autres.
export default function ManageBar({ article, author, user }) {
  const run = useAction();
  const navigate = useNavigate();
  const moderator = can.moderate(user);
  const isDeleted = article.status === 'deleted';
  const canEdit = can.editArticle(user, article) && !isDeleted;
  if (!moderator && !canEdit) return null;

  const remove = async () => {
    if (!window.confirm('Supprimer cet article ?')) return;
    if (await run(mutate(api.articles.remove(article.id)), 'Article supprimé.')) navigate('/articles');
  };
  const toggleBan = () => {
    if (!author.banned && !window.confirm(`Bannir ${author.name} ? Ses articles seront masqués du public.`)) return;
    run(mutate(api.users.setBanned(author.id, !author.banned)), author.banned ? 'Auteur réintégré.' : 'Auteur banni.');
  };

  return (
    <aside className="manage-bar on-dark" aria-label="Gestion de l’article">
      <div className="container">
        <p>
          <StatusLabel status={article.status} />
          {moderator && article.reports?.length > 0 && (
            <span className="status-pill is-danger">
              {article.reports.length} signalement{article.reports.length > 1 ? 's' : ''}
            </span>
          )}
        </p>
        <div className="form-actions">
          {moderator && author && author.role !== 'admin' && (
            <button type="button" className="btn btn-sm btn-secondary" onClick={toggleBan}>
              {author.banned ? 'Lever le bannissement' : 'Bannir l’auteur'}
            </button>
          )}
          {moderator && isDeleted && (
            <button type="button" className="btn btn-sm btn-secondary" onClick={() => run(mutate(api.articles.restore(article.id)), 'Article restauré.')}>
              Restaurer
            </button>
          )}
          {can.deleteArticle(user, article) && !isDeleted && (
            <button type="button" className="btn btn-sm btn-secondary" onClick={remove}>
              <Icon name="trash" /> Supprimer
            </button>
          )}
          {canEdit && (
            <Link className="btn btn-sm btn-signal" to={`/editeur/${article.id}`}>
              <Icon name="pencil" /> Modifier
            </Link>
          )}
        </div>
      </div>
    </aside>
  );
}
