import { Fragment, useState } from 'react';
import { SPORTS, TOPICS } from '../constants.js';
import Icon from '../components/Icon.jsx';
import AutoTextarea from './AutoTextarea.jsx';
import CoverField from './CoverField.jsx';
import EditableBlock from './EditableBlock.jsx';
import InsertMenu from './InsertMenu.jsx';

// La feuille : l'article tel qu'il sera publié, mais modifiable.
export default function WritingSheet({ style, draft, datasets, media, selectedId, textareas, onUpdate, onSelect, onUpdateBlock, onInsert, onMove, onDuplicate, onRemove, onOpenMedia, onOpenSettings, onUpload }) {
  const { blocks } = draft;
  const [menuAt, setMenuAt] = useState(null); // position où le menu d'insertion est ouvert
  const [dragged, setDragged] = useState(null); // identifiant du bloc en cours de déplacement
  const [dropAt, setDropAt] = useState(null); // position où il serait posé

  const pick = (type) => {
    onInsert(type, undefined, menuAt);
    setMenuAt(null);
  };
  const endDrag = () => {
    setDragged(null);
    setDropAt(null);
  };

  const inserter = (index) => (
    <div className={`inserter ${dropAt === index ? 'is-drop' : ''} ${menuAt === index ? 'is-open' : ''}`}>
      <button type="button" onClick={() => setMenuAt(index)} aria-label="Insérer un bloc ici" aria-haspopup="menu" aria-expanded={menuAt === index}>
        <Icon name="plus" size={16} />
      </button>
      {menuAt === index && <InsertMenu onPick={pick} onClose={() => setMenuAt(null)} />}
    </div>
  );

  return (
    <div className="sheet themed" style={style}>
      <p className="breadcrumb">
        {SPORTS[draft.sport]}
        <span aria-hidden="true">/</span>
        {TOPICS[draft.topic]}
      </p>
      <AutoTextarea
        className="title-input"
        aria-label="Titre de l’article"
        placeholder="Titre de l’article"
        value={draft.title}
        onChange={(title) => onUpdate({ title }, 'title')}
      />
      <AutoTextarea
        className="summary-input"
        aria-label="Résumé"
        placeholder="Le résumé : en une ou deux phrases, ce que le lecteur va apprendre."
        value={draft.summary}
        onChange={(summary) => onUpdate({ summary }, 'summary')}
      />
      <CoverField draft={draft} media={media} onUpload={onUpload} onChange={(bannerMediaId) => onUpdate({ bannerMediaId })} />

      <div
        className={dragged ? 'is-dragging' : ''}
        onDragOver={(e) => dragged && e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          if (dragged && dropAt !== null) onMove(dragged, dropAt);
          endDrag();
        }}
      >
        {blocks.map((block, index) => (
          <Fragment key={block.id}>
            {inserter(index)}
            <EditableBlock
              block={block}
              index={index}
              total={blocks.length}
              isSelected={block.id === selectedId}
              isDragged={block.id === dragged}
              datasets={datasets}
              media={media}
              registerTextarea={(field) => {
                textareas.current[block.id] = field;
              }}
              onSelect={() => block.id !== selectedId && onSelect(block.id)}
              onChange={(patch, key) => onUpdateBlock(block.id, patch, key)}
              onMove={(position) => onMove(block.id, position)}
              onDuplicate={() => onDuplicate(block.id)}
              onRemove={() => onRemove(block.id)}
              onOpenMedia={onOpenMedia}
              onOpenSettings={onOpenSettings}
              onDragStart={() => setDragged(block.id)}
              onDragEnd={endDrag}
              onDragOver={(isLowerHalf) => dragged && setDropAt(isLowerHalf ? index + 1 : index)}
            />
          </Fragment>
        ))}
        {inserter(blocks.length)}
      </div>
      <NewBlock onSlash={() => setMenuAt(blocks.length)} onText={(text) => onInsert('text', { text }, blocks.length)} />
    </div>
  );
}

// Dernière ligne : du texte puis Entrée crée un paragraphe, « / » ouvre le choix des blocs.
function NewBlock({ onSlash, onText }) {
  const [value, setValue] = useState('');
  const change = (text) => {
    if (text !== '/') return setValue(text);
    setValue('');
    return onSlash();
  };
  const submit = (e) => {
    if (e.key !== 'Enter' || !value.trim()) return;
    e.preventDefault();
    onText(value);
    setValue('');
  };
  return (
    <input
      className="new-block"
      aria-label="Nouveau paragraphe, ou / pour choisir un type de bloc"
      placeholder="Continuez à écrire, ou tapez / pour choisir un bloc"
      value={value}
      onChange={(e) => change(e.target.value)}
      onKeyDown={submit}
    />
  );
}
