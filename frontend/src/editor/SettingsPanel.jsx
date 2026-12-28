import ArticleSettings from './ArticleSettings.jsx';
import BlockSettings from './BlockSettings.jsx';

// Panneau de droite : réglages de l'article ou du bloc sélectionné.
export default function SettingsPanel({ tab, onTab, isOpen, draft, checks, block, datasets, media, onUpdate, onReplaceBlock, onOpenMedia }) {
  return (
    <aside className={`editor-panel is-settings ${isOpen ? 'is-open' : ''}`} aria-label="Réglages">
      <div className="panel-tabs" role="group" aria-label="Réglages affichés">
        <button type="button" aria-pressed={tab === 'article'} onClick={() => onTab('article')}>
          Article
        </button>
        <button type="button" aria-pressed={tab === 'block'} onClick={() => onTab('block')}>
          Bloc
        </button>
      </div>
      {tab === 'article' ? (
        <ArticleSettings draft={draft} checks={checks} onUpdate={onUpdate} />
      ) : (
        <BlockSettings block={block} datasets={datasets} media={media} onChange={onReplaceBlock} onOpenMedia={onOpenMedia} />
      )}
    </aside>
  );
}
