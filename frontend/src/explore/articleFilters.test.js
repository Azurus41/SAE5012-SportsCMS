import { describe, expect, it } from 'vitest';
import { filterArticles } from './articleFilters.js';

const article = (id, props) => ({ id, title: id, summary: '', sport: 'football', topic: 'tactique', authorId: 'u1', blocks: [], ...props });
const articles = [
  article('ancien', { publishedAt: '2026-01-10T10:00:00Z' }),
  article('recent', { publishedAt: '2026-12-20T10:00:00Z', sport: 'tennis' }),
  article('moyen', { publishedAt: '2026-11-15T10:00:00Z', topic: 'culture' }),
];
const context = { now: new Date('2026-12-28'), authors: { u1: { name: 'Priya Shah' } } };
const ids = (filters, more) => filterArticles(articles, filters, { ...context, ...more }).map((a) => a.id);

describe('filtres de la page Articles', () => {
  it('trie du plus récent au plus ancien par défaut', () => {
    expect(ids({})).toEqual(['recent', 'moyen', 'ancien']);
  });
  it('filtre par sport, sujet et date', () => {
    expect(ids({ sports: ['tennis'] })).toEqual(['recent']);
    expect(ids({ topics: ['culture'] })).toEqual(['moyen']);
    expect(ids({ date: '30d' })).toEqual(['recent']);
    expect(ids({ date: '90d' })).toEqual(['recent', 'moyen']);
  });
  it('cherche aussi dans le nom de l’auteur et du sport', () => {
    expect(ids({ q: 'priya' })).toHaveLength(3);
    expect(ids({ q: 'TENNIS' })).toEqual(['recent']);
  });
  it('ne garde que les favoris et trie par note', () => {
    expect(ids({ favorites: true }, { bookmarks: ['moyen'] })).toEqual(['moyen']);
    expect(ids({ sort: 'rating' }, { ratings: [{ articleId: 'ancien', average: 5 }] })[0]).toBe('ancien');
  });
});
