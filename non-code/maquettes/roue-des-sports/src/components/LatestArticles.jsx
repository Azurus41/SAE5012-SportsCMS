import { SPORTS } from '../data/sports.js';

export default function LatestArticles() {
  return (
    <section className="articles wrap" id="articles">
      <h2>À lire maintenant</h2>
      <ul>
        {SPORTS.map(({ key, name, featured, colors }) => (
          <li key={key} style={{ '--sport-surface': colors.surface, '--sport-text': colors.text }}>
            <a href="#articles">
              <span className="article-sport">{name}</span>
              <span className="article-text">
                <strong>{featured.title}</strong>
                <span>{featured.summary}</span>
              </span>
              <span>{featured.author}</span>
            </a>
          </li>
        ))}
      </ul>
      <a className="button" href="#articles">Voir tous les articles</a>
    </section>
  );
}
