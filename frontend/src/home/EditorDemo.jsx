import { useState } from 'react';
import useOnScreen from './useOnScreen.js';

// Un article qui se compose tout seul dans un aperçu de l'éditeur (animation M09).
export default function EditorDemo({ values, article }) {
  const [ref, seen] = useOnScreen(0.4);
  const [run, setRun] = useState(0);
  const highest = Math.max(...values.map((row) => row.value));

  return (
    <div ref={ref}>
      {/* `key` relance toutes les animations CSS de l'aperçu. */}
      <div className={`editor-demo ${seen ? 'is-playing' : ''}`} key={run} aria-hidden="true">
        <div className="editor-demo-bar">
          <span>Brouillon</span>
          <span className="editor-demo-publish">Publier</span>
        </div>
        <div className="editor-demo-block is-title">{article.title}</div>
        <div className="editor-demo-block is-text">{article.summary}</div>
        <div className="editor-demo-block is-chart">
          {values.map((row, index) => (
            <i key={row.label} style={{ '--size': row.value / highest, '--index': index }} />
          ))}
        </div>
      </div>
      <button type="button" className="replay" onClick={() => setRun(run + 1)}>
        Revoir la démonstration
      </button>
    </div>
  );
}
