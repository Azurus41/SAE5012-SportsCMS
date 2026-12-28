// Icônes : celles de la maquette Figma (assets/figma) et celles ajoutées pour le studio (assets/icons).
// Elles servent de masque : l'icône prend la couleur du texte, donc suit les thèmes et les fonds sombres.
const files = import.meta.glob(['../assets/figma/*.svg', '../assets/icons/*.svg'], { eager: true, import: 'default' });
const ICONS = Object.fromEntries(
  Object.entries(files).map(([path, url]) => [path.split('/').pop().replace('.svg', ''), url]),
);

const SIZES = { 'chevron-down': 14, 'chevron-up': 14, 'grip-vertical': 14, 'link-small': 16, 'image-plus': 22 };

export default function Icon({ name, size, className = '', label }) {
  const side = size || SIZES[name] || 18;
  return (
    <span
      className={`icon ${className}`}
      style={{ '--icon': `url("${ICONS[name]}")`, width: side, height: side }}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  );
}
