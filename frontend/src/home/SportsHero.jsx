import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { SPORTS } from '../constants.js';
import SportDetails from './SportDetails.jsx';
import SportDial from './SportDial.jsx';
import { HOME_SPORTS } from './sports.js';

// Three.js est lourd : il n'est téléchargé que pour l'accueil, après l'affichage du texte.
const SportsStage = lazy(() => import('./SportsStage.jsx'));

// Haut de l'accueil : on choisit un sport, puis on l'ouvre pour voir ses données et ses articles.
// `title` et `lead` changent pour l'administrateur ; `articlesOf(sport)` renvoie ses articles publiés.
export default function SportsHero({ title, lead, stories, articlesOf, canWrite }) {
  const [front, setFront] = useState(0);
  const [direction, setDirection] = useState(1); // sens de la dernière passe, pour animer le nom
  const [isOpen, setIsOpen] = useState(false);
  const [hasWebgl, setHasWebgl] = useState(true);
  const openButton = useRef(null);
  const wasOpen = useRef(false);
  const sport = HOME_SPORTS[front];
  const count = HOME_SPORTS.length;

  const goTo = useCallback(
    (index) => {
      const steps = (index - front + count) % count;
      if (steps) setDirection(steps <= count / 2 ? 1 : -1);
      setFront(index);
    },
    [front, count],
  );
  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);
  const onFail = useCallback(() => setHasWebgl(false), []);

  // Au clavier, fermer un sport ramène sur le bouton qui l'a ouvert.
  useEffect(() => {
    if (wasOpen.current && !isOpen) openButton.current?.focus({ preventScroll: true });
    wasOpen.current = isOpen;
  }, [isOpen]);

  const onKeyDown = (event) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (step) goTo((front + step + count) % count);
    if (event.key === 'Escape') close();
  };

  const variables = {
    '--sport-surface': sport.colors.surface,
    '--sport-text': sport.colors.text,
    '--letters': SPORTS[sport.key].length,
    '--direction': direction,
  };

  return (
    <section className={`sports-hero ${isOpen ? 'is-open' : ''}`} style={variables} onKeyDown={onKeyDown} aria-label="Les sports">
      <div className="hero-floodlight" aria-hidden="true" />
      <p className="hero-name" key={sport.key} aria-hidden="true">
        {SPORTS[sport.key]}
      </p>
      {hasWebgl && (
        <Suspense fallback={null}>
          <SportsStage
            sports={HOME_SPORTS}
            stories={stories}
            front={front}
            isOpen={isOpen}
            onFront={goTo}
            onOpen={open}
            onFail={onFail}
          />
        </Suspense>
      )}

      {isOpen ? (
        <SportDetails sport={sport} story={stories[sport.key]} articles={articlesOf(sport.key)} canWrite={canWrite} onClose={close} />
      ) : (
        <div className="hero-intro">
          <div className="hero-pitch">
            <h1>{title}</h1>
            <p>{lead}</p>
          </div>
          <button type="button" className="arcade-button is-signal" ref={openButton} onClick={open}>
            Ouvrir {sport.article}
          </button>
        </div>
      )}

      <SportDial position={front + 1} count={count} name={SPORTS[sport.key]} onTurn={(step) => goTo((front + step + count) % count)} />
    </section>
  );
}
