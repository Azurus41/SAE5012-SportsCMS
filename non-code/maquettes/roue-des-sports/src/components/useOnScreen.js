import { useEffect, useRef, useState } from 'react';

// Vrai dès que l'élément a été vu une fois : sert à déclencher les animations au défilement.
export default function useOnScreen(threshold = 0.3) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setSeen(true);
      observer.disconnect();
    }, { threshold });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [threshold]);
  return [ref, seen];
}
