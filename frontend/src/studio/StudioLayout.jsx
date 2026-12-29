import { Suspense } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ROLES } from '../api/seed.js';
import { useSession } from '../auth/SessionContext.jsx';
import can from '../auth/permissions.js';
import Icon from '../components/Icon.jsx';
import { BrandMark } from '../components/SiteChrome.jsx';
import { canOpenStudio, studioSections } from './sections.js';
import '../styles/studio.css';

// Cadre du studio : menu à gauche (selon le rôle), page à droite.
// Le thème du site ne s'applique pas ici : l'outil reste lisible quoi que fassent les designers.
export default function StudioLayout() {
  const { user, ready, logout } = useSession();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  if (!ready) return null;
  if (!user) return <Navigate to={`/connexion?next=${encodeURIComponent(pathname)}`} replace />;
  if (!canOpenStudio(user)) return <StudioClosed />;

  const signOut = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="app studio">
      <a href="#contenu" className="skip-link">
        Aller au contenu
      </a>
      <aside className="studio-side on-dark">
        <Link to="/" className="identity" aria-label="Touchline, retour au site">
          <BrandMark />
          <span className="wordmark">Touchline</span>
        </Link>
        {can.createArticle(user) && (
          <Link to="/editeur/nouveau" className="btn btn-signal studio-write">
            Écrire un article
          </Link>
        )}
        <nav aria-label="Studio">
          <NavLink to="/studio" end>
            <Icon name="home" /> Vue d’ensemble
          </NavLink>
          {studioSections(user).map(({ path, label, icon }) => (
            <NavLink key={path} to={`/studio/${path}`}>
              <Icon name={icon} /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="studio-account">
          <p>
            <strong>{user.name}</strong>
            <span>{ROLES[user.role]}</span>
          </p>
          <Link to="/">
            <Icon name="external" /> <span className="label">Voir le site</span>
          </Link>
          <button type="button" onClick={signOut}>
            <Icon name="log-out" /> <span className="label">Se déconnecter</span>
          </button>
        </div>
      </aside>
      <main id="contenu" className="studio-main">
        <Suspense fallback={<p className="muted">Chargement…</p>}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  );
}

// Protège une page du studio : sans le droit correspondant, retour à la vue d'ensemble.
export function StudioSection({ path, children }) {
  const { user } = useSession();
  return studioSections(user).some((section) => section.path === path) ? children : <Navigate to="/studio" replace />;
}

function StudioClosed() {
  return (
    <main className="container page-pad" id="contenu">
      <h1 className="page-title">Le studio est réservé à l’équipe</h1>
      <p className="lead-sm">
        Votre compte abonné permet de noter, commenter et signaler. Pour écrire, demandez un rôle d’auteur à l’administrateur du site.
      </p>
      <Link to="/articles" className="btn btn-primary">
        Lire les articles
      </Link>
    </main>
  );
}
