import * as esbuild from 'esbuild';

const targets = [
  { name: 'three', entry: 'export * from "three";', external: [] },
  { name: 'lensflare', entry: 'export * from "three/addons/objects/Lensflare.js";', external: ['three'] },
  { name: 'quarks', entry: 'export * from "three.quarks";', external: ['three'] },
  { name: 'postprocessing', entry: 'export * from "postprocessing";', external: ['three'] },
  { name: 'godrays', entry: 'export * from "three-good-godrays";', external: ['three', 'postprocessing'] },
];

for (const t of targets) {
  await esbuild.build({
    stdin: { contents: t.entry, resolveDir: process.cwd(), loader: 'js' },
    bundle: true,
    format: 'esm',
    minify: true,
    external: t.external,
    outfile: `dist/${t.name}.mjs`,
  });
  console.log(`Built dist/${t.name}.mjs`);
}
