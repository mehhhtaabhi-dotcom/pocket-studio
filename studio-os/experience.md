# Space Studio — Procedural VFX Experience & Anti-Loop Playbook

**Hardware & Stack:** Android Termux (Adreno 650 / Mesa Turnip Vulkan via `chromium-turnip`) · Three.js r186+ · WebGL2 (`THREE.GLSL3`) · HyperFrames · GSAP  
**Core Rule:** 100% procedural code and shader simulation. Zero AI-generated video or images.

---

## 1. Workflow Rules (How to Never Loop Again)

1. **Never Do Full Rewrites:** When one visual layer fails, never rewrite the whole scene from scratch—that deletes layers that were already working.
2. **Build in Strict Isolation Gates:**
   - **Pass 1 (Hero Core & Surface Only):** Lock the SDF geometry, `Data3DTexture` gas mass, and raw contrast *without* bloom, outer ribbons, or bokeh crutches.
   - **Pass 2 (3D Outer Forces & Depth Bridge):** Lock `gl_FragDepth` occlusion, 3D curved ribbons, flare loops, and surface contact reactivity.
   - **Pass 3 (Atmosphere, HDR Bloom & Render):** Add front-wrapping coronal haze, `postprocessing` mipmap bloom, starfield, and bokeh.
3. **Snapshot Before Rendering MP4:** Always run `hyperframes lint` (0 errors) and inspect `hyperframes snapshot --browser-gpu --at <beat>` stills before committing to a full 192-frame render.
4. **Tool-First Leverage (`vfx-kit` + `threejsresources` MCP):**
   - **Check `vfx-kit/README.md` FIRST:** Reuse pre-bundled `three` r187, `postprocessing`, `rapier` (deterministic rigid-body physics), `atmosphere` (Bruneton scattering + Yale stars), `bvh`/`csg` (cutaways), `troika-text`, `quarks`, `godrays`, optional `fire-pro`, and `presets/` (`hf-vfx-bridge.mjs`, `turnip-bootstrap.mjs`, `astro-physics.mjs`, `rapier-deterministic.mjs`) instead of rebuilding setup code from scratch.
   - **`threejsresources` MCP (HTTP):** Use `threejs_search_tools`, `threejs_get_code_snippet`, and `threejs_convert_glsl_to_tsl` before writing complex shaders or simulations so you leverage verified Three.js r187 solutions rather than burning tokens on trial-and-error.
   - **`threejs-devtools-mcp` (Local CDP):** Keep disabled by default; re-enable only for live uniform tuning and rely on HyperFrames GPU snapshots for shader work.
5. **Hard Gate 4 Audio Prerequisite (`ERR-015`):** Sound design, SFX, and music **ALWAYS** come in **Gate 4 — strictly AFTER Gate 2 visual stills analysis AND Gate 3 1st cut draft video + locked VO attached (`*_draft_v1_vo.mp4`) review**. Never generate or spot SFX/music before seeing real rendered motion, pacing, and cuts against the locked VO.

---

## 2. Volumetric Gas & Shader Lessons

### Noise & Memory (Adreno 650 Safe)
- **Never use plain Perlin/Simplex FBM for billowing gas:** It always collapses into smooth, blurry marble or pastel milk.
- **Pre-bake a Seamless `THREE.Data3DTexture` at Startup:** Bake a `64³` or `80³` tileable `RGBAFormat` texture once using Mulberry32 PRNG (`< 1.5s` CPU bake):
  - **R:** Perlin-Worley base billow lobes (`1.0 - minDist` remapped).
  - **G:** High-frequency Worley erosion (2–3x frequency of R) to carve sharp dark crevices.
  - **B:** 3D curl/warp field for domain distortion.
  - **A:** Fine surface convection and fissure mask.
- **One Hardware Lookup Per Step:** Reading `texture(uVolTex, uvw)` inside the raymarcher is vastly faster and sharper on mobile GPUs than evaluating live 3D noise loops.

