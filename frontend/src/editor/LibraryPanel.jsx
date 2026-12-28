import { useRef, useState } from 'react';
import Icon from '../components/Icon.jsx';
import { BLOCK_LABELS } from '../constants.js';

const TABS = { outline: 'Plan', media: 'Images', datasets: 'Données' };
const BLOCK_ICONS = { heading: 'heading', text: 'text', chart: 'chart', image: 'image', quote: 'quote' };

// Panneau de gauche : le plan de l'article, les images et les jeux de données à insérer.
export default function LibraryPanel({ tab, onTab, isOpen, blocks, media, datasets, selected, onSelectBlock, onMoveBlock, onUpload, onPickMedia, onPickDataset }) {
  return (
    <aside className={`editor-panel is-library ${isOpen ? 'is-open' : ''}`} aria-label="Plan, images et données">
      <div className="panel-tabs" role="group" aria-label="Contenu du panneau">
        {Object.entries(TABS).map(([key, label]) => (
          <button key={key} type="button" aria-pressed={tab === key} onClick={() => onTab(key)}>
            {label}
          </button>
        ))}
      </div>
      {tab === 'outline' && <Outline blocks={blocks} selected={selected} onSelect={onSelectBlock} onMove={onMoveBlock} />}
      {tab === 'media' && <MediaList media={media} isReplacing={selected?.type === 'image'} onUpload={onUpload} onPick={onPickMedia} />}
      {tab === 'datasets' && <DatasetList datasets={datasets} isReplacing={selected?.type === 'chart'} onPick={onPickDataset} />}
    </aside>
  );
}

// Le plan suit l'ordre des blocs. On peut aussi y glisser une ligne pour déplacer le bloc.
function Outline({ blocks, selected, onSelect, onMove }) {
  const [dragged, setDragged] = useState(null);
  const [dropAt, setDropAt] = useState(null);
  const end = () => {
    setDragged(null);
    setDropAt(null);
  };
  return (
    <ol className="outline">
      {blocks.map((block, index) => (
        <li
          key={block.id}
          className={`${block.type === 'heading' ? `level-${block.level || 2}` : ''} ${dropAt === index ? 'is-drop' : ''} ${dropAt === index + 1 && index === blocks.length - 1 ? 'is-drop-after' : ''}`}
          draggable
          onDragStart={() => setDragged(block.id)}
          onDragEnd={end}
          onDragOver={(e) => {
            if (!dragged) return;
            e.preventDefault();
            const { top, height } = e.currentTarget.getBoundingClientRect();
            setDropAt(e.clientY > top + height / 2 ? index + 1 : index);
          }}
          onDrop={(e) => {
            e.preventDefault();
            if (dragged) onMove(dragged, dropAt);
            end();
          }}
        >
          <button type="button" aria-current={selected?.id === block.id ? 'true' : undefined} onClick={() => onSelect(block.id)}>
            <Icon name={BLOCK_ICONS[block.type]} size={15} label={BLOCK_LABELS[block.type]} />
            <span>{block.text || block.title || block.caption || BLOCK_LABELS[block.type]}</span>
          </button>
        </li>
      ))}
    </ol>
  );
}

function MediaList({ media, isReplacing, onUpload, onPick }) {
  const input = useRef(null);
  const upload = async (e) => {
    const [file] = e.target.files;
    e.target.value = '';
    const item = file && (await onUpload(file));
    if (item) onPick(item);
  };
  return (
    <>
      <p className="muted small">{isReplacing ? 'Cliquez pour remplacer l’image sélectionnée.' : 'Cliquez pour insérer une image.'}</p>
      <button type="button" className="btn btn-sm btn-secondary" onClick={() => input.current.click()}>
        <Icon name="image-plus" size={18} /> Envoyer une image
      </button>
      <input ref={input} type="file" accept="image/*" hidden onChange={upload} />
      <div className="panel-media">
        {media.map((item) => (
          <button type="button" key={item.id} onClick={() => onPick(item)} title={item.name}>
            <img src={item.url} alt={item.alt || item.name} loading="lazy" />
          </button>
        ))}
      </div>
    </>
  );
}

function DatasetList({ datasets, isReplacing, onPick }) {
  return (
    <>
      <p className="muted small">{isReplacing ? 'Cliquez pour changer les données du graphique sélectionné.' : 'Cliquez pour en faire un graphique.'}</p>
      <ul className="panel-datasets">
        {datasets.map((dataset) => (
          <li key={dataset.id}>
            <button type="button" onClick={() => onPick(dataset)}>
              <strong>{dataset.name}</strong>
              <span className="muted">{dataset.variables.map((v) => v.name).join(', ')}</span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
