// Pré-remplit des variables compatibles quand on change de jeu de données ou de type.
export function autoFields(chartType, dataset) {
  if (!dataset || !chartType) return {};
  const cat = dataset.variables.filter((v) => v.kind === 'categorical').map((v) => v.name);
  const num = dataset.variables.filter((v) => v.kind === 'numeric').map((v) => v.name);
  switch (chartType) {
    case 'bar':
    case 'pie':
      return { x: cat[0] || null, y: num[0] || null, aggregate: 'sum', series: undefined, color: undefined };
    case 'line':
      return { x: cat[0] || num[0] || null, series: num.slice(0, 1), y: undefined, color: undefined };
    case 'scatter':
      return { x: num[0] || null, y: num[1] || null, color: cat[0] || null, series: undefined };
    case 'histogram':
      return { x: num[0] || null, bins: 10, y: undefined, series: undefined, color: undefined };
    case 'kpi':
      return { series: num.slice(0, 3), aggregate: 'last', x: undefined, y: undefined, color: undefined };
    case 'ranking':
      return { x: cat[0] || null, y: num[0] || null, series: num.slice(1, 3), aggregate: 'sum', color: undefined };
    case 'versus':
      return { x: cat[0] || null, series: num.slice(0, 4), aggregate: 'mean', y: undefined, color: undefined, left: undefined, right: undefined };
    case 'heatmap':
      return { x: num[0] || null, y: num[1] || null, value: undefined, series: undefined, color: undefined };
    default:
      return {};
  }
}
