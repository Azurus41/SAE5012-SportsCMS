import BlockView from '../blocks/BlockView.jsx';
import SportCover from '../components/SportCover.jsx';
import { SPORTS, TOPICS } from '../constants.js';

// Aperçu : l'article avec les styles de la page publique, sans les outils de l'éditeur.
export default function Preview({ style, draft, datasets, media }) {
  return (
    <main className="editor-preview themed" id="contenu" style={style}>
      <header className="container article-head">
        <p className="breadcrumb">
          {SPORTS[draft.sport]}
          <span aria-hidden="true">/</span>
          {TOPICS[draft.topic]}
        </p>
        <h1 className="article-title">{draft.title || 'Sans titre'}</h1>
        <p className="article-summary">{draft.summary}</p>
      </header>
      <div className="container article-cover">
        <SportCover sport={draft.sport} seed={draft.slug} media={media.find((m) => m.id === draft.bannerMediaId)} />
      </div>
      <div className="container article-body">
        {draft.blocks.map((block) => (
          <div className="article-block" key={block.id}>
            <BlockView block={block} datasets={datasets} media={media} />
          </div>
        ))}
      </div>
    </main>
  );
}