### Optical Transport & Mass
- **Eliminate Hollow Cavities:** Never let interior optical extinction (`sigma_t`) drop so low that the back wall shows. Keep `sigma_t = 16.0–28.0` across the *entire* timeline so dense clouds physically block light and fill the volume edge-to-edge.
- **Zero Ambient Fill:** Use 4-tap core-directed Beer-Lambert shadow marching (`exp(-tau * 3.6)`) + Beer-Powder (`1.0 - exp(-d * 3.2)`) so bright crests sit directly next to deep shadowed valleys.
- **Gas Never Has a Hard Rock Edge:** Never cut a polygon `SphereGeometry` (causes paper-thin sticker seams) and never terminate a cutaway on a binary opaque SDF cliff. Feather the cut lip into translucent swirling gas and use **anisotropic radially stretched coordinates** so outer mass stretches smoothly off the rim into the core.
- **No Separate Spark/Rain Confetti:** Delete sparse `Points` dash systems when depicting heavy plasma or gas—they lack mass. Drive both inward-pulling mantle filaments and outward-pushing plasma from unified volumetric gas and silky 3D ribbons.

---

## 3. Physics & Motion Design

- **Simultaneous Forces (Hydrostatic Equilibrium):** Competing forces (e.g., gravity pulling inward vs. nuclear fusion pushing outward) must **never take turns**. Keep both active at high power across every frame (`1.12–1.48`), using subtle `+20%` emphasis crests to match voiceover cues without turning the opposing force off.
- **Reactive Surfaces & Anchored Flares:**
  - Animate surface granulation and displacement continuously (`uTime * uSurfaceReactivity`) so stars never look like frozen rock.
  - Anchor solar flare loops and infall plumes **inside** the crust (`r = 0.94` under an `r = 1.00` surface) so there is zero floating gap.
  - Pass surface anchor vectors (`uFootpoints[8]`) into the raymarcher so the photosphere flares bright orange-gold wherever a loop or stream contacts the surface.

---

## 4. Hybrid Rendering (`gl_FragDepth` + 3D Meshes)

- **Know When NOT to Raymarch:** Raymarching thin, sweeping outer arcs at large radii causes blurry cotton puffs or stair-stepped slicing bands.
- **Write Exact `gl_FragDepth`:** Output perspective clip-space depth from the raymarcher (`renderOrder = 0`, `depthWrite: true`, `depthTest: false`), then render sweeping golden-amber inflow ribbons, anchored coronal-rain arches, and Fresnel compression shells as real 3D meshes (`depthTest: true`, `depthWrite: false`). They will automatically wrap cleanly in front of and behind the raymarched hero.

---

## 5. Atmosphere, HDR Bloom & Termux Turnip Locks

### Front-Wrapping Coronal Haze (Inner Corona)
- Never place star glow strictly behind the limb (`r > 1.0`)—it makes the front hemisphere look bare in a vacuum.
- Integrate a lightweight 16-step IGN-jittered coronal haze veil across `[t_cor_in, min(t_cor_out, t_crust)]` so the camera physically looks *through* superheated plasma, with natural limb brightening and ~70% attenuation over open cutaway windows so the interior stays crisp.

### Offline VFX Kit (`~/space-studio/vfx-kit/dist/`)
Copy `./dist` into `./vendor` for every new scene to load 100% offline with zero CDN timeouts:
- `three.mjs` (r186) · `postprocessing.mjs` (`pmndrs`) · `quarks.mjs` (`three.quarks`) · `godrays.mjs` (`three-good-godrays`) · `lensflare.mjs` · `hf-vfx-bridge.mjs`
- **Linear HDR Pipeline:** Keep `renderer.toneMapping = THREE.NoToneMapping`, output raw linear HDR from shaders (only luminous cores/footpoints `> 1.0`), and grade once through `createTurnipComposer` (`HalfFloatType`, `multisampling: 0`, mipmap `BloomEffect`, `ToneMappingMode.ACES_FILMIC`).

### Mandatory Termux / HyperFrames Checklist
- `preserveDrawingBuffer: true`, `antialias: false`, `multisampling: 0` on all FBOs/composers.
- Always `clamp(dot(N, V), 0.0, 1.0)` before every `pow(...)` in GLSL (prevents NaN black pixels on Adreno).
- Deterministic Mulberry32 PRNG; zero `Math.random()`, `Date.now()`, or `requestAnimationFrame` during render.
- Paused GSAP timeline on `window.__timelines["<composition-id>"]`; `immediateRender: false` on non-initial `fromTo` tweens.
- For `three.quarks`, step deterministically via `createDeterministicQuarksStepper` in `hf-vfx-bridge.mjs`.
- For `three-good-godrays`, use `THREE.BasicShadowMap` on mobile to avoid extra depth copies.
- Clean `beforeunload` GPU disposal and `termux-wake-lock` during full renders.


