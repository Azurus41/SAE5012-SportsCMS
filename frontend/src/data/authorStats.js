// Articles publiés d'un compte (du plus récent au plus ancien) et note moyenne donnée par les lecteurs.
// `ratings` : résumé de l'API, une ligne { articleId, average, count } par article noté.
export function authorStats(authorId, articles, ratings) {
  const published = articles
    .filter((a) => a.authorId === authorId && a.status === 'published')
    .sort((a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || ''));
  const rated = ratings.filter((r) => r.count > 0 && published.some((a) => a.id === r.articleId));
  const votes = rated.reduce((sum, r) => sum + r.count, 0);
  const average = votes ? rated.reduce((sum, r) => sum + r.average * r.count, 0) / votes : null;
  return { published, votes, average };
}
