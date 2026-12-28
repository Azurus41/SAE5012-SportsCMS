import { useRef, useState } from 'react';
import api, { mutate, useApi } from '../api/index.js';
import Icon from '../components/Icon.jsx';
import { useToast } from '../components/Toast.jsx';
import { formatDate } from '../constants.js';
import { compressImage } from '../editor/imageUpload.js';
import PageHead from './PageHead.jsx';

// Images de la rédaction, réutilisables dans tous les articles.
export default function MediaPage() {
  const toast = useToast();
  const input = useRef(null);
  const [uploading, setUploading] = useState(false);
  const { data: media = [], loading } = useApi(() => api.media.list(), []);
  const { data: articles = [] } = useApi(() => api.articles.list(), []);
  const useOf = (id) => articles.filter((a) => a.bannerMediaId === id || a.blocks.some((b) => b.mediaId === id)).length;

  const upload = async (files) => {
    setUploading(true);
    try {
      for (const file of files) await mutate(api.media.add({ ...(await compressImage(file)), alt: '' }));
      toast(files.length > 1 ? 'Images ajoutées.' : 'Image ajoutée.', 'success');
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setUploading(false);
      input.current.value = '';
    }
  };

  return (
    <>
      <PageHead title="Médiathèque" text="Les images sont allégées automatiquement avant l’envoi.">
        <button type="button" className="btn btn-primary" disabled={uploading} onClick={() => input.current.click()}>
          {uploading ? 'Envoi…' : 'Ajouter des images'}
        </button>
        <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => upload([...e.target.files])} />
      </PageHead>
      {!loading && !media.length && (
        <div className="empty-state">
          <Icon name="image-plus" size={36} />
          <h2>Aucune image pour l’instant</h2>
          <p className="muted">Ajoutez des photos ici ou directement depuis un article : elles seront proposées à toute la rédaction.</p>
        </div>
      )}
      <ul className="media-grid">
        {media.map((item) => {
          const count = useOf(item.id);
          return (
            <li key={item.id}>
              <img src={item.url} alt={item.alt || ''} loading="lazy" />
              <strong>{item.name}</strong>
              <span className="muted">
                {item.width && `${item.width} × ${item.height}, `}
                {count ? `dans ${count} article${count > 1 ? 's' : ''}` : `ajoutée le ${formatDate(item.createdAt)}`}
              </span>
            </li>
          );
        })}
      </ul>
    </>
  );
}
