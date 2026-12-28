import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom';
import api, { useApi } from '../api/index.js';
import { useSession } from '../auth/SessionContext.jsx';
import can from '../auth/permissions.js';
import { SPORTS } from '../constants.js';
import { createBlock } from './blocks.js';
import Editor from './Editor.jsx';
import '../styles/editor.css';

// Page de l'éditeur : charge l'article (ou en prépare un vide) et vérifie le droit de le modifier.
export default function EditorPage() {
  const { id } = useParams();
  const { user, ready } = useSession();
  const [params] = useSearchParams(); // ?sport=tennis : sport choisi sur l'accueil
  const isNew = !id || id === 'nouveau';
  const { data: loaded, error } = useApi(() => (isNew ? Promise.resolve(null) : api.articles.get(id)), [id]);

  if (!ready) return null;
  if (isNew && !can.createArticle(user)) {
    return <Denied message="Écrire un article demande un compte d’auteur, d’éditeur ou d’administrateur." login={!user} />;
  }
  if (!isNew && error) return <Denied message="Cet article n’existe pas ou plus." />;
  if (!isNew && !loaded) return <p className="container page-pad muted">Chargement…</p>;
  if (!isNew && !can.editArticle(user, loaded)) return <Denied message="Vous ne pouvez modifier que vos propres articles." login={!user} />;
  return <Editor key={loaded?.id || 'new'} initial={loaded || emptyArticle(user, params.get('sport'))} user={user} />;
}

function emptyArticle(user, sport) {
  return {
    title: '',
    summary: '',
    slug: '',
    sport: SPORTS[sport] ? sport : 'football',
    topic: 'tactique',
    type: 'dashboard',
    status: 'draft',
    authorId: user?.id,
    bannerMediaId: null,
    blocks: [createBlock('heading'), createBlock('text')],
  };
}

function Denied({ message, login = false }) {
  const { pathname, search } = useLocation();
  return (
    <main className="container page-pad" id="contenu">
      <h1 className="page-title">{login ? 'Connectez-vous pour écrire' : 'Accès refusé'}</h1>
      <p className="lead-sm">{message}</p>
      <div className="form-actions">
        {login && (
          <Link to={`/connexion?next=${encodeURIComponent(pathname + search)}`} className="btn btn-primary">
            Se connecter
          </Link>
        )}
        <Link to="/articles" className={`btn ${login ? 'btn-secondary' : 'btn-primary'}`}>
          Retour aux articles
        </Link>
      </div>
    </main>
  );
}
