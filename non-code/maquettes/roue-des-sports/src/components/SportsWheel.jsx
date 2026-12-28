import { useEffect, useRef } from 'react';
import { SportsWheelScene } from '../three/SportsWheelScene.js';

// Pont entre React et Three.js : crée la scène, lui transmet l'état, remonte ses événements.
export default function SportsWheel({ sports, front, isOpen, onFront, onOpen, onFail }) {
  const container = useRef(null);
  const labels = useRef(null);
  const scene = useRef(null);
  // Toujours les dernières fonctions, sans recréer la scène à chaque rendu.
  const handlers = useRef({});
  handlers.current = { onFront, onOpen };

  useEffect(() => {
    try {
      scene.current = new SportsWheelScene({
        container: container.current,
        labelsRoot: labels.current,
        sports,
        reduceMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        onFront: (index) => handlers.current.onFront(index),
        onOpen: () => handlers.current.onOpen(),
      });
    } catch {
      onFail(); // WebGL indisponible : la page garde ses textes et ses boutons
      return undefined;
    }
    return () => scene.current.destroy();
  }, [sports, onFail]);

  useEffect(() => scene.current?.setFront(front), [front]);
  useEffect(() => scene.current?.setOpen(isOpen), [isOpen]);

  return (
    <>
      <div className="wheel-canvas" ref={container} />
      <div className="wheel-labels" ref={labels} aria-hidden="true" />
    </>
  );
}
