# Pocket Studio VFX Kit v2 (`vfx-kit/`)

Pre-bundled ESM modules and Turnip-safe presets built against **Three.js r187 (`0.187.0`)** so 3D video scenes can import deterministic physics, planetary scattering, CSG cutaways, particles, and camera rigs in 3 lines instead of rewriting boilerplate.

## Quick Setup
```bash
cd vfx-kit
npm install
npm run build
```

## Generated Bundles (`dist/`)
| Bundle | Package | Best Used For |
| :--- | :--- | :--- |
| `dist/three.mjs` | `three@0.187.0` | Core engine (includes EON rough diffuse BRDF for rocky planets/moons) |
| `dist/postprocessing.mjs` | `postprocessing@6.39.6` | Half-float Turnip-safe `EffectComposer`, `BloomEffect`, `ACES_FILMIC` |
| `dist/quarks.mjs` | `three.quarks@0.18.0` | GPU particle VFX (jets, sparks, dust, ejecta) |
| `dist/godrays.mjs` | `three-good-godrays@0.12.2` | Screen-space volumetric light shafts |
| `dist/lensflare.mjs` | `three/addons/objects/Lensflare.js` | Optical star/sun flares |
| `dist/gltf-loader.mjs` | `three/addons/loaders/GLTFLoader.js` | Loading Poly Haven / Blender `.glb` / `.gltf` assets |
| `dist/rapier.mjs` | `@dimforge/rapier3d-deterministic-compat@0.21.0` | Deterministic Rust WASM rigid-body physics (impacts, debris, collisions) |
| `dist/atmosphere.mjs` + `dist/atmosphere-assets/` | `@takram/three-atmosphere@0.19.1` | Bruneton Rayleigh/Mie planetary atmospheres + Yale Bright Star Catalog v5 (`stars.bin`) |
| `dist/bvh.mjs` | `three-mesh-bvh@0.10.1` | Fast spatial raycasting & collision queries |
| `dist/csg.mjs` | `three-bvh-csg@0.0.19` | Boolean cross-section cutaways (stellar cores, planetary mantles, engines) |
| `dist/troika-text.mjs` | `troika-three-text@0.54.0` | Razor-sharp MSDF 3D world-space annotations |
| `dist/fire-pro.mjs` *(optional)* | `threejs-fire-pro` *(if cloned at `~/threejs-fire-pro` or `FIRE_PRO_LIB`)* | WebGPU volumetric fluid fire, smoke, and explosions |

## Reusable Presets (`presets/`)
- `presets/hf-vfx-bridge.mjs` — `createTurnipComposer()` (half-float ACES + mipmap bloom, `multisampling: 0`) and `createDeterministicQuarksStepper()`
- `presets/turnip-bootstrap.mjs` — `createTurnipRenderer()`, `smoothstep()`, `smootherstep()`, `createCameraRig(camera, keyframes)`
- `presets/astro-physics.mjs` — `createSeededRandom()`, `kelvinToColor()`, `rocheLimitRigid()`, `rocheLimitFluid()`, `keplerPosition()`, `createNBodySimulation()`
- `presets/rapier-deterministic.mjs` — `createDeterministicRapierWorld(RAPIER, ...)` for backward-seekable HyperFrames rigid-body renders
