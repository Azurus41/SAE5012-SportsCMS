import { Link } from 'react-router-dom';
import EditorDemo from './EditorDemo.jsx';

// Appel aux auteurs, en bas de l'accueil.
// `canWrite` est faux pour un compte sans droit d'écriture : on l'invite alors à lire.
export default function AuthorCall({ story, article, canWrite }) {
  return (
    <section className="author-call">
      <div className="container">
        <div>
          <h2 className="home-title">À vous d’entrer en jeu.</h2>
          <p>Un éditeur par blocs, des jeux de données prêts à l’emploi, et votre prochain récit en ligne.</p>
          <Link className="arcade-button is-solid" to={canWrite ? '/editeur/nouveau' : '/articles'}>
            {canWrite ? 'Écrire un article' : 'Explorer les articles'}
          </Link>
        </div>
        {story && article && <EditorDemo values={story.values} article={article} />}
      </div>
    </section>
  );
}
