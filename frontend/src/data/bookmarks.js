// Favoris du lecteur : gardés dans son navigateur, sans compte ni serveur.
const KEY = 'touchline-bookmarks';

export function readBookmarks() {
  try {
    const list = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

// Ajoute ou retire un article. Renvoie true si l'article est maintenant en favori.
export function toggleBookmark(articleId) {
  const list = readBookmarks();
  const isSaved = !list.includes(articleId);
  try {
    localStorage.setItem(KEY, JSON.stringify(isSaved ? [...list, articleId] : list.filter((id) => id !== articleId)));
  } catch {
    /* stockage plein ou refusé : le favori ne sera pas gardé */
  }
  return isSaved;
}
