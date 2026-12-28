import { Link } from 'react-router-dom';
import SportCover from '../components/SportCover.jsx';
import { SPORTS, formatDate } from '../constants.js';
import { surfaceOf } from './sports.js';

// Dernières publications : une ligne par article, qui prend la couleur de son sport au survol.
export default function LatestArticles({ articles }) {
  return (
    <section className="latest-articles container">
      <div className="latest-heading">
        <h2 className="home-title">À lire maintenant</h2>
        <Link className="arcade-button" to="/articles">
          Voir tous les articles
        </Link>
      </div>
      <ul>
        {articles.map((article) => {
          const colors = surfaceOf(article.sport);
          return (
            <li key={article.id} style={{ '--sport-surface': colors?.surface, '--sport-text': colors?.text }}>
              <Link to={`/articles/${article.slug}`}>
                <SportCover sport={article.sport} seed={article.slug} media={article.banner} />
                <span className="article-text">
                  <span className="article-sport">{SPORTS[article.sport] ?? article.sport}</span>
                  <strong>{article.title}</strong>
                  <span>{article.summary}</span>
                </span>
                <span className="article-credit">
                  {article.authorName}
                  <span>{formatDate(article.publishedAt)}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
