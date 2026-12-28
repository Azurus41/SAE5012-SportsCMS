import { describe, expect, it } from 'vitest';
import { canOpenStudio, studioSections } from './sections.js';

const pagesOf = (role) => studioSections({ id: 'u', role }).map((section) => section.path);

describe('pages du studio selon le rôle', () => {
  it('reste fermé au visiteur et à l’abonné', () => {
    expect(canOpenStudio(null)).toBe(false);
    expect(canOpenStudio({ id: 'u', role: 'subscriber' })).toBe(false);
  });
  it('ouvre à chacun ses propres outils', () => {
    expect(pagesOf('author')).toEqual(['articles', 'medias']);
    expect(pagesOf('editor')).toEqual(['articles', 'medias']);
    expect(pagesOf('designer')).toEqual(['theme']);
    expect(pagesOf('provider')).toEqual(['donnees']);
  });
  it('ouvre tout à l’administrateur', () => {
    expect(pagesOf('admin')).toEqual(['articles', 'medias', 'donnees', 'theme', 'comptes']);
  });
});
