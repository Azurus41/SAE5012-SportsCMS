import { useEffect, useMemo, useRef, useState } from 'react';
import api, { useApi } from '../api/index.js';
import ArticleCard from '../components/ArticleCard.jsx';
import Icon from '../components/Icon.jsx';
import { TOPICS } from '../constants.js';
import { readBookmarks } from '../data/bookmarks.js';
import FilterPanel from '../explore/FilterPanel.jsx';
import SportPicker from '../explore/SportPicker.jsx';
import { DATES, SORTS, TIMES, filterArticles } from '../explore/articleFilters.js';
import useFilterParams from '../explore/useFilterParams.js';

const PAGE_SIZE = 7; // 1 grand article + 2 rangées de 3

// Page publique des articles. Brouillons et modération sont dans le studio (studio/ArticlesPage.jsx).
export default function ExplorePage() {
  const { filters, update, toggle, reset } = useFilterParams();
  const { data: articles = [], loading } = useApi(() => api.articles.list(), []);
  const { data: users = [] } = useApi(() => api.users.list(), []);
  const { data: media = [] } = useApi(() => api.media.list(), []);
  const { data: ratings = [] } = useApi(() => api.ratings.summary(), []);
  const activeFilters = describeFilters(filters);
  const [panelOpen, setPanelOpen] = useState(activeFilters.some((f) => f.inPanel));
  const search = useSearchShortcut();

  const authors = useMemo(() => Object.fromEntries(users.map((u) => [u.id, u])), [users]);
  const published = useMemo(() => articles.filter((a) => a.status === 'published' && !authors[a.authorId]?.banned), [articles, authors]);
  const results = useMemo(
    () => filterArticles(published, filters, { authors, ratings, bookmarks: readBookmarks() }),
    [published, filters, authors, ratings],
  );
  const counts = useMemo(() => {
    const total = { all: published.length };
    for (const { sport } of published) total[sport] = (total[sport] ?? 0) + 1;
    return total;
  }, [published]);

  const pages = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const page = Math.min(filters.page, pages);
  const [first, ...others] = results.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const bannerOf = (article) => media.find((m) => m.id === article.bannerMediaId);

  return (
    <div className="container explore">
      <header className="explore-head">
        <h1 className="page-title">Les articles</h1>
        <label className="search">
          <Icon name="search" size={20} />
          <span className="sr-only">Rechercher un article ou un auteur</span>
          <input ref={search} type="search" value={filters.q} onChange={(e) => update({ q: e.target.value })} placeholder="Un titre, un auteur, un sujet" />
        </label>
      </header>

      <SportPicker selected={filters.sports} counts={counts} onToggle={(key) => toggle('sport', filters.sports, key)} onReset={() => update({ sport: '' })} />

      <div className="results-bar">
        <p aria-live="polite">
          <strong>{results.length}</strong> article{results.length > 1 ? 's' : ''}
        </p>
        <button type="button" className="btn btn-sm btn-secondary" aria-expanded={panelOpen} aria-controls="filtres" onClick={() => setPanelOpen((open) => !open)}>
          <Icon name="filter" /> Filtres
        </button>
        {activeFilters.map(({ label, clear }) => (
          <button key={label} type="button" className="applied-filter" onClick={() => update(clear)}>
            {label}
            <Icon name="x" size={12} label="Retirer ce filtre" />
          </button>
        ))}
        <label className="results-sort">
          <span className="sr-only">Trier par</span>
          <select className="select" value={filters.sort} onChange={(e) => update({ sort: e.target.value === 'recent' ? '' : e.target.value })}>
            {Object.entries(SORTS).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>
      {panelOpen && <FilterPanel filters={filters} update={update} toggle={toggle} />}

      {loading && !articles.length && <p className="muted">Chargement des articles…</p>}
      {!loading && !first && (
        <div className="empty-state">
          <h2>{filters.favorites ? 'Aucun favori ici' : 'Aucun article trouvé'}</h2>
          <p className="muted">
            {filters.favorites
              ? 'Le marque-page, en haut d’un article, l’ajoute à vos favoris.'
              : 'Essayez un autre mot ou retirez un filtre.'}
          </p>
          <button type="button" className="btn btn-secondary" onClick={reset}>
            Voir tous les articles
          </button>
        </div>
      )}
      {first && <ArticleCard featured article={first} author={authors[first.authorId]} media={bannerOf(first)} />}
      {others.length > 0 && (
        <div className="card-grid">
          {others.map((article) => (
            <ArticleCard key={article.id} article={article} author={authors[article.authorId]} media={bannerOf(article)} />
          ))}
        </div>
      )}
      {pages > 1 && <Pagination page={page} pages={pages} onChange={(n) => update({ page: n === 1 ? '' : String(n) })} />}
    </div>
  );
}

function Pagination({ page, pages, onChange }) {
  const goTo = (n) => {
    onChange(n);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  return (
    <nav className="pagination" aria-label="Pages de résultats">
      <button type="button" className="icon-button" disabled={page === 1} onClick={() => goTo(page - 1)}>
        <Icon name="arrow-left" label="Page précédente" />
      </button>
      {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
        <button key={n} type="button" className="page" aria-current={n === page ? 'page' : undefined} onClick={() => goTo(n)}>
          {n}
        </button>
      ))}
      <button type="button" className="icon-button" disabled={page === pages} onClick={() => goTo(page + 1)}>
        <Icon name="arrow-right" label="Page suivante" />
      </button>
    </nav>
  );
}

// Filtres actifs, affichés en étiquettes à retirer. Les sports n'y sont pas : leurs tuiles montrent déjà le choix.
function describeFilters({ topics, times, date, favorites }) {
  const without = (list, value) => list.filter((v) => v !== value);
  return [
    ...topics.map((key) => ({ label: TOPICS[key] ?? key, clear: { topic: without(topics, key) }, inPanel: true })),
    ...times.map((key) => ({ label: TIMES[key] ?? key, clear: { time: without(times, key) }, inPanel: true })),
    ...(date !== 'all' ? [{ label: DATES[date] ?? date, clear: { date: '' }, inPanel: true }] : []),
    ...(favorites ? [{ label: 'Favoris', clear: { favoris: '' }, inPanel: false }] : []),
  ];
}

// ⌘K ou Ctrl+K place le curseur dans la recherche.
function useSearchShortcut() {
  const input = useRef(null);
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  return input;
}
