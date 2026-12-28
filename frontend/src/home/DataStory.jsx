import { useEffect, useRef, useState } from 'react';

const STEPS = [
  { title: 'Le fournisseur dépose', text: 'Un CSV, un JSON ou une API. Touchline repère les variables et le fournisseur valide leur type.' },
  { title: 'L’auteur met en scène', text: 'Il choisit les données, le graphique et les couleurs. Les graphiques incompatibles sont désactivés.' },
  { title: 'L’abonné note', text: 'Chaque bloc reçoit de 0 à 5 étoiles : l’auteur sait ce qui fonctionne.' },
];

// Section fixe pendant le défilement : le même écran passe du tableau au graphique, puis à l'article.
// `story` : récit en barres de stories.js, `article` : l'article qui l'utilise.
export default function DataStory({ story, article }) {
  const section = useRef(null);
  const steps = useRef(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const { top, height } = section.current.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, -top / (height - window.innerHeight)));
      steps.current.style.setProperty('--progress', progress);
      setStep(Math.min(STEPS.length - 1, Math.floor(progress * STEPS.length)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <section className="data-story" ref={section}>
      <div className="data-story-sticky container">
        <div>
          <h2 className="home-title">Du tableau au récit</h2>
          <ol className="data-story-steps" ref={steps}>
            {STEPS.map(({ title: stepTitle, text }, index) => (
              <li key={stepTitle} className={index === step ? 'is-current' : ''}>
                <h3>{stepTitle}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </div>
        <Screen step={step} story={story} article={article} />
      </div>
    </section>
  );
}

// Les colonnes du tableau deviennent les étiquettes et les hauteurs des barres (voir home/styles/story.css).
function Screen({ step, story, article }) {
  const highest = Math.max(...story.values.map((row) => row.value));
  return (
    <div
      className={`screen step-${step}`}
      style={{ '--count': story.values.length }}
      role="img"
      aria-label="Un tableau de données devient un graphique, puis un bloc d’article noté 4 étoiles sur 5."
    >
      <p className="screen-title">{article?.title}</p>
      <p className="screen-text">{article?.summary}</p>
      <div className="screen-head">
        <span>{story.labelName}</span>
        <span>{story.valueName}</span>
      </div>
      <div className="screen-rows">
        {story.values.map((row, index) => (
          <div key={row.label} style={{ '--index': index, '--size': row.value / highest }}>
            <span className="cell-label">{row.label}</span>
            <span className="cell-bar" />
            <span className="cell-value">{row.display}</span>
          </div>
        ))}
      </div>
      <div className="screen-stars">
        {[1, 2, 3, 4, 5].map((n) => (
          <svg key={n} viewBox="0 0 24 24" className={n <= 4 ? 'is-filled' : ''} style={{ transitionDelay: `${n * 70}ms` }}>
            <path d="M12 2l3 7 7 .6-5.3 4.7 1.6 7.2L12 17.8 5.7 21.5l1.6-7.2L2 9.6 9 9z" />
          </svg>
        ))}
      </div>
    </div>
  );
}
