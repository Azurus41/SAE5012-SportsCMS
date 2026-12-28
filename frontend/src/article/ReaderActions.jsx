import { useState } from 'react';
import api, { mutate } from '../api/index.js';
import can from '../auth/permissions.js';
import Icon from '../components/Icon.jsx';
import { useAction, useToast } from '../components/Toast.jsx';
import { readBookmarks, toggleBookmark } from '../data/bookmarks.js';

// Ce que le lecteur peut faire de l'article : le garder, le partager, le signaler.
export default function ReaderActions({ article, user }) {
  const run = useAction();
  const toast = useToast();
  const [saved, setSaved] = useState(() => readBookmarks().includes(article.id));

  const bookmark = () => {
    const isSaved = toggleBookmark(article.id);
    setSaved(isSaved);
    toast(isSaved ? 'Article ajouté à vos favoris.' : 'Article retiré de vos favoris.');
  };

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: article.title, url });
      else {
        await navigator.clipboard.writeText(url);
        toast('Lien copié.', 'success');
      }
    } catch {
      /* partage annulé */
    }
  };

  return (
    <div className="article-actions">
      <button type="button" className="btn btn-secondary btn-sm bookmark" aria-pressed={saved} onClick={bookmark}>
        <Icon name="bookmark" /> {saved ? 'En favori' : 'Favori'}
      </button>
      <button type="button" className="btn btn-secondary btn-sm" onClick={share}>
        <Icon name="share-2" /> Partager
      </button>
      {can.report(user) && !can.moderate(user) && (
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => run(mutate(api.articles.report(article.id, 'Contenu à vérifier')), 'Signalement envoyé à la modération.')}
        >
          <Icon name="flag" /> Signaler
        </button>
      )}
    </div>
  );
}
