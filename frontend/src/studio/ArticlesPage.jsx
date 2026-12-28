import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api, { useApi } from '../api/index.js';
import { useSession } from '../auth/SessionContext.jsx';
import can from '../auth/permissions.js';
import { StatusLabel } from '../components/ArticleCard.jsx';
import SportCover from '../components/SportCover.jsx';
import { SPORTS, formatDate } from '../constants.js';
import ArticleActions from './ArticleActions.jsx';
import PageHead from './PageHead.jsx';

const isReported = (article) => article.reports?.length > 0 && article.status !== 'deleted';

const TABS = [
  { key: 'all', label: 'Tous', keep: (a) => a.status !== 'deleted' },
  { key: 'draft', label: 'Brouillons', keep: (a) => a.status === 'draft' },
  { key: 'published', label: 'Publiés', keep: (a) => a.status === 'published' },
  { key: 'reported', label: 'Signalés', keep: isReported, moderation: true },
  { key: 'deleted', label: 'Corbeille', keep: (a) => a.status === 'deleted', moderation: true },
];

// Articles que ce compte peut gérer : les siens (auteur) ou ceux de toute la rédaction (éditeur, administrateur).
export default function ArticlesPage() {
  const { user } = useSession();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const { data: articles = [], loading } = useApi(() => api.articles.list(), []);
  const { data: users = [] } = useApi(() => api.users.list(), []);
  const { data: ratings = [] } = useApi(() => api.ratings.summary(), []);

  const managed = articles.filter((a) => can.editArticle(user, a));
  const tabs = TABS.filter((tab) => !tab.moderation || can.moderate(user));
  const current = tabs.find((tab) => tab.key === params.get('statut')) ?? tabs[0];
  const authorOf = (article) => users.find((u) => u.id === article.authorId);
  const rows = managed
    .filter(current.keep)
    .filter((a) => `${a.title} ${authorOf(a)?.name}`.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));

  return (
    <>
      <PageHead title="Articles" text={user.role === 'author' ? 'Vos brouillons et vos articles publiés.' : 'Tous les articles de la rédaction.'}>
        <Link className="btn btn-primary is-doubled" to="/editeur/nouveau">
          Écrire un article
        </Link>
      </PageHead>
      <div className="studio-tools">
        <div className="segmented" role="group" aria-label="Filtrer par statut">
          {tabs.map((tab) => (
            <button key={tab.key} type="button" aria-pressed={tab === current} onClick={() => setParams(tab.key === 'all' ? {} : { statut: tab.key }, { replace: true })}>
              {tab.label}
              <span className="count">{managed.filter(tab.keep).length}</span>
            </button>
          ))}
        </div>
        <label className="field studio-search">
          <span className="sr-only">Chercher un article</span>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Chercher un titre ou un auteur" />
        </label>
      </div>
      {!loading && !rows.length && <p className="muted studio-empty">Aucun article ici.</p>}
      {rows.length > 0 && (
        <table className="studio-table">
          <thead>
            <tr>
              <th scope="col">Article</th>
              <th scope="col">Statut</th>
              <th scope="col">Note</th>
              <th scope="col">Modifié</th>
              <th scope="col">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((article) => (
              <tr key={article.id}>
                <td>
                  <div className="cell-article">
                    <SportCover sport={article.sport} seed={article.slug} />
                    <p>
                      <strong>{article.title}</strong>
                      <span className="muted">
                        {SPORTS[article.sport]}, {authorOf(article)?.name}
                      </span>
                    </p>
                  </div>
                </td>
                <td>
                  <StatusLabel status={article.status} /> {can.moderate(user) && isReported(article) && <span className="status-pill is-danger">Signalé</span>}
                </td>
                <td className="cell-data">{scoreOf(article, ratings)}</td>
                <td className="cell-data">{formatDate(article.updatedAt || article.publishedAt)}</td>
                <td>
                  <ArticleActions article={article} user={user} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}

function scoreOf(article, ratings) {
  const rating = ratings.find((r) => r.articleId === article.id && r.count > 0);
  return rating ? `${rating.average.toLocaleString('fr-FR', { maximumFractionDigits: 1 })}/5` : '–';
}
