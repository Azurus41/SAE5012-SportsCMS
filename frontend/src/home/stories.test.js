import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { createSeed } from '../api/seed.js';
import { parseCsv, typedRows } from '../data/csv.js';
import { buildStory, storyDatasetId } from './stories.js';

// Lignes réelles des fichiers de démonstration, lues comme le fait le site.
function rowsOf(sport) {
  const dataset = createSeed().datasets.find((d) => d.id === storyDatasetId(sport));
  const file = new URL(`../../public${dataset.url}`, import.meta.url);
  return typedRows(parseCsv(readFileSync(file, 'utf8'), {}), dataset.variables);
}

describe('chiffres de l’accueil', () => {
  it('football : +44 % de récupérations hautes', () => {
    const story = buildStory('football', rowsOf('football'));
    expect(story.figure).toBe('+44\u00a0%');
    expect(story.values.map((v) => v.display)).toEqual(['7,2', '8,1', '7,9', '9,2', '9,9', '10,4']);
  });

  it('tennis : les services rapides gagnent plus de points', () => {
    const story = buildStory('tennis', rowsOf('tennis'));
    expect(story.points).toHaveLength(24);
    expect(story.groups.map((g) => g.name)).toEqual(['Dur', 'Terre battue', 'Gazon']);
    expect(story.x).toMatchObject({ min: 151, max: 184 });
    expect(story.text).toMatch(/contre 48/);
  });

  it('athlétisme : le dernier tour est le plus rapide', () => {
    const story = buildStory('athletisme', rowsOf('athletisme'));
    expect(story.figure).toBe('57,5\u00a0s');
    expect(story.text).toContain('le plus rapide des quatre');
  });

  it('pas de récit sans données ou si les colonnes ont changé', () => {
    expect(buildStory('basketball', [{ a: 1 }])).toBeNull();
    expect(buildStory('football', undefined)).toBeNull();
    expect(buildStory('football', [{ Semaine: 'S1' }])).toBeNull();
  });
});
