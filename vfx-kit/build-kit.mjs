import * as esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const DIST_DIR = path.resolve(process.cwd(), 'dist');
fs.mkdirSync(DIST_DIR, { recursive: true });

const targets = [
  { name: 'three', entry: 'export * from "three";', external: [] },
  { name: 'lensflare', entry: 'export * from "./node_modules/three/examples/jsm/objects/Lensflare.js";', external: ['three'] },
  { name: 'gltf-loader', entry: 'export * from "./node_modules/three/examples/jsm/loaders/GLTFLoader.js";', external: ['three'] },
  { name: 'quarks', entry: 'export * from "three.quarks";', external: ['three'] },
  { name: 'postprocessing', entry: 'export * from "postprocessing";', external: ['three'] },
  { name: 'godrays', entry: 'export * from "three-good-godrays";', external: ['three', 'postprocessing'] },
  { name: 'bvh', entry: 'export * from "three-mesh-bvh";', external: ['three'] },
  { name: 'csg', entry: 'export * from "three-bvh-csg";', external: ['three', 'three-mesh-bvh'] },
  { name: 'atmosphere', entry: 'export * from "@takram/three-atmosphere";', external: ['three', 'postprocessing'] },
  { name: 'troika-text', entry: 'export * from "troika-three-text";', external: ['three'] },
];

for (const t of targets) {
  await esbuild.build({
    stdin: { contents: t.entry, resolveDir: process.cwd(), loader: 'js' },
    bundle: true,
    format: 'esm',
    minify: true,
    external: t.external,
    outfile: path.join(DIST_DIR, `${t.name}.mjs`),
  });
  const kb = (fs.statSync(path.join(DIST_DIR, `${t.name}.mjs`)).size / 1024).toFixed(1);
  console.log(`Built dist/${t.name}.mjs (${kb} KB)`);
}

// Copy pre-built deterministic Rapier WASM ESM directly (avoid re-minifying base64 WASM)
const rapierSrc = path.resolve(process.cwd(), 'node_modules/@dimforge/rapier3d-deterministic-compat/dist/rapier.mjs');
const rapierDst = path.join(DIST_DIR, 'rapier.mjs');
if (fs.existsSync(rapierSrc)) {
  fs.copyFileSync(rapierSrc, rapierDst);
  const mb = (fs.statSync(rapierDst).size / (1024 * 1024)).toFixed(2);
  console.log(`Copied dist/rapier.mjs (${mb} MB)`);
}

// Symlink Takram precomputed atmosphere LUTs + Yale Bright Star Catalog v5
const atmosAssetsSrc = path.resolve(process.cwd(), 'node_modules/@takram/three-atmosphere/assets');
const atmosAssetsDst = path.join(DIST_DIR, 'atmosphere-assets');
if (fs.existsSync(atmosAssetsSrc)) {
  try { fs.rmSync(atmosAssetsDst, { recursive: true, force: true }); } catch {}
  fs.symlinkSync(atmosAssetsSrc, atmosAssetsDst);
  console.log('Linked dist/atmosphere-assets -> @takram/three-atmosphere/assets');
}

// Optional: symlink local threejs-fire-pro WebGPU library if installed
const fireProSrc = process.env.FIRE_PRO_LIB || path.join(os.homedir(), 'threejs-fire-pro/dist-lib/threejs-fire-pro.js');
const fireProDst = path.join(DIST_DIR, 'fire-pro.mjs');
if (fs.existsSync(fireProSrc)) {
  try { fs.rmSync(fireProDst, { force: true }); } catch {}
  fs.symlinkSync(fireProSrc, fireProDst);
  console.log(`Linked dist/fire-pro.mjs -> ${fireProSrc}`);
}
