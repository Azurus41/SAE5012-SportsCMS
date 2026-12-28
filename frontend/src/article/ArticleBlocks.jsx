import { useMemo } from 'react';
import api, { mutate } from '../api/index.js';
import can from '../auth/permissions.js';
import BlockView from '../blocks/BlockView.jsx';
import StarRating from '../components/StarRating.jsx';

// Corps de l'article : chaque bloc publié (sauf les titres) peut être noté par les abonnés.
// Les graphiques marqués « demi-largeur » consécutifs s'affichent côte à côte (figures 2 et 3 de la maquette).
export default function ArticleBlocks({ article, datasets, media, ratings, user, run }) {
  const groups = useMemo(() => {
    const out = [];
    for (const block of article.blocks) {
      const last = out[out.length - 1];
      if (block.width === 'half' && last?.half && last.items.length < 2) last.items.push(block);
      else out.push({ half: block.width === 'half', items: [block] });
    }
    return out;
  }, [article.blocks]);

  const renderBlock = (block) => {
    const blockRatings = ratings.filter((r) => r.blockId === block.id);
    const average = blockRatings.length ? blockRatings.reduce((s, r) => s + r.value, 0) / blockRatings.length : 0;
    const mine = user ? blockRatings.find((r) => r.userId === user.id)?.value : undefined;
    // Sans droit de noter, on ne montre que les blocs déjà notés.
    const showsRating = block.type !== 'heading' && article.status === 'published' && (can.rate(user) || blockRatings.length > 0);
    return (
      <div key={block.id} className={`article-block type-${block.type}`}>
        <BlockView block={block} datasets={datasets} media={media} />
        {showsRating && (
          <StarRating
            average={average}
            count={blockRatings.length}
            mine={mine}
            onRate={can.rate(user) ? (v) => run(mutate(api.ratings.rate(article.id, block.id, v)), 'Merci pour votre note !') : undefined}
          />
        )}
      </div>
    );
  };

  return groups.map((g, i) =>
    g.half && g.items.length > 1 ? (
      <div key={i} className="supporting-figures">
        {g.items.map(renderBlock)}
      </div>
    ) : (
      g.items.map(renderBlock)
    ),
  );
}
