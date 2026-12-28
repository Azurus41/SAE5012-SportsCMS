import AuthorCall from './components/AuthorCall.jsx';
import DataStory from './components/DataStory.jsx';
import LatestArticles from './components/LatestArticles.jsx';
import SportsHero from './components/SportsHero.jsx';

export default function HomePage() {
  return (
    <>
      <main>
        <SportsHero />
        <DataStory />
        <LatestArticles />
        <AuthorCall />
      </main>
      <footer className="footer wrap">
        <strong>Touchline</strong>
        <span>CMS de data storytelling sportif, SAÉ 501.2</span>
      </footer>
    </>
  );
}
