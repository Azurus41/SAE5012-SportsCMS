export default function Header() {
  return (
    <header className="header">
      <a className="logo" href="#">
        <span className="logo-mark" aria-hidden="true"><i /><i /><i /></span>
        Touchline
      </a>
      <nav aria-label="Navigation principale">
        <a className="wide-only" href="#articles">Articles</a>
        <a className="wide-only" href="#recit">Comment ça marche</a>
        <a className="button" href="#">Connexion</a>
      </nav>
    </header>
  );
}
