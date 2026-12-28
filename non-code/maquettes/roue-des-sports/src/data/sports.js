import { TENNIS_POINTS } from './tennisPoints.js';

// Tout le contenu de la roue. Titres, résumés, auteurs, variables et valeurs viennent des données
// de démonstration du site (frontend/src/api/seed.js et frontend/public/datasets/).
// Dans le site, ils seront lus par l'API ; seuls `colors` et `story.kind` resteront ici.

const INK = '#0d0f12';
const CHALK = '#f3f1ea';

export const SPORTS = [
  {
    key: 'football',
    name: 'Football',
    article: 'le football',
    colors: { surface: '#0e6b3b', text: CHALK, line: CHALK, data: CHALK, highlight: '#c6f432' },
    articleCount: 2,
    featured: {
      title: 'Le pressing haut change le jeu',
      summary: 'Six semaines de matchs pour comprendre où le ballon est récupéré, et pourquoi l’intensité seule ne suffit pas.',
      author: 'Alex Morgan',
      kind: 'Narration',
    },
    dataset: {
      name: 'pressing_sample.csv',
      variables: [['Semaine', 'cat'], ['Récupérations hautes', 'num'], ['PPDA', 'num'], ['Passes progressives', 'num']],
    },
    finding: { figure: '+44 %', text: 'de récupérations hautes par match entre la première et la sixième semaine.' },
    hint: 'Survolez une barre : le ballon saute dessus.',
    story: {
      kind: 'bars',
      values: [
        { label: 'S1', value: 7.2, display: '7,2' },
        { label: 'S2', value: 8.1, display: '8,1' },
        { label: 'S3', value: 7.9, display: '7,9' },
        { label: 'S4', value: 9.2, display: '9,2' },
        { label: 'S5', value: 9.9, display: '9,9' },
        { label: 'S6', value: 10.4, display: '10,4' },
      ],
    },
  },
  {
    key: 'basketball',
    name: 'Basket-ball',
    article: 'le basket',
    colors: { surface: '#e0a458', text: INK, line: INK, data: INK },
    articleCount: 1,
    featured: {
      title: 'La valeur de l’espace, pas seulement des tirs',
      summary: 'Pourquoi les meilleures attaques créent des occasions avant même que le joueur ne touche le ballon.',
      author: 'Leo Martin',
      kind: 'Article classique',
    },
    dataset: null,
    finding: { figure: 'À vous', text: 'Un article, mais encore aucun jeu de données. Le premier récit chiffré sur le basket reste à écrire.' },
    hint: 'Attrapez le ballon pour le faire tourner.',
    story: { kind: 'hoop', emptyTitle: 'Vos données ici', emptyDetail: 'CSV, JSON ou API' },
  },
  {
    key: 'tennis',
    name: 'Tennis',
    article: 'le tennis',
    colors: { surface: '#1f5fae', text: CHALK, line: CHALK, data: CHALK },
    articleCount: 1,
    featured: {
      title: 'Le deuxième service, réévalué',
      summary: 'Risque, placement et chiffres derrière un deuxième service plus agressif.',
      author: 'Priya Shah',
      kind: 'Narration',
    },
    dataset: {
      name: 'tennis_second_service.csv',
      variables: [['Joueur', 'cat'], ['Surface', 'cat'], ['Vitesse 2e service', 'num'], ['% points gagnés', 'num']],
    },
    finding: { figure: '54,8 %', text: 'de points gagnés en moyenne à 172 km/h et plus au deuxième service, contre 48,5 % sous 165 km/h.' },
    hint: 'Survolez un point pour lire le joueur et la surface.',
    story: {
      kind: 'scatter',
      x: { min: 151, max: 184 },
      y: { min: 45, max: 58 },
      groups: [
        { name: 'Dur', color: '#f3f1ea' },
        { name: 'Gazon', color: '#7be0a0' },
        { name: 'Terre battue', color: '#ff9d5c' },
      ],
      points: TENNIS_POINTS,
    },
  },
  {
    key: 'athletisme',
    name: 'Athlétisme',
    article: 'l’athlétisme',
    colors: { surface: '#a8321f', text: CHALK, line: CHALK, data: CHALK },
    articleCount: 2,
    featured: {
      title: 'Cadencer le dernier tour parfait',
      summary: 'Un regard plus précis sur les petites décisions qui séparent une bonne fin de course d’une grande.',
      author: 'Sam Okafor',
      kind: 'Narration',
    },
    dataset: {
      name: 'dernier_tour_1500m.csv',
      variables: [['Athlète', 'cat'], ['Catégorie', 'cat'], ['Tour 1 à 4 (s)', 'num'], ['Temps final (s)', 'num']],
    },
    finding: { figure: '57,5 s', text: 'au dernier tour en moyenne chez les élites du 1 500 m : le plus rapide des quatre.' },
    hint: 'Survolez un tour : la médaille y retourne. Plus haut = plus rapide.',
    story: {
      kind: 'line',
      values: [
        { label: 'Tour 1', value: 58.498, display: '58,5 s' },
        { label: 'Tour 2', value: 57.812, display: '57,8 s' },
        { label: 'Tour 3', value: 58.298, display: '58,3 s' },
        { label: 'Tour 4', value: 57.522, display: '57,5 s' },
      ],
    },
  },
];
