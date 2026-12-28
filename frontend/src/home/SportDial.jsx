// Passe d'un sport à l'autre : l'équivalent du glisser, au clavier et au lecteur d'écran.
export default function SportDial({ position, count, name, onTurn }) {
  const twoDigits = (n) => String(n).padStart(2, '0');
  return (
    <nav className="sport-dial" aria-label="Choisir un sport">
      <button type="button" onClick={() => onTurn(-1)} aria-label="Sport précédent">
        <Arrow path="M19 12H5M11 6l-6 6 6 6" />
      </button>
      <p aria-live="polite">
        <span className="dial-count" aria-hidden="true">
          {twoDigits(position)} / {twoDigits(count)}
        </span>
        {name}
      </p>
      <button type="button" onClick={() => onTurn(1)} aria-label="Sport suivant">
        <Arrow path="M5 12h14M13 6l6 6-6 6" />
      </button>
    </nav>
  );
}

function Arrow({ path }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
