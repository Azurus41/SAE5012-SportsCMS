import { SPORTS, TOPICS, readingTime } from '../constants.js';

// Recherche, filtres et tri de la page Articles. Fonctions pures, testées dans articleFilters.test.js.

export const DATES = { all: 'Toutes les dates', '30d': '30 derniers jours', '90d': '3 derniers mois', year: 'Cette année' };
export const TIMES = { short: 'Moins de 5 min', medium: '5 à 10 min', long: 'Plus de 10 min' };
export const SORTS = { recent: 'Plus récents', old: 'Plus anciens', rating: 'Mieux notés', time: 'Lecture la plus courte' };

const DAY = 86400000;
const lengthOf = (article) => {
  const minutes = readingTime(article.blocks);
  if (minutes < 5) return 'short';
  return minutes <= 10 ? 'medium' : 'long';
};

function isInPeriod(article, period, now) {
  if (period === 'all') return true;
  const published = new Date(article.publishedAt || 0);
  if (period === 'year') return published.getFullYear() === now.getFullYear();
  return now - published <= (period === '30d' ? 30 : 90) * DAY;
}

// `authors` : comptes par identifiant ; `bookmarks` : identifiants des favoris ; `ratings` : résumé des notes de l'API.
export function filterArticles(articles, filters, { authors = {}, bookmarks = [], ratings = [], now = new Date() } = {}) {
  const { q = '', sports = [], topics = [], times = [], date = 'all', favorites = false, sort = 'recent' } = filters;
  const words = q.trim().toLowerCase();
  const averageOf = Object.fromEntries(ratings.map((r) => [r.articleId, r.average]));
  const dateOf = (article) => article.publishedAt || '';
  const sorters = {
    recent: (a, b) => dateOf(b).localeCompare(dateOf(a)),
    old: (a, b) => dateOf(a).localeCompare(dateOf(b)),
    time: (a, b) => readingTime(a.blocks) - readingTime(b.blocks),
    rating: (a, b) => (averageOf[b.id] || 0) - (averageOf[a.id] || 0),
  };

  return articles
    .filter((article) => {
      if (sports.length && !sports.includes(article.sport)) return false;
      if (topics.length && !topics.includes(article.topic)) return false;
      if (times.length && !times.includes(lengthOf(article))) return false;
      if (favorites && !bookmarks.includes(article.id)) return false;
      if (!isInPeriod(article, date, now)) return false;
      const text = [article.title, article.summary, authors[article.authorId]?.name, SPORTS[article.sport], TOPICS[article.topic]];
      return !words || text.join(' ').toLowerCase().includes(words);
    })
    .sort(sorters[sort] ?? sorters.recent);
}
