// Assemble la maquette dans un seul fichier, à ouvrir d'un double-clic : ../accueil-roue-des-sports.html
//
//   cd frontend && npm install            (une seule fois : React, Three.js et esbuild viennent de là)
//   node ../non-code/maquettes/roue-des-sports/build.mjs

import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const modules = process.env.TOUCHLINE_NODE_MODULES ?? join(here, '../../../frontend/node_modules');
const { buildSync } = createRequire(join(modules, 'index.js'))('esbuild');

const { outputFiles } = buildSync({
  entryPoints: [join(here, 'src/main.jsx')],
  bundle: true,
  minify: true,
  write: false,
  outdir: 'out',
  format: 'iife',
  jsx: 'automatic',
  charset: 'utf8',
  nodePaths: [modules],
  loader: { '.woff2': 'dataurl' },
  define: { 'process.env.NODE_ENV': '"production"' },
});
const textOf = (extension) => outputFiles.find((file) => file.path.endsWith(extension)).text;

const page = `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Touchline, le sport raconté par les données</title>
<style>${textOf('.css')}</style>
</head>
<body>
<div id="root"></div>
<script>${textOf('.js').replaceAll('</script', '<\\/script')}</script>
</body>
</html>
`;
writeFileSync(join(here, '../accueil-roue-des-sports.html'), page);
console.log(`accueil-roue-des-sports.html : ${Math.round(page.length / 1024)} Ko`);
