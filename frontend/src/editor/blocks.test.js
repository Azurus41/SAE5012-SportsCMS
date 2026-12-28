import { describe, expect, it } from 'vitest';
import { convert, createBlock, duplicate, insertAt, moveTo, withoutEmptyText } from './blocks.js';
import { firstProblem, publishChecks } from './publishChecks.js';

const blocks = ['a', 'b', 'c', 'd'].map((id) => ({ id, type: 'text', text: id }));
const order = (list) => list.map((b) => b.id).join('');
const dataset = { id: 'ds', name: 'buts.csv', variables: [{ name: 'Équipe', kind: 'categorical' }, { name: 'Buts', kind: 'numeric' }] };

describe('blocs de l’éditeur', () => {
  it('déplace un bloc vers le bas, vers le haut et à la fin', () => {
    expect(order(moveTo(blocks, 'a', 2))).toBe('bacd');
    expect(order(moveTo(blocks, 'd', 1))).toBe('adbc');
    expect(order(moveTo(blocks, 'b', 4))).toBe('acdb');
    expect(order(moveTo(blocks, 'b', 1))).toBe('abcd');
    expect(order(blocks)).toBe('abcd');
  });
  it('insère et duplique juste après, avec un nouvel identifiant', () => {
    expect(order(insertAt(blocks, 1, { id: 'x' }))).toBe('axbcd');
    const copy = duplicate(blocks, 'b');
    expect(copy[2]).toMatchObject({ text: 'b' });
    expect(copy[2].id).not.toBe('b');
  });
  it('garde le texte quand on change la nature d’un bloc', () => {
    expect(convert(blocks[0], 'h3')).toEqual({ id: 'a', type: 'heading', level: 3, text: 'a' });
  });
  it('retire les textes vides avant de publier, garde les graphiques', () => {
    const list = [...blocks, createBlock('text'), createBlock('heading', { text: ' ' }), createBlock('chart')];
    expect(withoutEmptyText(list).map((b) => b.type)).toEqual(['text', 'text', 'text', 'text', 'chart']);
  });
  it('propose un graphique déjà rempli avec les variables du jeu', () => {
    expect(createBlock('chart', {}, dataset)).toMatchObject({ datasetId: 'ds', chartType: 'bar', x: 'Équipe', y: 'Buts' });
  });
});

describe('prêt à publier', () => {
  const draft = { title: 'Titre', summary: 'Résumé', type: 'dashboard', blocks: [] };
  it('demande une visualisation pour une narration', () => {
    expect(firstProblem(publishChecks(draft, [dataset]))).toMatch('visualisation');
    expect(firstProblem(publishChecks({ ...draft, type: 'classic' }, []))).toBeUndefined();
  });
  it('accepte un graphique complet, refuse un graphique sans données', () => {
    expect(firstProblem(publishChecks({ ...draft, blocks: [createBlock('chart', {}, dataset)] }, [dataset]))).toBeUndefined();
    expect(firstProblem(publishChecks({ ...draft, blocks: [createBlock('chart')] }, [dataset]))).toMatch('Graphique 1');
  });
  it('conseille une description d’image sans bloquer', () => {
    const checks = publishChecks({ ...draft, type: 'classic', blocks: [createBlock('image')] }, []);
    expect(checks.at(-1)).toMatchObject({ done: false, required: false });
    expect(firstProblem(checks)).toBeUndefined();
  });
});
