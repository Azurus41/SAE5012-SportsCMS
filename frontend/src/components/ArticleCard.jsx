import { Link } from 'react-router-dom';
import { SPORTS, formatDate, readingTime } from '../constants.js';
import SportCover from './SportCover.jsx';

const STATUS_LABELS = { draft: 'Brouillon', published: 'Publié', deleted: 'Supprimé' };

export function StatusLabel({ status }) {
  return <span className={`status-pill is-${status}`}>{STATUS_LABELS[status] || status}</span>;
}

// Carte d'article. `featured` : grand format, pour le premier de la liste.
export default function ArticleCard({ article, author, media, featured = false }) {
  return (
    <article className={`article-card ${featured ? 'is-featured' : ''}`}>
      <SportCover sport={article.sport} seed={article.slug} media={media} />
      <div className="card-copy">
        <p className="card-kicker">
          <b>{SPORTS[article.sport] || article.sport}</b>
          <span className="muted">{readingTime(article.blocks)} min de lecture</span>
        </p>
        <h2 className="card-title">
          <Link to={`/articles/${article.slug}`}>
            <span>{article.title}</span>
          </Link>
        </h2>
        <p className="card-summary">{article.summary}</p>
        <p className="byline">
          {author?.name || 'Auteur inconnu'}{' '}
          {article.status === 'published' ? <span>le {formatDate(article.publishedAt)}</span> : <StatusLabel status={article.status} />}
        </p>
      </div>
    </article>
  );
}
