import { useState } from 'react';
import { SPORTS } from '../data/sports.js';
import useOnScreen from './useOnScreen.js';

const ROWS = SPORTS[0].story.values;
const MAX = Math.max(...ROWS.map((row) => row.value));

// Appel aux auteurs : un article se compose tout seul dans un aperçu de l'éditeur (animation M09).
export default function AuthorCall() {
  const [ref, seen] = useOnScreen(0.4);
  const [run, setRun] = useState(0);

  return (
    <section className="author-call" id="ecrire">
      <div className="wrap">
        <div>
          <h2>À vous d’entrer en jeu.</h2>
          <p>Un éditeur par blocs, des jeux de données prêts à l’emploi, et votre premier récit en ligne.</p>
          <a className="button is-solid" href="#ecrire">Écrire un article</a>
        </div>
        <div ref={ref}>
          {/* `key` relance toutes les animations CSS de l'aperçu. */}
          <div className={`editor ${seen ? 'is-playing' : ''}`} key={run} aria-hidden="true">
            <div className="editor-bar"><span>Brouillon</span><span className="editor-publish">Publier</span></div>
            <div className="editor-block is-title">Le pressing haut change le jeu</div>
            <div className="editor-block is-text">Les récupérations hautes sont passées de 7,2 à 10,4 par match en six semaines.</div>
            <div className="editor-block is-chart">
              {ROWS.map((row, index) => <i key={row.label} style={{ '--size': row.value / MAX, '--index': index }} />)}
            </div>
          </div>
          <button type="button" className="plain-link" onClick={() => setRun(run + 1)}>Revoir la démonstration</button>
        </div>
      </div>
    </section>
  );
}
