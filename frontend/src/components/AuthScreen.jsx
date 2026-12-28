import { Link } from 'react-router-dom';
import { BrandMark } from './SiteChrome.jsx';
import { SPORT_OBJECTS } from './SportCover.jsx';

// Mise en page des écrans de compte (connexion, mot de passe oublié) : formulaire à gauche, vestiaire des objets à droite.
export default function AuthScreen({ children }) {
  return (
    <div className="login-screen">
      <main className="login-panel">
        <Link to="/" className="identity" aria-label="Touchline, accueil">
          <BrandMark />
          <span className="wordmark">touchline</span>
        </Link>
        {children}
        <Link to="/articles" className="login-back">
          Lire les articles sans compte
        </Link>
      </main>
      <div className="login-visual on-dark" aria-hidden="true">
        <p>Entrez en jeu</p>
        {Object.entries(SPORT_OBJECTS).map(([sport, src]) => (
          <img key={sport} className={`is-${sport}`} src={src} width="560" height="560" alt="" />
        ))}
      </div>
    </div>
  );
}
