import { useEffect, useState } from 'react';
import { loadDataset } from '../data/datasetLoader.js';
import { HOME_SPORTS } from './sports.js';
import { buildStory, storyDatasetId } from './stories.js';

// Télécharge les jeux de données utiles à l'accueil. Renvoie { football: story, tennis: story… } ;
// un sport sans données, ou dont le fichier ne répond pas, est simplement absent.
export default function useStories(datasets) {
  const [stories, setStories] = useState({});

  useEffect(() => {
    if (!datasets) return undefined;
    let isCurrent = true;
    const load = async ({ key }) => {
      const dataset = datasets.find((d) => d.id === storyDatasetId(key));
      const story = dataset && buildStory(key, (await loadDataset(dataset)).typed);
      return story && [key, { ...story, dataset }];
    };
    Promise.allSettled(HOME_SPORTS.map(load)).then((results) => {
      if (isCurrent) setStories(Object.fromEntries(results.map((r) => r.value).filter(Boolean)));
    });
    return () => {
      isCurrent = false;
    };
  }, [datasets]);

  return stories;
}
