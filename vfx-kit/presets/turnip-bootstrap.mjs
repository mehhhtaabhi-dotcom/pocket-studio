import * as THREE from 'three';

/**
 * Turnip / Adreno 650 safe WebGL2 renderer factory for deterministic HyperFrames & Lemo-Opuscar renders.
 * Enforces preserveDrawingBuffer: true, antialias: false, ACESFilmicToneMapping, and capped pixelRatio.
 */
export function createTurnipRenderer({
  canvas = undefined,
  width = window.innerWidth || 1080,
  height = window.innerHeight || 1920,
  pixelRatio = 1,
  exposure = 1.0,
  alpha = false,
  toneMapping = THREE.ACESFilmicToneMapping,
} = {}) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: false,
    alpha,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: true,
    stencil: false,
  });
  renderer.setPixelRatio(Math.min(pixelRatio, 2));
  renderer.setSize(width, height, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = toneMapping;
  renderer.toneMappingExposure = exposure;
  return renderer;
}

/** Smoothstep easing helper */
export function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0 || 1e-6)));
  return t * t * (3 - 2 * t);
}

/** Smootherstep (quintic) easing helper for cinematic camera moves */
export function smootherstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0 || 1e-6)));
  return t * t * t * (t * (t * 6 - 15) + 10);
}

/**
 * Deterministic multi-keyframe camera rig for window.render(t).
 * Each keyframe: { t: seconds, pos: [x,y,z], target: [x,y,z], fov?: number, roll?: number }
 */
export function createCameraRig(camera, keyframes) {
  const sorted = [...keyframes].sort((a, b) => a.t - b.t);
  const vPosA = new THREE.Vector3();
  const vPosB = new THREE.Vector3();
  const vTgtA = new THREE.Vector3();
  const vTgtB = new THREE.Vector3();
  const vPos = new THREE.Vector3();
  const vTgt = new THREE.Vector3();

  return function evaluate(timeSec) {
    if (!sorted.length) return;
    if (timeSec <= sorted[0].t) {
      const k = sorted[0];
      camera.position.set(...k.pos);
      if (k.fov != null && camera.fov !== k.fov) {
        camera.fov = k.fov;
        camera.updateProjectionMatrix();
      }
      camera.lookAt(...k.target);
      if (k.roll) camera.rotation.z += k.roll;
      return;
    }
    const last = sorted[sorted.length - 1];
    if (timeSec >= last.t) {
      camera.position.set(...last.pos);
      if (last.fov != null && camera.fov !== last.fov) {
        camera.fov = last.fov;
        camera.updateProjectionMatrix();
      }
      camera.lookAt(...last.target);
      if (last.roll) camera.rotation.z += last.roll;
      return;
    }

    let i = 0;
    while (i < sorted.length - 2 && timeSec > sorted[i + 1].t) i++;
    const a = sorted[i];
    const b = sorted[i + 1];
    const u = smootherstep(a.t, b.t, timeSec);

    vPosA.set(...a.pos);
    vPosB.set(...b.pos);
    vTgtA.set(...a.target);
    vTgtB.set(...b.target);

    vPos.lerpVectors(vPosA, vPosB, u);
    vTgt.lerpVectors(vTgtA, vTgtB, u);
    camera.position.copy(vPos);

    if (a.fov != null || b.fov != null) {
      const fa = a.fov ?? camera.fov;
      const fb = b.fov ?? fa;
      const f = fa + (fb - fa) * u;
      if (Math.abs(camera.fov - f) > 1e-4) {
        camera.fov = f;
        camera.updateProjectionMatrix();
      }
    }

    camera.lookAt(vTgt);
    const ra = a.roll ?? 0;
    const rb = b.roll ?? 0;
    if (ra || rb) camera.rotation.z += ra + (rb - ra) * u;
  };
}
