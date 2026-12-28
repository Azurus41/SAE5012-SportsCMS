import { mean } from 'd3-array';
import { formatNumber, groupBy } from '../data/aggregate.js';

// Ce que disent les données de chaque sport : on part des lignes d'un jeu de données du CMS,
// on obtient un chiffre clé, une phrase et les valeurs que la 3D met en scène.
// Un sport absent d'ici, ou dont le jeu de données a été supprimé, affiche « Vos données ici ».

const SURFACE_COLORS = ['#ffffff', '#ff9d5c', '#7be0a0', '#c6f432'];

const STORIES = {
  football: {
    datasetId: 'ds-pressing',
    columns: ['Semaine', 'Récupérations hautes'],
    build(rows, [week, recoveries]) {
      const values = rows.map((row) => ({ label: row[week], value: row[recoveries], display: formatNumber(row[recoveries]) }));
      const first = values[0];
      const last = values.at(-1);
      const change = Math.round((last.value / first.value - 1) * 100);
      return {
        kind: 'bars',
        values,
        valueName: recoveries,
        labelName: week,
        figure: `${change > 0 ? '+' : ''}${change}\u00a0%`,
        text: `de récupérations hautes par match entre ${first.label} et ${last.label}.`,
        hint: 'Survolez une barre : le ballon saute dessus.',
      };
    },
  },

  tennis: {
    datasetId: 'ds-tennis',
    columns: ['Joueur', 'Surface', 'Vitesse 2e service (km/h)', '% points gagnés 2e service'],
    build(rows, [player, surface, speed, won]) {
      const points = rows.map((row) => ({ name: row[player], group: row[surface], x: row[speed], y: row[won] }));
      // On compare le tiers des services les plus rapides au tiers des plus lents.
      const bySpeed = [...points].sort((a, b) => a.x - b.x);
      const third = Math.max(1, Math.round(points.length / 3));
      const slow = mean(bySpeed.slice(0, third), (p) => p.y);
      const fast = mean(bySpeed.slice(-third), (p) => p.y);
      const groups = [...new Set(points.map((p) => p.group))];
      return {
        kind: 'scatter',
        points,
        groups: groups.map((name, i) => ({ name, color: SURFACE_COLORS[i % SURFACE_COLORS.length] })),
        x: { ...range(points, 'x'), unit: 'km/h' },
        y: { ...range(points, 'y'), unit: '%' },
        figure: `${formatNumber(fast)}\u00a0%`,
        text: `de points gagnés avec les deuxièmes services les plus rapides, contre ${formatNumber(slow)}\u00a0% avec les plus lents.`,
        hint: 'Survolez un point pour lire le joueur et la surface.',
      };
    },
  },

  athletisme: {
    datasetId: 'ds-1500',
    columns: ['Catégorie', 'Tour 1 (s)', 'Tour 2 (s)', 'Tour 3 (s)', 'Tour 4 (s)'],
    build(rows, [category, ...laps]) {
      const values = laps.map((lap, i) => {
        const elite = groupBy(rows, category, lap, 'mean').find((group) => group.label === 'Élite');
        return { label: `Tour ${i + 1}`, value: elite.value, display: `${formatNumber(elite.value)}\u00a0s` };
      });
      const last = values.at(-1);
      const isFastest = values.every((lap) => last.value <= lap.value);
      return {
        kind: 'line',
        values,
        figure: last.display,
        text: `au dernier tour en moyenne chez les élites du 1 500 m${isFastest ? ' : le plus rapide des quatre' : ''}.`,
        hint: 'Survolez un tour : la médaille y retourne. Plus haut, plus rapide.',
      };
    },
  },
};

const range = (points, axis) => {
  const values = points.map((p) => p[axis]);
  return { min: Math.floor(Math.min(...values)), max: Math.ceil(Math.max(...values)) };
};

export const storyDatasetId = (sportKey) => STORIES[sportKey]?.datasetId;

// `rows` : lignes typées renvoyées par data/datasetLoader.js. Renvoie null si le fichier ne correspond plus.
export function buildStory(sportKey, rows) {
  const story = STORIES[sportKey];
  if (!story || !rows?.length || !story.columns.every((column) => column in rows[0])) return null;
  try {
    return story.build(rows, story.columns);
  } catch {
    return null;
  }
}
