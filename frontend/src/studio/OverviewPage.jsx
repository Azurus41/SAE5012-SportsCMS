import { Link } from 'react-router-dom';
import api, { useApi } from '../api/index.js';
import { useSession } from '../auth/SessionContext.jsx';
import can from '../auth/permissions.js';
import SportCover from '../components/SportCover.jsx';
import { formatDate } from '../constants.js';
import { THEME_FIELDS } from '../theme/themeFields.js';
import ArticleActions from './ArticleActions.jsx';
import PageHead from './PageHead.jsx';
import ResetDemo from './ResetDemo.jsx';

// Vue d'ensemble : ce qui attend ce compte, selon son rôle. Un bloc par responsabilité.
export default function OverviewPage() {
  const { user } = useSession();
  const { data: articles = [], loading } = useApi(() => api.articles.list(), []);

  return (
    <>
      <PageHead title={`Bonjour ${user.name.split(' ')[0]}`} text="Voici ce qui vous attend aujourd’hui." />
      {!loading && (
        <div className="overview">
          {can.moderate(user) && <Moderation articles={articles} user={user} />}
          {can.createArticle(user) && <Drafts articles={articles} user={user} />}
          {can.createArticle(user) && <ReaderScores articles={articles} user={user} />}
          {can.manageDatasets(user) && <DatasetUse articles={articles} />}
          {can.editTheme(user) && <CurrentTheme />}
        </div>
      )}
      {api.mode === 'mock' && can.moderate(user) && <ResetDemo />}
    </>
  );
}

function Panel({ title, link, linkLabel, children }) {
  return (
    <section className="panel">
      <header>
        <h2>{title}</h2>
        <Link to={link} className="text-link">
          {linkLabel}
        </Link>
      </header>
      {children}
    </section>
  );
}

function Moderation({ articles, user }) {
  const reported = articles.filter((a) => a.reports?.length > 0 && a.status !== 'deleted');
  return (
    <Panel title="À modérer" link="/studio/articles?statut=reported" linkLabel="Tous les signalements">
      {!reported.length && <p className="muted">Aucun article signalé.</p>}
      <ul className="panel-list">
        {reported.slice(0, 4).map((article) => (
          <li key={article.id}>
            <p>
              <strong>{article.title}</strong>
              <span className="muted">
                {article.reports.length} signalement{article.reports.length > 1 ? 's' : ''} : {article.reports[0].reason}
              </span>
            </p>
            <ArticleActions article={article} user={user} />
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function Drafts({ articles, user }) {
  const drafts = articles.filter((a) => a.status === 'draft' && a.authorId === user.id).sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
  return (
    <Panel title="Vos brouillons" link="/studio/articles" linkLabel="Tous les articles">
      {!drafts.length && (
        <p className="muted">
          Aucun brouillon en cours.{' '}
          <Link className="text-link" to="/editeur/nouveau">
            Commencer un article
          </Link>
        </p>
      )}
      <ul className="panel-list">
        {drafts.slice(0, 4).map((article) => (
          <li key={article.id}>
            <SportCover sport={article.sport} seed={article.slug} />
            <p>
              <strong>{article.title || 'Sans titre'}</strong>
              <span className="muted">Modifié le {formatDate(article.updatedAt)}</span>
            </p>
            <Link className="btn btn-sm btn-secondary" to={`/editeur/${article.id}`}>
              Reprendre
            </Link>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

// Moyenne des notes par article : ses propres articles, ou ceux de toute la rédaction pour l'administrateur.
function ReaderScores({ articles, user }) {
  const { data: ratings = [] } = useApi(() => api.ratings.summary(), []);
  const rows = articles
    .filter((a) => a.status === 'published' && (a.authorId === user.id || can.moderate(user)))
    .map((article) => ({ article, rating: ratings.find((r) => r.articleId === article.id && r.count > 0) }))
    .filter((row) => row.rating)
    .sort((a, b) => b.rating.average - a.rating.average);
  return (
    <Panel title="Ce qu’en disent les lecteurs" link="/articles?sort=rating" linkLabel="Classement public">
      {!rows.length && <p className="muted">Pas encore de note. Elles apparaîtront ici dès qu’un abonné notera un bloc.</p>}
      <ul className="score-list">
        {rows.slice(0, 5).map(({ article, rating }) => (
          <li key={article.id}>
            <Link to={`/articles/${article.slug}`}>{article.title}</Link>
            <span className="score">
              {rating.average.toLocaleString('fr-FR', { maximumFractionDigits: 1 })}/5
              <small className="muted">
                {rating.count} note{rating.count > 1 ? 's' : ''}
              </small>
            </span>
            <i style={{ '--score': rating.average / 5 }} aria-hidden="true" />
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function DatasetUse({ articles }) {
  const { data: datasets = [] } = useApi(() => api.datasets.list(), []);
  const useOf = (id) => articles.filter((a) => a.status !== 'deleted' && a.blocks.some((b) => b.datasetId === id)).length;
  return (
    <Panel title="Vos données dans les articles" link="/studio/donnees" linkLabel="Tous les jeux de données">
      <ul className="panel-list">
        {datasets.slice(0, 5).map((dataset) => {
          const count = useOf(dataset.id);
          return (
            <li key={dataset.id}>
              <p>
                <strong>{dataset.name}</strong>
                <span className="muted">{count ? `Utilisé dans ${count} article${count > 1 ? 's' : ''}` : 'Pas encore utilisé'}</span>
              </p>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}

function CurrentTheme() {
  const { data: themes = [] } = useApi(() => api.themes.list(), []);
  const values = themes.find((t) => t.id === 'site')?.values ?? {};
  return (
    <Panel title="Couleurs du site" link="/studio/theme" linkLabel="Modifier le thème">
      <ul className="swatches">
        {THEME_FIELDS.filter((field) => field.type === 'color').map((field) => (
          <li key={field.key}>
            <i style={{ background: values[field.key] || field.default }} aria-hidden="true" />
            {field.label}
          </li>
        ))}
      </ul>
    </Panel>
  );
}
