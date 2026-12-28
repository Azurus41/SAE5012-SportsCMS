// Sélecteur de sport : l'équivalent de la roue au clavier et au lecteur d'écran.
export default function SportDial({ sports, front, onChange }) {
  const turn = (step) => onChange((front + step + sports.length) % sports.length);
  return (
    <nav className="dial" aria-label="Choisir un sport">
      <button type="button" className="dial-arrow" onClick={() => turn(-1)} aria-label="Sport précédent">
        <Arrow direction="left" />
      </button>
      <ul>
        {sports.map((sport, index) => (
          <li key={sport.key}>
            <button type="button" aria-pressed={index === front} onClick={() => onChange(index)}>
              {sport.name}
            </button>
          </li>
        ))}
      </ul>
      <button type="button" className="dial-arrow" onClick={() => turn(1)} aria-label="Sport suivant">
        <Arrow direction="right" />
      </button>
    </nav>
  );
}

function Arrow({ direction }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d={direction === 'left' ? 'M15 18l-6-6 6-6' : 'M9 18l6-6-6-6'} />
    </svg>
  );
}
