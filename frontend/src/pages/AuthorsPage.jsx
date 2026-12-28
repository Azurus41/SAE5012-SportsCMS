import { Link } from 'react-router-dom';
import api, { useApi } from '../api/index.js';
import { ROLES } from '../api/seed.js';
import { useSession } from '../auth/SessionContext.jsx';
import can from '../auth/permissions.js';
import SportCover from '../components/SportCover.jsx';
import { SPORTS, formatDate } from '../constants.js';
import { authorStats } from '../data/authorStats.js';

// La rédaction : chaque auteur avec ses articles publiés. La gestion des comptes est dans le studio.
export default function AuthorsPage() {
  const { user } = useSession();
  const { data: users = [], loading } = useApi(() => api.users.list(), []);
  const { data: articles = [] } = useApi(() => api.articles.list(), []);
  const { data: ratings = [] } = useApi(() => api.ratings.summary(), []);
  const writers = users
    .filter((u) => ['author', 'editor', 'admin'].includes(u.role) && !u.banned)
    .map((u) => ({ ...u, ...authorStats(u.id, articles, ratings) }))
    .sort((a, b) => b.published.length - a.published.length);

  return (
    <div className="container authors">
      <header className="authors-head">
        <h1 className="page-title">La rédaction</h1>
        <p className="lead-sm">Celles et ceux qui racontent le sport par les données, et leurs derniers articles.</p>
      </header>
      {loading && !users.length && <p className="muted">Chargement…</p>}
      <ul className="author-list">
        {writers.map((writer) => (
          <Author key={writer.id} writer={writer} />
        ))}
      </ul>
      {(!user || can.createArticle(user)) && (
        <aside className="join">
          <p>Il reste une place dans l’équipe.</p>
          <Link className="arcade-button is-ink" to="/editeur/nouveau">
            Écrire un article
          </Link>
        </aside>
      )}
    </div>
  );
}

function Author({ writer }) {
  const { published, average } = writer;
  return (
    <li className="author-row">
      <div className="author-name">
        <h2>{writer.name}</h2>
        <p className="muted">
          {ROLES[writer.role]}
          {average !== null && `, noté ${average.toLocaleString('fr-FR', { maximumFractionDigits: 1 })}/5 par les lecteurs`}
        </p>
      </div>
      {published.length > 0 ? (
        <ul className="author-articles">
          {published.slice(0, 2).map((article) => (
            <li key={article.id}>
              <Link to={`/articles/${article.slug}`}>
                <SportCover sport={article.sport} seed={article.slug} />
                <span>
                  <strong>{article.title}</strong>
                  <span className="muted">
                    {SPORTS[article.sport]}, {formatDate(article.publishedAt)}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">Pas encore d’article publié.</p>
      )}
    </li>
  );
}
