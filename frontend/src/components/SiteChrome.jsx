import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useSession } from '../auth/SessionContext.jsx';
import can from '../auth/permissions.js';
import { ROLES } from '../api/seed.js';
import { initials } from '../constants.js';
import { canOpenStudio } from '../studio/sections.js';
import Icon from './Icon.jsx';

export function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
  );
}

// Ferme un menu ouvert par un appui en dehors ou par la touche Échap.
function useCloseOnLeave(ref, open, setOpen) {
  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => {
      if (!ref.current?.contains(e.target)) setOpen(false);
    };
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', esc);
    };
  }, [ref, open, setOpen]);
}

export function SiteHeader() {
  const { user } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const headerRef = useRef(null);
  useEffect(() => setMenuOpen(false), [pathname]);
  useCloseOnLeave(headerRef, menuOpen, setMenuOpen);

  return (
    <header className="site-header" ref={headerRef}>
      <div className="container site-header-inner">
        <Link to="/" className="identity" aria-label="Touchline, accueil">
          <BrandMark />
          <span className="wordmark">Touchline</span>
        </Link>
        <button type="button" className="menu-toggle" aria-expanded={menuOpen} aria-controls="site-menu" onClick={() => setMenuOpen((open) => !open)}>
          <Icon name={menuOpen ? 'x' : 'menu'} size={24} label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'} />
        </button>
        <div id="site-menu" className={`header-menu ${menuOpen ? 'is-open' : ''}`}>
          <nav aria-label="Navigation principale" className="menu">
            <NavLink to="/" end>
              Accueil
            </NavLink>
            <NavLink to="/articles">Articles</NavLink>
            <NavLink to="/auteurs">Auteurs</NavLink>
            {canOpenStudio(user) && <NavLink to="/studio">Studio</NavLink>}
          </nav>
          <div className="account-actions">
            <AccountMenu />
            {can.createArticle(user) && (
              <Link to="/editeur/nouveau" className="btn btn-signal">
                Écrire un article
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

// Non connecté : lien « Connexion ». Connecté : nom, rôle et menu du compte.
export function AccountMenu() {
  const { user, logout } = useSession();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  useCloseOnLeave(ref, open, setOpen);

  if (!user) {
    const next = encodeURIComponent(location.pathname + location.search);
    return (
      <Link to={`/connexion?next=${next}`} className="btn header-login">
        Connexion
      </Link>
    );
  }

  const signOut = async () => {
    setOpen(false);
    await logout();
    navigate('/');
  };

  return (
    <div className="account" ref={ref}>
      <button type="button" className="account-button" aria-expanded={open} aria-controls="account-menu" onClick={() => setOpen((o) => !o)}>
        <span className="avatar small" aria-hidden="true">
          {initials(user.name)}
        </span>
        {ROLES[user.role]}
        <Icon name="chevron-down" />
      </button>
      {open && (
        <div className="account-menu" id="account-menu">
          <p className="account-who">
            <strong>{user.name}</strong>
            <small>{user.email}</small>
          </p>
          {canOpenStudio(user) && (
            <Link to="/studio" onClick={() => setOpen(false)}>
              <Icon name="home" /> Studio
            </Link>
          )}
          <Link to="/articles?favoris=1" onClick={() => setOpen(false)}>
            <Icon name="bookmark" /> Mes favoris
          </Link>
          <button type="button" onClick={signOut}>
            <Icon name="log-out" /> Se déconnecter
          </button>
        </div>
      )}
    </div>
  );
}

export function SiteFooter() {
  const { user } = useSession();
  return (
    <footer className="site-footer on-dark">
      <div className="container">
        <div className="footer-top">
          <p>Voix indépendantes. Une meilleure vue du sport.</p>
          <nav className="footer-links" aria-label="Pied de page">
            <Link to="/">Accueil</Link>
            <Link to="/articles">Articles</Link>
            <Link to="/auteurs">Auteurs</Link>
            {canOpenStudio(user) ? <Link to="/studio">Studio</Link> : !user && <Link to="/connexion">Connexion</Link>}
          </nav>
        </div>
        <div className="legal">
          <p>© 2026 Touchline</p>
          <p>
            <Link to="/confidentialite">Politique de confidentialité</Link>
            <Link to="/conditions">Conditions d’utilisation</Link>
          </p>
        </div>
      </div>
      <p className="footer-name" aria-hidden="true">
        touchline
      </p>
    </footer>
  );
}
