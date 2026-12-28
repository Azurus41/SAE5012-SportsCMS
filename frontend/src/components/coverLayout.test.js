import { describe, expect, it } from 'vitest';
import { layoutFor } from './coverLayout.js';

describe('jaquettes', () => {
  it('garde la même composition pour un même article', () => {
    expect(layoutFor('le-pressing-haut')).toBe(layoutFor('le-pressing-haut'));
  });
  it('varie d’un article à l’autre', () => {
    const slugs = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
    expect(new Set(slugs.map(layoutFor)).size).toBeGreaterThan(2);
  });
  it('accepte un article sans adresse (brouillon)', () => {
    expect(layoutFor(undefined)).toBeDefined();
  });
});
