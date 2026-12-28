import { availableChartTypes } from '../data/chartRules.js';
import { autoFields } from './autoFields.js';

// Opérations sur la liste des blocs d'un article. Fonctions pures (la liste reçue n'est jamais modifiée),
// testées dans blocks.test.js.

export const newId = () => `b-${Math.random().toString(36).slice(2, 10)}`;

// Nouveau bloc prêt à remplir. `dataset` : jeu utilisé par défaut pour un graphique.
export function createBlock(type, extra = {}, dataset) {
  const base = { id: newId(), type };
  if (type === 'heading') return { ...base, level: 2, text: '', ...extra };
  if (type === 'text' || type === 'quote') return { ...base, text: '', ...extra };
  if (type !== 'chart' || !dataset) return { ...base, ...extra };
  const allowed = availableChartTypes(dataset.variables);
  const chartType = [extra.chartType, 'bar', allowed[0]].find((type) => allowed.includes(type));
  return { ...base, colors: {}, title: '', caption: `Source : ${dataset.name}`, ...extra, datasetId: dataset.id, chartType, ...autoFields(chartType, dataset) };
}

export function insertAt(blocks, index, block) {
  return [...blocks.slice(0, index), block, ...blocks.slice(index)];
}

// Déplace un bloc devant la position `index` de la liste actuelle (index = longueur : à la fin).
export function moveTo(blocks, id, index) {
  const from = blocks.findIndex((b) => b.id === id);
  if (from < 0) return blocks;
  const others = blocks.filter((b) => b.id !== id);
  return insertAt(others, from < index ? index - 1 : index, blocks[from]);
}

export function duplicate(blocks, id) {
  const index = blocks.findIndex((b) => b.id === id);
  return insertAt(blocks, index + 1, { ...structuredClone(blocks[index]), id: newId() });
}

// Change la nature d'un bloc de texte en gardant ce qui est écrit. `kind` : text, quote, h2, h3 ou h4.
export function convert(block, kind) {
  const { id, text = '' } = block;
  if (kind === 'text') return { id, type: 'text', text };
  if (kind === 'quote') return { id, type: 'quote', text, cite: '' };
  return { id, type: 'heading', level: Number(kind.slice(1)), text };
}

export const kindOf = (block) => (block?.type === 'heading' ? `h${block.level || 2}` : block?.type);

export const isTextBlock = (block) => ['text', 'heading', 'quote'].includes(block?.type);

// Un titre ou un paragraphe laissé vide n'a rien à faire dans l'article publié.
export const withoutEmptyText = (blocks) => blocks.filter((block) => !isTextBlock(block) || block.text?.trim());
