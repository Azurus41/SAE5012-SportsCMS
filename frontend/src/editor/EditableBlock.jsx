import BlockView from '../blocks/BlockView.jsx';
import ChartBlock from '../charts/ChartBlock.jsx';
import Icon from '../components/Icon.jsx';
import { BLOCK_LABELS } from '../constants.js';
import AutoTextarea from './AutoTextarea.jsx';

// Un bloc de la feuille : son contenu modifiable et, quand il est sélectionné, sa barre d'outils.
// La poignée se glisse à la souris ; les flèches font la même chose au clavier et au doigt.
export default function EditableBlock({ block, index, total, isSelected, isDragged, onSelect, onMove, onDuplicate, onRemove, onOpenSettings, onDragStart, onDragEnd, onDragOver, ...content }) {
  const dragOver = (e) => {
    const { top, height } = e.currentTarget.getBoundingClientRect();
    onDragOver(e.clientY > top + height / 2);
  };
  const startDrag = (e) => {
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', BLOCK_LABELS[block.type]);
    e.dataTransfer.setDragImage(e.currentTarget.closest('.editable-block'), 20, 20);
    onDragStart();
  };

  return (
    <div
      id={`block-${block.id}`}
      className={`editable-block type-${block.type} ${isSelected ? 'is-selected' : ''} ${isDragged ? 'is-dragged' : ''}`}
      onFocusCapture={onSelect}
      onMouseDown={onSelect}
      onDragOver={dragOver}
    >
      <span className="block-handle" draggable onDragStart={startDrag} onDragEnd={onDragEnd} title="Glisser pour déplacer" aria-hidden="true">
        <Icon name="grip-vertical" />
      </span>
      {isSelected && (
        <div className="block-toolbar" role="toolbar" aria-label={`Bloc ${BLOCK_LABELS[block.type]}`}>
          <span>{BLOCK_LABELS[block.type]}</span>
          <button type="button" className="icon-button" onClick={() => onMove(index - 1)} disabled={index === 0} title="Monter">
            <Icon name="arrow-up" size={16} label="Monter le bloc" />
          </button>
          <button type="button" className="icon-button" onClick={() => onMove(index + 2)} disabled={index === total - 1} title="Descendre">
            <Icon name="arrow-down" size={16} label="Descendre le bloc" />
          </button>
          <button type="button" className="icon-button" onClick={onDuplicate} title="Dupliquer">
            <Icon name="copy" size={16} label="Dupliquer le bloc" />
          </button>
          {['chart', 'image'].includes(block.type) && (
            <button type="button" className="icon-button for-settings" onClick={onOpenSettings} title="Réglages du bloc">
              <Icon name="settings-2" size={16} label="Réglages du bloc" />
            </button>
          )}
          <button type="button" className="icon-button" onClick={onRemove} title="Supprimer">
            <Icon name="trash" size={16} label="Supprimer le bloc" />
          </button>
        </div>
      )}
      <BlockContent block={block} {...content} />
    </div>
  );
}

function BlockContent({ block, datasets, media, registerTextarea, onChange, onOpenMedia }) {
  switch (block.type) {
    case 'heading':
      return (
        <input
          className={`block-heading level-${block.level || 2}`}
          value={block.text}
          placeholder="Titre de section"
          aria-label={`Titre de niveau ${block.level || 2}`}
          onChange={(e) => onChange({ text: e.target.value }, 'text')}
        />
      );
    case 'text':
      return <AutoTextarea className="block-text" value={block.text} placeholder="Écrivez votre paragraphe." aria-label="Paragraphe" registerRef={registerTextarea} onChange={(text) => onChange({ text }, 'text')} />;
    case 'quote':
      return (
        <div className="pull-quote">
          <AutoTextarea className="quote-input" value={block.text} placeholder="La phrase à retenir" aria-label="Citation" registerRef={registerTextarea} onChange={(text) => onChange({ text }, 'text')} />
          <input className="cite-input" value={block.cite || ''} placeholder="Qui l’a dite ?" aria-label="Auteur de la citation" onChange={(e) => onChange({ cite: e.target.value }, 'cite')} />
        </div>
      );
    case 'image':
      return media.some((m) => m.id === block.mediaId) ? (
        <BlockView block={block} media={media} />
      ) : (
        <button type="button" className="image-placeholder" onClick={onOpenMedia}>
          <Icon name="image-plus" size={28} />
          <strong>Choisir une image</strong>
        </button>
      );
    case 'chart':
      return <ChartBlock spec={block} datasets={datasets} />;
    default:
      return null;
  }
}
