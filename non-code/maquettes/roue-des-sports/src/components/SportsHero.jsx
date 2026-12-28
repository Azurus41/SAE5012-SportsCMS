import { useCallback, useEffect, useRef, useState } from 'react';
import { SPORTS } from '../data/sports.js';
import Header from './Header.jsx';
import SportDetails from './SportDetails.jsx';
import SportDial from './SportDial.jsx';
import SportsWheel from './SportsWheel.jsx';

// Haut de l'accueil : la roue des sports, puis le sport ouvert.
export default function SportsHero() {
  const [front, setFront] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [hasWebgl, setHasWebgl] = useState(true);
  const openButton = useRef(null);
  const wasOpen = useRef(false);
  const sport = SPORTS[front];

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
    if (step) setFront((front + step + SPORTS.length) % SPORTS.length);
    if (event.key === 'Escape') close();
  };

  const variables = {
    '--sport-surface': sport.colors.surface,
    '--sport-text': sport.colors.text,
    '--letters': sport.name.length,
  };

  return (
    <section className={`hero ${isOpen ? 'is-open' : ''}`} style={variables} onKeyDown={onKeyDown} aria-label="Les sports">
      <div className="hero-floodlight" aria-hidden="true" />
      <p className="hero-name" key={sport.key} aria-hidden="true">{sport.name}</p>
      {hasWebgl && (
        <SportsWheel sports={SPORTS} front={front} isOpen={isOpen} onFront={setFront} onOpen={open} onFail={onFail} />
      )}
      <Header />

      {isOpen ? (
        <SportDetails sport={sport} onClose={close} />
      ) : (
        <div className="hero-intro">
          <div>
            <h1>Le sport raconté par les données.</h1>
            <p>Touchline transforme des jeux de données sportifs en récits, avec des graphiques que le lecteur manipule.</p>
          </div>
          <div className="hero-action">
            <button type="button" className="button is-signal" ref={openButton} onClick={open}>
              Ouvrir {sport.article}
            </button>
            {hasWebgl && <p>Glissez pour tourner la roue, cliquez sur l’objet pour l’ouvrir.</p>}
          </div>
        </div>
      )}

      <SportDial sports={SPORTS} front={front} onChange={setFront} />
    </section>
  );
}
