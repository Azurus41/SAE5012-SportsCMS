import { useState } from 'react';
import { ROLES } from '../api/seed.js';
import ball from '../assets/sports/football.webp';
import useOnScreen from './useOnScreen.js';

// Un poste par rôle du CMS, dans l'ordre où un récit se construit. `x` et `y` : place sur le terrain, en %.
// Les textes suivent les droits de auth/permissions.js.
const POSTS = [
  { role: 'provider', x: 11, y: 41, text: 'Dépose les jeux de données et vérifie que chaque variable a le bon type.', then: 'Les auteurs peuvent s’en servir aussitôt.' },
  { role: 'author', x: 34, y: 17, text: 'Écrit ses articles et transforme les données en graphiques.', then: 'Il ne modifie que ses propres articles.' },
  { role: 'editor', x: 34, y: 65, text: 'Écrit aussi, et relit les articles de toute la rédaction.', then: 'Il peut corriger et publier ceux des autres.' },
  { role: 'designer', x: 59, y: 17, text: 'Règle les couleurs, les polices et les tailles du site.', then: 'Son thème vaut pour tout le site, une page ou un article.' },
  { role: 'admin', x: 59, y: 65, text: 'Attribue les rôles, traite les signalements et garde la main sur tout.', then: 'Il a tous les droits des autres postes.' },
  { role: 'subscriber', x: 88, y: 41, text: 'Note chaque bloc de 0 à 5 étoiles, commente et signale.', then: 'Ses notes disent à l’auteur ce qui fonctionne.' },
  { role: 'visitor', x: 50, y: 92, text: 'Lit tous les articles et manipule les graphiques, sans compte.', then: 'Il est derrière la ligne de touche, pour l’instant.' },
];

// Présentation des rôles : on choisit un poste sur le terrain, le ballon le rejoint.
export default function TeamSheet() {
  const [current, setCurrent] = useState(1);
  const [ref, seen] = useOnScreen(0.25);
  const post = POSTS[current];

  return (
    <section className="team" aria-labelledby="team-title">
      <div className="container">
        <div>
          <h2 className="home-title" id="team-title">
            Chacun à son poste
          </h2>
          <div className="team-role" aria-live="polite">
            <h3>{ROLES[post.role]}</h3>
            <p>{post.text}</p>
            <small>{post.then}</small>
          </div>
        </div>
        <div className={`pitch ${seen ? 'is-seen' : ''}`} ref={ref}>
          <Lines />
          {POSTS.map(({ role, x, y }, index) => (
            <button key={role} type="button" className="pitch-post" style={place(x, y)} aria-pressed={index === current} onClick={() => setCurrent(index)}>
              <i aria-hidden="true" />
              {ROLES[role].split(' ')[0]}
            </button>
          ))}
          <img className="pitch-ball" src={ball} width="560" height="560" alt="" style={{ ...place(post.x, post.y), '--spin': `${current * 200}deg` }} />
        </div>
      </div>
    </section>
  );
}

// Sur téléphone le terrain est debout : la profondeur devient la hauteur (le visiteur reste sous la ligne).
function place(x, y) {
  const isOutside = y > 85;
  return {
    '--x': `${x}%`,
    '--y': `${y}%`,
    '--x-narrow': `${isOutside ? 93 : 6 + x * 0.8}%`,
    '--y-narrow': `${isOutside ? 50 : 4 + y * 1.13}%`,
  };
}

function Lines() {
  return (
    <svg className="pitch-lines-svg" viewBox="0 0 640 365" preserveAspectRatio="none" aria-hidden="true">
      <path vectorEffect="non-scaling-stroke" d="M1 1H639V364H1Z" />
      <path vectorEffect="non-scaling-stroke" d="M320 1V364" />
      <path vectorEffect="non-scaling-stroke" d="M320 120a62 62 0 1 1-.1 0Z" />
      <path vectorEffect="non-scaling-stroke" d="M1 80H100V285H1M639 80H540V285H639" />
    </svg>
  );
}
