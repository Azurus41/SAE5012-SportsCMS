import { validateChart } from '../data/chartRules.js';

// Ce qu'il faut pour publier. Chaque point : { label, done, required } ; `problem` précise ce qui manque.
// Les points non obligatoires sont des conseils : ils n'empêchent pas de publier.
export function publishChecks(draft, datasets) {
  const charts = draft.blocks.filter((b) => b.type === 'chart');
  const images = draft.blocks.filter((b) => b.type === 'image');
  const chartErrors = charts.flatMap((chart, i) => {
    const [error] = validateChart(chart, datasets.find((d) => d.id === chart.datasetId)?.variables);
    return error ? [`Graphique ${i + 1} : ${error}`] : [];
  });

  const checks = [
    { label: 'Un titre', done: !!draft.title.trim(), required: true, problem: 'Ajoutez un titre.' },
    { label: 'Un résumé', done: !!draft.summary.trim(), required: true, problem: 'Ajoutez un résumé.' },
  ];
  if (draft.type === 'dashboard') {
    checks.push({
      label: 'Au moins une visualisation',
      done: charts.length > 0,
      required: true,
      problem: 'Un article « narration » doit contenir au moins une visualisation.',
    });
  }
  if (charts.length) checks.push({ label: 'Des graphiques complets', done: !chartErrors.length, required: true, problem: chartErrors[0] });
  if (images.length) checks.push({ label: 'Une description pour chaque image', done: images.every((b) => b.alt?.trim()), required: false });
  return checks;
}

// Premier obstacle à la publication, ou undefined si l'article est prêt.
export const firstProblem = (checks) => checks.find((check) => check.required && !check.done)?.problem;
