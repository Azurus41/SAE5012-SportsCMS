import { describe, expect, it } from 'vitest';
import { commentThreads } from './commentThreads.js';

describe('commentThreads', () => {
  it('range les réponses sous leur commentaire en gardant l’ordre', () => {
    const threads = commentThreads([
      { id: 'a', parentId: null },
      { id: 'b' },
      { id: 'a1', parentId: 'a' },
      { id: 'a2', parentId: 'a' },
    ]);
    expect(threads.map((t) => [t.comment.id, t.replies.map((r) => r.id)])).toEqual([
      ['a', ['a1', 'a2']],
      ['b', []],
    ]);
  });

  it('garde visible une réponse dont le commentaire d’origine est absent', () => {
    expect(commentThreads([{ id: 'x', parentId: 'disparu' }])).toHaveLength(1);
  });
});
