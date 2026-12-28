import { useRef } from 'react';
import SportCover from '../components/SportCover.jsx';

// Couverture de l'article : jaquette du sport par défaut, ou une photo.
export default function CoverField({ draft, media, onUpload, onChange }) {
  const input = useRef(null);
  const photo = media.find((m) => m.id === draft.bannerMediaId);

  const upload = async (e) => {
    const [file] = e.target.files;
    e.target.value = '';
    const item = file && (await onUpload(file));
    if (item) onChange(item.id);
  };

  return (
    <div className="cover-picker">
      <SportCover sport={draft.sport} seed={draft.slug} media={photo} />
      <div className="form-actions">
        <button type="button" className="btn btn-sm btn-secondary" onClick={() => input.current.click()}>
          {photo ? 'Changer la photo' : 'Mettre une photo'}
        </button>
        {photo && (
          <button type="button" className="btn btn-sm btn-secondary" onClick={() => onChange(null)}>
            Revenir à la jaquette
          </button>
        )}
      </div>
      <input ref={input} type="file" accept="image/*" hidden onChange={upload} />
    </div>
  );
}