---

## Scene 03 Final & Scene 04 Lessons (Locked Rules)

1. **No Smooth Bounding-Sphere / Bubble Edges:** Never place a hard `if (dCenter < R)` cutoff or unfeathered spherical Fresnel shell outside a noise-displaced star crust (`r ~ 1.03–1.12`). Drive the tight rim and wide full-frame atmospheric haze with continuous noise-eroded exponential falloffs (`exp(-max(0.0, dCenter - (r + limbNoise * k)) * falloff)`) extending cleanly across the entire 9:16 frame.
2. **Bright Star HDR & Limb Darkening Discipline:** Never push an entire bright star disk above the bloom threshold (`> 1.3` everywhere), or mipmap bloom + ACES will bleach it into a flat pale cream sphere. Keep convective lanes below threshold, reserve HDR peaks for hot granules/footpoints, and apply real solar limb darkening (`pow(clamp(dot(N, V), 0.0, 1.0), 0.85)`).
3. **Dense Astrophysical Cores (Zero Studio Specular):** Stellar iron/degenerate cores are ~8–10 billion K plasma, NEVER glossy cast-iron balls under a directional key light. Set specular/glossiness to `0.0`, wrap the core in a soft gaseous Fresnel plasma shroud (no sharp billiard-ball outline), and light strictly from dying internal thermal fissures + soft omnidirectional shell rim-scatter—bright enough to stay legible on phone screens.
4. **Zero Visibility Pop-Ins for Scale Reveals:** Never hide incoming stars, flares, or haze behind `visible = t > X` or shader time gates. Keep hero meshes rendered from `t = 0.0s` with `frustumCulled = false` and `camera.far = 2000`, revealing them strictly through 3D spatial separation and camera framing. Always audit reveals with 3 consecutive stills (`0.3s` apart) across the edge-entry window.
5. **Living Organic Solar Flares (Zero Rigid Wire Handles):** Never leave 3–4 static curved tubes frozen on a star's limb. Give flares staggered deterministic birth -> surge -> coronal-rain decay lifecycles driven by `uTime`, continuous curl/drift motion, soft feathered multi-filament ribbons, glowing footpoint bursts, and varied micro-spicules around the limb.
6. **Honest 9:16 Scale Comparisons:** Keep compared stars near the same Z-plane so perspective does not cheat the smaller body bigger. For Sun vs. Red Supergiant reveals, target a ~35x–45x visual ratio so the giant's boiling horizon wall towers across two-thirds of the frame.
7. **Tooling Hygiene:** Never run regex `rg` scans across minified single-line `./vendor/*.mjs` bundles; inspect `./vendor/hf-vfx-bridge.mjs` or known module exports directly.

---

## Scene 05 Lessons (Core Collapse & Supernova Remnants)

