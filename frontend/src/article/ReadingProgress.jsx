import { useEffect, useRef } from 'react';

// Fine ligne en haut de l'écran : avancement dans le texte (`target` : référence vers le corps de l'article).
export default function ReadingProgress({ target }) {
  const bar = useRef(null);
  useEffect(() => {
    const onScroll = () => {
      const { top, height } = target.current.getBoundingClientRect();
      const progress = (window.innerHeight * 0.6 - top) / height;
      bar.current.style.scale = `${Math.min(1, Math.max(0, progress))} 1`;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [target]);
  return <div className="reading-progress" ref={bar} aria-hidden="true" />;
}
