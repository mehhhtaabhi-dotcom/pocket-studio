/**
 * Deterministic Rapier3D physics wrapper for frame-by-frame video renders (HyperFrames / Lemo-Opuscar).
 * Replays cleanly from t=0 if a frame scrubber seeks backward, and steps at a fixed sub-frame dt forward.
 *
 * Usage:
 *   import RAPIER from 'rapier';
 *   import { createDeterministicRapierWorld } from './vendor/presets/rapier-deterministic.mjs';
 *   await RAPIER.init();
 *   const phys = createDeterministicRapierWorld(RAPIER, {
 *     gravity: { x: 0, y: -9.81, z: 0 },
 *     fps: 30,
 *     substeps: 2,
 *     buildScene(world, RAPIER) { ... return [{ body, mesh }]; }
 *   });
 *   // Inside window.render(t):
 *   phys.seekTo(t);
 */
export function createDeterministicRapierWorld(RAPIER, {
  gravity = { x: 0, y: -9.81, z: 0 },
  fps = 30,
  substeps = 2,
  buildScene,
} = {}) {
  const dt = 1 / (fps * substeps);
  let world = null;
  let bindings = [];
  let simStep = 0;

  function syncMeshes() {
    for (const item of bindings) {
      if (!item || !item.body || !item.mesh) continue;
      const p = item.body.translation();
      const q = item.body.rotation();
      item.mesh.position.set(p.x, p.y, p.z);
      item.mesh.quaternion.set(q.x, q.y, q.z, q.w);
    }
  }

  function reset() {
    if (world) {
      try { world.free(); } catch {}
    }
    world = new RAPIER.World(gravity);
    world.timestep = dt;
    simStep = 0;
    bindings = typeof buildScene === 'function' ? (buildScene(world, RAPIER) || []) : [];
    syncMeshes();
  }

  reset();

  return {
    get world() { return world; },
    get bindings() { return bindings; },
    reset,
    seekTo(targetTimeSec) {
      const targetStep = Math.max(0, Math.round(targetTimeSec * fps * substeps));
      if (targetStep < simStep) reset();
      while (simStep < targetStep) {
        world.step();
        simStep++;
      }
      syncMeshes();
    },
    dispose() {
      if (world) {
        try { world.free(); } catch {}
        world = null;
      }
    },
  };
}
