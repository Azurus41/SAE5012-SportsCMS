import { Link } from 'react-router-dom';
import { SPORTS, formatDate } from '../constants.js';
import { surfaceOf } from './sports.js';

// Dernières publications : une ligne par article, qui prend la couleur de son sport au survol.
export default function LatestArticles({ articles }) {
  return (
    <section className="latest-articles container">
      <h2 className="home-title">À lire maintenant</h2>
      <ul>
        {articles.map((article) => {
          const colors = surfaceOf(article.sport);
          return (
            <li key={article.id} style={{ '--sport-surface': colors?.surface, '--sport-text': colors?.text }}>
              <Link to={`/articles/${article.slug}`}>
                <span className="article-sport">{SPORTS[article.sport] ?? article.sport}</span>
                <span className="article-text">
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
      <Link className="arcade-button" to="/articles">
        Voir toutes les publications
      </Link>
    </section>
  );
}