1. **Strict Causal Gates (Zero Early Blast):** Hard-gate all shockwaves, breakout flashes, and outward ejecta with `float dtBlast = max(0.0, uTime - T_BLAST)`. Before `T_BLAST`, physically shrink the outer radius (`rOuter`) of all infalling gas to `0.14` so matter is 100% consumed into the core before ignition—never fade leftover infall behind an explosion.
2. **Real Newborn Black Hole vs. Premature Accretion Disk:** Inside a collapsing star, show a compact pure `#000000` obsidian shadow ringed by raw relativistic lensing and chaotic infalling stellar gas—NOT a neat calm *Interstellar* disk in empty space.
3. **Opaque Volumetric Gas (Beer-Lambert, Never Pure Additive):** Never build supernova remnants as pure additive clouds (causes translucent "northern lights" where stars bleed through) or dry point-cloud sand/sprinkles. Use front-to-back Beer-Lambert optical extinction (`finalCol = nebulaCol + transmittance * bgStars`) over a dense luminous interior core so clouds physically occlude background stars.
4. **Slim Domain-Warped Branches + Core Lighting:** Avoid thick marbled flames and straight Voronoi polygons. Sculpt two scales of razor-slim jagged branching veins (`pow(1.0 - abs(fbm3(w) * 2.0 - 1.0), 8.0–9.0)`) with frothy micro-dust and foreground veins bridging across the core. Run a 2-step radial light march toward `(0,0,0)` so inner-facing branch spines burn HDR (`1.8–3.0`) while outer backs fall into deep shadow, driving natural bloom and subtle volumetric rays.
5. **Bézier Ease-Out Deceleration (Kill Constant Rippling):** Drive BOTH remnant expansion and internal curl/domain-warp motion from a steep ease-out curve (`eOut = 1.0 - pow(1.0 - tNorm, 3.6)`), NEVER linear `uTime`, so cosmic clouds erupt violently and brake into heavy, majestic stillness.
6. **Stipple-Free Turnip Volumetrics:** Avoid harsh binary IGN jitter on low raymarch step counts (causes dot-matrix screen-door stipple on Adreno 650). Use 28–36 smooth steps with soft continuous jitter (`<= 0.35`).

---

## Scene 06 Lessons (1:1 Handoffs, Galaxies & Dust-Shrouded Stars)

1. **Exact 1:1 Cross-Scene Handoffs:** When a scene continues directly from a prior scene, inspect the prior `index.html` and port its exact final-frame shader, seeds, bloom settings, starfield alignment, and camera pose to `t = 0.00s` (never regenerate a "similar" cloud from scratch), and verify with a `--at 0.0` still.
2. **Galaxy-to-Star Scale Discipline:** Never place a single hero star visible as a dot/sticker on top of a full galaxy disk, and avoid unmotivated wavelength/IR wipe filters unless the script explicitly calls for them. Keep hero stars at `opacity = 0.0` until the camera dives deep into the local 3D starfield, and keep satellite companions (M32/M110) low-contrast so they never read like bright headlights.
3. **Skip 3D-Print Tactile GLBs for Space Renders:** Never load NASA 3D-printable tactile relief plates (`*_tactileplate.glb`) as space galaxy meshes—use continuous multi-layer volumetric/particle shaders with Beer-Lambert dust lanes instead.
4. **3D Dust-Shrouded Stars (Hollow Cavity + Star-Only Light):** Never smother a shrouded star inside flat self-lit neon-red fog or a blurry cotton smear. Render an actual limb-darkened 3D spherical star inside a hollow low-density ash/slate cavity, surround it with a lower-density wispy 3D hollow dust shell (`r_inner -> r_outer`), and drive cloud brightness strictly via a 3-step light march toward `(0,0,0)` so inner ridges glow while outer surfaces stay dark and unlit.

## Scene 07 Lessons

1. **Clean Arm Exit & Feathered Lensing:** Apply a near-camera fade `smoothstep(nearStart, nearEnd, distToCam)` on translucent galaxy/halo layers during fly-throughs so exiting an arm never lifts deep space black to grey-brown, and feather gravitational lens shaders cleanly to zero inside their quad.

---

## Scene 08 Lessons (Multi-Galaxy Dives & Volumetric Black Holes)

1. **Single Unbroken Spline for Galaxy Dives:** Never split a galaxy dive into two eased tweens (causes a mid-flight stall/pause) and never fade a galaxy's opacity to hide it—sweep past Galaxy 1 by pure 3D perspective and keep Galaxy 2 surrounding the camera all the way into the raymarcher's lensed backdrop.
2. **Luminance-Matched Core Handoff:** Match the raymarcher's background galactic core brightness and color temperature 1:1 with the incoming 3D galaxy bulge across a wide overlapping blend so crossing into the core never snaps dimmer.
3. **Opaque Volumetric Accretion Disks (Zero Star Bleed):** Raymarch a flared 3D volumetric disk height `H(r)` with high Beer-Lambert extinction (`sigma_t` driving `T -> 0.00–0.02` in dense plasma/arches) and fade out separate `THREE.Points` star layers before arrival so un-lensed star dots never paint over the opaque disk or `#000000` shadow. Let the photon ring emerge naturally from Doppler-asymmetric geodesic deflection—never draw a 1px uniform circle outline.
