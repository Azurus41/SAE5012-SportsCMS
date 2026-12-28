import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

// Les filtres vivent dans l'adresse (/articles?sport=tennis&q=…) : on peut les partager et revenir en arrière.
export default function useFilterParams() {
  const [params, setParams] = useSearchParams();

  const filters = useMemo(() => {
    const list = (key) => params.get(key)?.split(',') ?? [];
    return {
      q: params.get('q') ?? '',
      sports: list('sport'),
      topics: list('topic'),
      times: list('time'),
      date: params.get('date') ?? 'all',
      favorites: params.get('favoris') === '1',
      sort: params.get('sort') ?? 'recent',
      page: Number(params.get('page')) || 1,
    };
  }, [params]);

  // Change un ou plusieurs paramètres ; une valeur vide retire le paramètre. Tout changement ramène à la page 1.
  const update = (changes) => {
    const next = new URLSearchParams(params);
    if (!('page' in changes)) next.delete('page');
    for (const [key, value] of Object.entries(changes)) {
      const text = Array.isArray(value) ? value.join(',') : value;
      if (text) next.set(key, text);
      else next.delete(key);
    }
    setParams(next, { replace: !('page' in changes) });
  };
  const toggle = (key, list, value) => update({ [key]: list.includes(value) ? list.filter((v) => v !== value) : [...list, value] });
  const reset = () => setParams(new URLSearchParams(), { replace: true });

  return { filters, update, toggle, reset };
}
