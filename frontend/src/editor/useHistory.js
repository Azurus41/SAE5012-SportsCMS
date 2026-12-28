import { useCallback, useRef, useState } from 'react';

const LIMIT = 80;

// État avec annuler / rétablir. `set(valeur ou fonction, key)` : les changements de même `key`
// à moins d'une seconde d'écart (une phrase tapée dans un champ) ne font qu'une étape.
export default function useHistory(initial) {
  const [state, setState] = useState({ past: [], present: initial, future: [] });
  const last = useRef({ key: null, at: 0 });

  const set = useCallback((updater, key) => {
    const now = Date.now();
    const isSameEdit = key && last.current.key === key && now - last.current.at < 1000;
    last.current = { key, at: now };
    setState(({ past, present }) => ({
      past: isSameEdit ? past : [...past.slice(-LIMIT), present],
      present: typeof updater === 'function' ? updater(present) : updater,
      future: [],
    }));
  }, []);

  const undo = useCallback(
    () => setState((s) => (s.past.length ? { past: s.past.slice(0, -1), present: s.past.at(-1), future: [s.present, ...s.future] } : s)),
    [],
  );
  const redo = useCallback(
    () => setState((s) => (s.future.length ? { past: [...s.past, s.present], present: s.future[0], future: s.future.slice(1) } : s)),
    [],
  );
  return { draft: state.present, set, undo, redo, canUndo: state.past.length > 0, canRedo: state.future.length > 0 };
}
