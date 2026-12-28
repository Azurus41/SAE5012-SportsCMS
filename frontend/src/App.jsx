import { Suspense, lazy, useEffect } from 'react';
import { Link, Navigate, Outlet, Route, Routes, useLocation, useParams } from 'react-router-dom';
import api, { useApi } from './api/index.js';
import { SiteFooter, SiteHeader } from './components/SiteChrome.jsx';
import { pageKeyFromPath, themeStyle } from './theme/themeFields.js';
import HomePage from './pages/HomePage.jsx';
import ExplorePage from './pages/ExplorePage.jsx';
import ArticlePage from './pages/ArticlePage.jsx';
import AuthorsPage from './pages/AuthorsPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import ResetPasswordPage from './pages/ResetPasswordPage.jsx';

// L'éditeur et le studio ne servent qu'à l'équipe : chargés à la demande (le lecteur ne les télécharge pas).
const EditorPage = lazy(() => import('./editor/EditorPage.jsx'));
const StudioRoutes = lazy(() => import('./studio/StudioRoutes.jsx'));

// Thème du site + thème de la page courante (surcouche de variables CSS définies par les designers).
function useThemeStyle() {
  const { pathname } = useLocation();
  const { data: themes = [] } = useApi(() => api.themes.list(), []);
  const page = pageKeyFromPath(pathname);
  const site = themes.find((t) => t.id === 'site');
  const pageTheme = page && themes.find((t) => t.id === `page:${page}`);
  return { ...themeStyle(site?.values), ...themeStyle(pageTheme?.values) };
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function SiteLayout() {
  const style = useThemeStyle();
  return (
    <div className="app" style={style}>
      <a href="#contenu" className="skip-link">
        Aller au contenu
      </a>
      <SiteHeader />
      <main id="contenu">
        <Suspense fallback={<p className="container page-pad muted">Chargement…</p>}>
          <Outlet />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}

function EditorLayout() {
  const style = useThemeStyle();
  return (
    <div className="app is-editor" style={style}>
      <Suspense fallback={<p className="container page-pad muted">Chargement de l’éditeur…</p>}>
        <Outlet />
      </Suspense>
    </div>
  );
}

// Les paramètres ont rejoint le studio : les anciens liens (/parametres/donnees…) restent valables.
function OldSettings() {
  const { section } = useParams();
  return <Navigate to={`/studio/${section}`} replace />;
}

function NotFound() {
  return (
    <section className="container page-pad">
      <h1 className="page-title">Hors du terrain</h1>
      <p className="lead-sm">Cette page n’existe pas ou plus.</p>
      <Link to="/" className="btn btn-primary">
        Retour à l’accueil
      </Link>
    </section>
  );
}

export default function App() {
  return (
    <Suspense fallback={null}>
      <ScrollToTop />
      <Routes>
        <Route element={<SiteLayout />}>
          <Route index element={<HomePage />} />
          <Route path="articles" element={<ExplorePage />} />
          <Route path="articles/:slug" element={<ArticlePage />} />
          <Route path="auteurs" element={<AuthorsPage />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path="studio/*" element={<StudioRoutes />} />
        <Route path="parametres" element={<Navigate to="/studio" replace />} />
        <Route path="parametres/:section" element={<OldSettings />} />
        <Route path="connexion" element={<LoginPage />} />
        <Route path="reinitialiser-mot-de-passe" element={<ResetPasswordPage />} />
        <Route element={<EditorLayout />}>
          <Route path="editeur/nouveau" element={<EditorPage />} />
          <Route path="editeur/:id" element={<EditorPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
