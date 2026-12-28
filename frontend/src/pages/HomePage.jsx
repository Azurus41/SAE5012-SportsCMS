import { useCallback, useMemo } from 'react';
import api, { useApi } from '../api/index.js';
import { useSession } from '../auth/SessionContext.jsx';
import can from '../auth/permissions.js';
import AuthorCall from '../home/AuthorCall.jsx';
import DataStory from '../home/DataStory.jsx';
import LatestArticles from '../home/LatestArticles.jsx';
import SportsHero from '../home/SportsHero.jsx';
import TeamSheet from '../home/TeamSheet.jsx';
import useStories from '../home/useStories.js';
import '../home/styles/hero.css';
import '../home/styles/story.css';
import '../home/styles/team.css';
import '../home/styles/sections.css';

// Accueil : page de présentation de l'outil (texte + 3D WebGL), la même pour tous.
// Les sections sont dans src/home/ (voir son README) ; les indicateurs du CMS sont dans le studio.
export default function HomePage() {
  const { user } = useSession();
  const { data: articles = [] } = useApi(() => api.articles.list(), []);
  const { data: users = [] } = useApi(() => api.users.list(), []);
  const { data: media = [] } = useApi(() => api.media.list(), []);
  const { data: datasets } = useApi(() => api.datasets.list(), []);
  const stories = useStories(datasets);

  // Articles visibles par tous, du plus récent au plus ancien, avec le nom de leur auteur et leur bannière.
  const published = useMemo(() => {
    const authors = new Map(users.map((u) => [u.id, u]));
    return articles
      .filter((a) => a.status === 'published' && !authors.get(a.authorId)?.banned)
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
      .map((a) => ({ ...a, authorName: authors.get(a.authorId)?.name, banner: media.find((m) => m.id === a.bannerMediaId) }));
  }, [articles, users, media]);
  const articlesOf = useCallback((sport) => published.filter((a) => a.sport === sport), [published]);

  // Un visiteur peut cliquer sur « Écrire » : l'éditeur lui propose de se connecter.
  const canWrite = !user || can.createArticle(user);
  // La démonstration montre les chiffres de stories.football : il lui faut un article qui utilise vraiment ce jeu de données.
  const demoArticle = articlesOf('football').find((a) => a.blocks.some((b) => b.datasetId === stories.football?.dataset.id));

  return (
    <div className="home">
      <SportsHero
        title="Le sport raconté par les données."
        lead="Touchline est un CMS où les auteurs transforment des jeux de données sportifs en récits, avec des graphiques que le lecteur manipule."
        stories={stories}
        articlesOf={articlesOf}
        canWrite={canWrite}
      />
      {stories.football && <DataStory story={stories.football} article={demoArticle} />}
      <TeamSheet />
      <LatestArticles articles={published.slice(0, 4)} />
      <AuthorCall story={stories.football} article={demoArticle} canWrite={canWrite} />
    </div>
  );
}
