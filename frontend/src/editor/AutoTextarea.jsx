import { useEffect, useRef } from 'react';

// Zone de texte dont la hauteur suit le contenu.
export default function AutoTextarea({ value, onChange, className = '', registerRef, ...rest }) {
  const ref = useRef(null);
  useEffect(() => {
    const field = ref.current;
    const fit = () => {
      field.style.height = 'auto';
      field.style.height = `${field.scrollHeight}px`;
    };
    fit();
    // La hauteur change aussi avec la largeur (panneau ouvert, fenêtre) et l'arrivée des polices.
    let width = field.clientWidth;
    const observer = new ResizeObserver(() => {
      if (field.clientWidth === width) return;
      width = field.clientWidth;
      fit();
    });
    observer.observe(field);
    document.fonts?.ready.then(() => ref.current && fit());
    return () => observer.disconnect();
  }, [value]);

  return (
    <textarea
      ref={(field) => {
        ref.current = field;
        registerRef?.(field);
      }}
      className={`auto-textarea ${className}`}
      rows={1}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      {...rest}
    />
  );
}
