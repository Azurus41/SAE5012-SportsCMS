import can from '../auth/permissions.js';

// Pages du studio (l'espace de travail du CMS). `allowed` décide qui les voit, avec les droits de auth/permissions.js.
export const STUDIO_SECTIONS = [
  { path: 'articles', label: 'Articles', icon: 'newspaper', allowed: can.seeDrafts },
  { path: 'medias', label: 'Médiathèque', icon: 'image', allowed: can.createArticle },
  { path: 'donnees', label: 'Jeux de données', icon: 'database', allowed: can.manageDatasets },
  { path: 'theme', label: 'Thème', icon: 'palette', allowed: can.editTheme },
  { path: 'comptes', label: 'Comptes', icon: 'users', allowed: can.moderate },
];

export const studioSections = (user) => STUDIO_SECTIONS.filter((section) => section.allowed(user));

// Le studio n'a de sens que si au moins une page est ouverte à ce rôle (ni visiteur, ni abonné).
export const canOpenStudio = (user) => studioSections(user).length > 0;
