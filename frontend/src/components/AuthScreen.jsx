import { Link } from 'react-router-dom';
import { BrandMark } from './SiteChrome.jsx';
import fieldFootball from '../assets/figma/field-football.svg';

// Mise en page des écrans de compte (connexion, mot de passe oublié) : formulaire à gauche, visuel à droite.
export default function AuthScreen({ children }) {
  return (
    <div className="login-screen">
      <div className="login-panel">
        <Link to="/" className="identity" aria-label="Touchline, accueil">
          <BrandMark rounded />
          <span className="wordmark">touchline</span>
        </Link>
        {children}
        <p className="muted small">© 2026 Touchline. Tous droits réservés.</p>
      </div>
      <div className="login-visual" aria-hidden="true">
        <img src={fieldFootball} width="360" height="172" alt="" />
        <p>LE SPORT RACONTÉ PAR LES DONNÉES</p>
      </div>
    </div>
  );
}
