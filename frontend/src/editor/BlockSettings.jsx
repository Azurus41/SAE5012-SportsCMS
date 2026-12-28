import ChartSettings from './ChartSettings.jsx';

// Réglages du bloc sélectionné, selon son type.
export default function BlockSettings({ block, datasets, media, onChange, onOpenMedia }) {
  switch (block?.type) {
    case 'chart':
      return <ChartSettings block={block} datasets={datasets} onChange={onChange} />;
    case 'image':
      return <ImageSettings block={block} image={media.find((m) => m.id === block.mediaId)} onChange={onChange} onOpenMedia={onOpenMedia} />;
    case 'heading':
      return (
        <div className="settings-section">
          <label className="field">
            <span>Niveau du titre</span>
            <select value={block.level || 2} onChange={(e) => onChange({ ...block, level: Number(e.target.value) })}>
              <option value={2}>Titre de section</option>
              <option value={3}>Sous-titre</option>
              <option value={4}>Petit titre</option>
            </select>
          </label>
          <p className="muted small">Les titres forment le sommaire de l’article.</p>
        </div>
      );
    case 'text':
    case 'quote':
      return (
        <div className="settings-section">
          <h2>Mise en forme</h2>
          <ul className="syntax">
            <li>
              <code>**gras**</code> <strong>gras</strong>
            </li>
            <li>
              <code>*italique*</code> <em>italique</em>
            </li>
            <li>
              <code>[lien](https://…)</code> <span className="accent">lien</span>
            </li>
            <li>
              <code>- élément</code> <span>liste</span>
            </li>
          </ul>
        </div>
      );
    default:
      return <p className="settings-section muted">Sélectionnez un bloc de la feuille pour voir ses réglages.</p>;
  }
}

function ImageSettings({ block, image, onChange, onOpenMedia }) {
  return (
    <div className="settings-section">
      {image && <img src={image.url} alt="" />}
      <button type="button" className="btn btn-sm btn-secondary" onClick={onOpenMedia}>
        {image ? 'Changer d’image' : 'Choisir une image'}
      </button>
      <label className="field">
        <span>Description de l’image</span>
        <span className="field-hint">Lue à voix haute aux personnes qui ne la voient pas.</span>
        <input value={block.alt || ''} onChange={(e) => onChange({ ...block, alt: e.target.value })} />
      </label>
      <label className="field">
        <span>Légende</span>
        <input value={block.caption || ''} onChange={(e) => onChange({ ...block, caption: e.target.value })} />
      </label>
    </div>
  );
}
