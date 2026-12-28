// Chiffre clé qui défile comme sur un tableau de score d'arcade (animation M03).
// Chaque chiffre est une colonne de 0 à 9 qui s'arrête sur la bonne valeur ; le reste du texte est fixe.
export default function ScoreFigure({ children: value }) {
  return (
    <strong className="score-figure">
      <span className="sr-only">{value}</span>
      <span aria-hidden="true">
        {[...value].map((character, index) =>
          /\d/.test(character) ? (
            <span className="score-digit" key={index} style={{ '--digit': character, '--index': index }}>
              <span>0 1 2 3 4 5 6 7 8 9</span>
            </span>
          ) : (
            <span key={index}>{character === ' ' ? '\u00a0' : character}</span>
          ),
        )}
      </span>
    </strong>
  );
}
