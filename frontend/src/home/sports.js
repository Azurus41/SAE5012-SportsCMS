// Univers visuel de chaque sport : couleurs (accueil et jaquettes) et façon de se déplacer en 3D.
// Les articles et les chiffres ne sont pas ici : ils viennent de l'API (voir stories.js et HomePage.jsx).

import { CHALK, INK } from './palette.js';

export const HOME_SPORTS = [
  {
    key: 'football',
    article: 'le football',
    rolls: true, // les ballons roulent, la médaille se balance
    colors: { surface: '#0e6b3b', text: CHALK, line: CHALK, data: '#ffffff', highlight: '#c6f432' },
  },
  {
    key: 'basketball',
    article: 'le basket',
    rolls: true,
    glint: true, // reflet blanc (invisible sur le ballon de foot, déjà blanc)
    colors: { surface: '#e0a458', text: INK, line: INK },
  },
  {
    key: 'tennis',
    article: 'le tennis',
    rolls: true,
    glint: true,
    colors: { surface: '#1f5fae', text: CHALK, line: CHALK },
  },
  {
    key: 'athletisme',
    article: 'l’athlétisme',
    rolls: false,
    colors: { surface: '#a8321f', text: CHALK, line: CHALK, data: '#ffffff' },
  },
];

export const surfaceOf = (sportKey) => HOME_SPORTS.find((sport) => sport.key === sportKey)?.colors;
