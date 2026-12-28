import { useEffect, useRef } from 'react';
import { SportsStageScene } from './three/SportsStageScene.js';

// Seul lien entre React et Three.js : crée la scène, lui transmet l'état, remonte ses événements.
export default function SportsStage({ sports, stories, front, isOpen, onFront, onOpen, onFail }) {
  const container = useRef(null);
  const labels = useRef(null);
  const scene = useRef(null);
  // Dernières valeurs connues, pour ne pas recréer la scène à chaque rendu.
  const latest = useRef({});
  latest.current = { stories, onFront, onOpen };

  useEffect(() => {
    try {
      scene.current = new SportsStageScene({
        container: container.current,
        labelsRoot: labels.current,
        sports,
        stories: latest.current.stories,
        reduceMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        onFront: (index) => latest.current.onFront(index),
        onOpen: () => latest.current.onOpen(),
      });
    } catch {
      onFail(); // WebGL indisponible : la page garde ses textes et ses boutons
      return undefined;
    }
    return () => {
      scene.current.destroy();
      scene.current = null;
    };
  }, [sports, onFail]);

  useEffect(() => scene.current?.setStories(stories), [stories]);
  useEffect(() => scene.current?.setFront(front), [front]);
  useEffect(() => scene.current?.setOpen(isOpen), [isOpen]);

  return (
    <>
      <div className="stage-canvas" ref={container} />
      <div className="stage-labels" ref={labels} aria-hidden="true" />
    </>
  );
}
