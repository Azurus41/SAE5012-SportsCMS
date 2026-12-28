import football from '../assets/sports/football.webp';
import basketball from '../assets/sports/basketball.webp';
import tennis from '../assets/sports/tennis.webp';
import athletisme from '../assets/sports/athletisme.webp';
import { surfaceOf } from '../home/sports.js';
import { layoutFor } from './coverLayout.js';

// Les objets arcade de l'accueil, rendus une fois pour toutes en image (aucune 3D à charger ici).
export const SPORT_OBJECTS = { football, basketball, tennis, athletisme };

// Lignes du terrain, dessinées dans un cadre de 400 × 300.
const FIELDS = {
  football: 'M200 0V300M200 150m-56 0a56 56 0 1 0 112 0a56 56 0 1 0 -112 0M0 62H78V238H0M400 62H322V238H400M0 108H30V192H0M400 108H370V192H400',
  basketball: 'M0 102H112V198H0M112 118a32 32 0 0 1 0 64M0 34H52a116 116 0 0 1 0 232H0M400 102H288V198H400M288 118a32 32 0 0 0 0 64M400 34H348a116 116 0 0 0 0 232H400M200 0V300',
  tennis: 'M20 40H380V260H20ZM20 72H380M20 228H380M112 72V228M288 72V228M112 150H288M200 28V272',
  athletisme: 'M-40 40H290a110 110 0 0 1 0 220H-40M-40 66H290a84 84 0 0 1 0 168H-40M-40 92H290a58 58 0 0 1 0 116H-40M-40 118H290a32 32 0 0 1 0 64H-40',
};

// Jaquette d'un article : la photo choisie par l'auteur, sinon une composition aux couleurs du sport.
// `seed` (l'adresse de l'article) fixe la composition.
export default function SportCover({ sport, seed, media, className = '' }) {
  if (media) {
    return (
      <div className={`cover ${className}`}>
        <img className="cover-photo" src={media.url} alt={media.alt || ''} loading="lazy" />
      </div>
    );
  }
  const colors = surfaceOf(sport) ?? { surface: 'var(--ink)', text: 'var(--chalk)' };
  const { x, y, size, turn, fieldTurn } = layoutFor(seed);
  const style = {
    '--sport-surface': colors.surface,
    '--sport-text': colors.text,
    '--x': `${x}%`,
    '--y': `${y}%`,
    '--size': size,
    '--turn': `${turn}deg`,
    '--field-turn': `${fieldTurn}deg`,
  };
  return (
    <div className={`cover ${className}`} style={style} aria-hidden="true">
      <svg className="cover-field" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor" strokeWidth="3">
        <path d={FIELDS[sport] ?? FIELDS.football} />
      </svg>
      {SPORT_OBJECTS[sport] && <img className="cover-object" src={SPORT_OBJECTS[sport]} width="560" height="560" alt="" loading="lazy" />}
    </div>
  );
}
