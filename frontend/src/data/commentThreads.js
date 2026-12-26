// Regroupe les commentaires en fils à un niveau : [{ comment, replies }], dans l'ordre reçu de l'API.
// Une réponse dont le commentaire d'origine est absent est affichée comme un commentaire simple.
export function commentThreads(comments) {
  const ids = new Set(comments.map((c) => c.id));
  const isReply = (c) => !!c.parentId && ids.has(c.parentId);
  return comments
    .filter((c) => !isReply(c))
    .map((comment) => ({ comment, replies: comments.filter((c) => c.parentId === comment.id) }));
}
