import { Navigate, Route, Routes } from 'react-router-dom';
import AccountsPage from './AccountsPage.jsx';
import ArticlesPage from './ArticlesPage.jsx';
import DatasetsPage from './DatasetsPage.jsx';
import MediaPage from './MediaPage.jsx';
import OverviewPage from './OverviewPage.jsx';
import StudioLayout, { StudioSection } from './StudioLayout.jsx';
import ThemePage from './ThemePage.jsx';

// Une page par entrée de sections.js.
const PAGES = {
  articles: <ArticlesPage />,
  medias: <MediaPage />,
  donnees: <DatasetsPage />,
  theme: <ThemePage />,
  comptes: <AccountsPage />,
};

export default function StudioRoutes() {
  return (
    <Routes>
      <Route element={<StudioLayout />}>
        <Route index element={<OverviewPage />} />
        {Object.entries(PAGES).map(([path, page]) => (
          <Route key={path} path={path} element={<StudioSection path={path}>{page}</StudioSection>} />
        ))}
        <Route path="*" element={<Navigate to="/studio" replace />} />
      </Route>
    </Routes>
  );
}
