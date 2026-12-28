import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import '@fontsource/big-shoulders-display/latin-700';
import '@fontsource/big-shoulders-display/latin-900';
import api, { useApi } from '../api/index.js';
import { useSession } from '../auth/SessionContext.jsx';
import can from '../auth/permissions.js';
import AuthorCall from '../home/AuthorCall.jsx';
import DataStory from '../home/DataStory.jsx';
import LatestArticles from '../home/LatestArticles.jsx';
import SportsHero from '../home/SportsHero.jsx';
import useStories from '../home/useStories.js';
import '../home/styles/hero.css';
import '../home/styles/story.css';
import '../home/styles/sections.css';

const TEXTS = {
  public: {
    title: 'Le sport raconté par les données.',
    lead: 'Touchline est un CMS où les auteurs transforment des jeux de données sportifs en récits, avec des graphiques que le lecteur manipule.',
  },
  admin: {
    title: 'Gérer le contenu. Contrôler la plateforme.',
    lead: 'Suivez les publications, modérez les auteurs et gérez les articles depuis une vue centralisée.',
  },
};

// Accueil : page de présentation de l'outil (texte + 3D WebGL). L'administrateur y voit aussi ses indicateurs.
// Les sections sont dans src/home/ (voir son README).
export default function HomePage() {
  const { user } = useSession();
  const isAdmin = user?.role === 'admin';
  const { data: articles = [] } = useApi(() => api.articles.list(), []);
  const { data: users = [] } = useApi(() => api.users.list(), []);
  const { data: datasets } = useApi(() => api.datasets.list(), []);
  const stories = useStories(datasets);

  // Articles visibles par tous, du plus récent au plus ancien, avec le nom de leur auteur.
  const published = useMemo(() => {
    const authors = new Map(users.map((u) => [u.id, u]));
    return articles
      .filter((a) => a.status === 'published' && !authors.get(a.authorId)?.banned)
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
      .map((a) => ({ ...a, authorName: authors.get(a.authorId)?.name }));
  }, [articles, users]);
  const articlesOf = useCallback((sport) => published.filter((a) => a.sport === sport), [published]);

  // Un visiteur peut cliquer sur « Écrire » : l'éditeur lui propose de se connecter.
  const canWrite = !user || can.createArticle(user);
  const [footballArticle] = articlesOf('football');
  const { title, lead } = isAdmin ? TEXTS.admin : TEXTS.public;

  return (
    <div className="home">
      <SportsHero title={title} lead={lead} stories={stories} articlesOf={articlesOf} canWrite={canWrite} />
      {isAdmin && <AdminStats articles={articles} users={users} />}
      {!isAdmin && stories.football && <DataStory story={stories.football} title={footballArticle?.title} />}
      <LatestArticles articles={published.slice(0, 4)} />
      <AuthorCall story={stories.football} article={footballArticle} canWrite={canWrite} />
    </div>
  );
}

function AdminStats({ articles, users }) {
  const count = (test) => articles.filter(test).length;
  return (
    <section className="container admin-stats" aria-label="Indicateurs de modération">
      <Stat value={count((a) => a.status === 'published')} label="Articles publiés" />
      <Stat value={count((a) => a.status === 'draft')} label="Brouillons" />
      <Stat value={count((a) => a.reports?.length)} label="Articles signalés" to="/articles?moderation=reports" />
      <Stat value={users.filter((u) => u.banned).length} label="Auteurs bannis" to="/auteurs" />
    </section>
  );
}

function Stat({ value, label, to }) {
  const content = (
    <>
      <span className="stat-value">{value}</span>
      <span className="muted small">{label}</span>
    </>
  );
  return to ? (
    <Link to={to} className="stat">
      {content}
    </Link>
  ) : (
    <div className="stat">{content}</div>
  );
}
