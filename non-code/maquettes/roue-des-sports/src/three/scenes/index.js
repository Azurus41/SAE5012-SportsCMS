import { createBarsScene } from './barsScene.js';
import { createHoopScene } from './hoopScene.js';
import { createLineScene } from './lineScene.js';
import { createScatterScene } from './scatterScene.js';

// `story.kind` (data/sports.js) choisit la scène.
export const createDataScene = {
  bars: createBarsScene,
  scatter: createScatterScene,
  line: createLineScene,
  hoop: createHoopScene,
};
