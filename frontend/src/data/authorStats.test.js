import { describe, expect, it } from 'vitest';
import { authorStats } from './authorStats.js';

const articles = [
  { id: 'a', authorId: 'u', status: 'published', publishedAt: '2026-10-01' },
  { id: 'b', authorId: 'u', status: 'published', publishedAt: '2026-11-01' },
  { id: 'c', authorId: 'u', status: 'draft' },
  { id: 'd', authorId: 'x', status: 'published', publishedAt: '2026-12-01' },
];

describe('statistiques d’un auteur', () => {
  it('ne compte que ses articles publiés, le plus récent d’abord', () => {
    expect(authorStats('u', articles, []).published.map((a) => a.id)).toEqual(['b', 'a']);
  });
  it('pondère la moyenne par le nombre de notes', () => {
    const ratings = [{ articleId: 'a', average: 5, count: 3 }, { articleId: 'b', average: 1, count: 1 }, { articleId: 'd', average: 1, count: 9 }];
    expect(authorStats('u', articles, ratings)).toMatchObject({ votes: 4, average: 4 });
  });
  it('n’invente pas de note', () => {
    expect(authorStats('u', articles, []).average).toBeNull();
  });
});
