import { useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { useApi } from '../api/index.js';
import { useSession } from '../auth/SessionContext.jsx';
import can from '../auth/permissions.js';
import ArticleBlocks from '../article/ArticleBlocks.jsx';
import Comments from '../article/Comments.jsx';
import ManageBar from '../article/ManageBar.jsx';
import ReaderActions from '../article/ReaderActions.jsx';
import ReadingProgress from '../article/ReadingProgress.jsx';
import useScrollSpy from '../article/useScrollSpy.js';
import { headingId } from '../blocks/BlockView.jsx';
import SportCover from '../components/SportCover.jsx';
import { useAction } from '../components/Toast.jsx';
import { SPORTS, TOPICS, formatDate, initials, readingTime } from '../constants.js';
import { resolveUrl } from '../data/datasetLoader.js';
import { themeStyle } from '../theme/themeFields.js';

// Page d'un article : charge les données, vérifie que ce lecteur a le droit de le voir, applique son thème.
export default function ArticlePage() {
  const { slug } = useParams();
  const { user } = useSession();
  const { data: article, error, loading } = useApi(() => api.articles.get(slug), [slug]);
  const { data: users = [] } = useApi(() => api.users.list(), []);
  const { data: datasets = [] } = useApi(() => api.datasets.list(), []);
  const { data: media = [] } = useApi(() => api.media.list(), []);
  const { data: themes = [] } = useApi(() => api.themes.list(), []);

  if (loading && !article) return <p className="container page-pad muted">Chargement de l’article…</p>;
  const author = users.find((u) => u.id === article?.authorId);
  if (error || !article || isHidden(article, author, user)) return <NotFoundMessage />;

  const articleTheme = themes.find((t) => t.scope === 'article' && t.target === article.id);
  return (
    <ArticleView
      key={article.id}
      article={article}
      author={author}
      user={user}
      users={users}
      datasets={datasets}
      media={media}
      style={{ ...themeStyle(articleTheme?.values), ...themeStyle(article.themeOverride) }}
    />
  );
}

function isHidden(article, author, user) {
  if (can.moderate(user)) return false;
  if (article.status === 'draft') return !can.editArticle(user, article);
  return article.status === 'deleted' || !!author?.banned;
}

function NotFoundMessage() {
  return (
    <section className="container page-pad">
      <h1 className="page-title">Hors jeu</h1>
      <p className="lead-sm">Cet article n’existe pas, n’est pas publié ou a été retiré par la modération.</p>
      <Link className="btn btn-primary" to="/articles">
        Voir tous les articles
      </Link>
    </section>
  );
}

function ArticleView({ article, author, user, users, datasets, media, style }) {
  const run = useAction();
  const body = useRef(null);
  const { data: ratings = [] } = useApi(() => api.ratings.list(article.id), [article.id]);
  const usedDatasets = datasets.filter((d) => article.blocks.some((b) => b.type === 'chart' && b.datasetId === d.id));

  return (
    <article className="article-page themed" style={style}>
      <ReadingProgress target={body} />
      <ManageBar article={article} author={author} user={user} />

      <header className="container article-head">
        <p className="breadcrumb">
          <Link to={`/articles?sport=${article.sport}`}>{SPORTS[article.sport]}</Link>
          <span aria-hidden="true">/</span>
          <Link to={`/articles?topic=${article.topic}`}>{TOPICS[article.topic]}</Link>
        </p>
        <h1 className="article-title">{article.title}</h1>
        <div className="article-intro">
          <p className="article-summary">{article.summary}</p>
          <div className="article-meta">
            <span className="avatar" aria-hidden="true">
              {initials(author?.name)}
            </span>
            <p>
              <strong>{author?.name}</strong>
              <span className="muted">
                {formatDate(article.publishedAt || article.updatedAt, { day: 'numeric', month: 'long', year: 'numeric' })}, {readingTime(article.blocks)} min de
                lecture
              </span>
            </p>
          </div>
        </div>
      </header>

      <div className="container article-cover">
        <SportCover sport={article.sport} seed={article.slug} media={media.find((m) => m.id === article.bannerMediaId)} />
      </div>

      <div className="container reading-area">
        <aside className="reading-sidebar">
          <TableOfContents headings={article.blocks.filter((b) => b.type === 'heading')} />
          <ReaderActions article={article} user={user} />
        </aside>
        <div className="reading-column">
          <div className="article-body" ref={body}>
            <ArticleBlocks article={article} datasets={datasets} media={media} ratings={ratings} user={user} run={run} />
          </div>
          {usedDatasets.length > 0 && <Sources datasets={usedDatasets} />}
          <Comments article={article} users={users} user={user} run={run} />
        </div>
      </div>
    </article>
  );
}

function TableOfContents({ headings }) {
  const active = useScrollSpy(headings.map(headingId));
  if (!headings.length) return null;
  return (
    <nav aria-label="Dans cet article">
      <ol className="toc">
        {headings.map((heading) => (
          <li key={heading.id}>
            <a href={`#${headingId(heading)}`} aria-current={active === headingId(heading) ? 'true' : undefined}>
              {heading.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

// D'où viennent les chiffres : chaque jeu de données utilisé, à télécharger.
function Sources({ datasets }) {
  return (
    <section className="source-notes" id="sources">
      <h2 className="section-title">Sources et méthode</h2>
      <ul>
        {datasets.map((d) => (
          <li key={d.id}>
            <a href={d.url.startsWith('data:') ? undefined : resolveUrl(d.url)} download={d.name} className="text-link">
              {d.name}
            </a>
            <p>{d.description}</p>
            <p className="muted small">
              {d.rows ? `${d.rows} lignes, ` : ''}
              {d.variables.length} variables
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
