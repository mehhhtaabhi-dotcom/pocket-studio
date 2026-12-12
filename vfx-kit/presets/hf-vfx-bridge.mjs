import * as THREE from 'three';
import { EffectComposer, RenderPass, EffectPass, BloomEffect, ToneMappingEffect, ToneMappingMode } from 'postprocessing';

export function createTurnipComposer(renderer, scene, camera, {
  bloomIntensity = 0.55,
  bloomThreshold = 1.15,
  bloomRadius = 0.65,
  extraPasses = [],
} = {}) {
  const composer = new EffectComposer(renderer, {
    frameBufferType: THREE.HalfFloatType,
    multisampling: 0,
  });
  composer.addPass(new RenderPass(scene, camera));
  for (const pass of extraPasses) composer.addPass(pass);

  const bloom = new BloomEffect({
    mipmapBlur: true,
    luminanceThreshold: bloomThreshold,
    intensity: bloomIntensity,
    radius: bloomRadius,
  });
  const tone = new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC });
  composer.addPass(new EffectPass(camera, bloom, tone));
  return { composer, bloom };
}

export function createDeterministicQuarksStepper(batchedRenderer, systems, {
  fps = 30,
  prewarmSeconds = 1.5,
} = {}) {
  const dt = 1 / fps;
  let simTime = 0;

  const resetAndPrewarm = () => {
    for (const sys of systems) sys.restart();
    const preSteps = Math.round(prewarmSeconds * fps);
    for (let i = 0; i < preSteps; i++) batchedRenderer.update(dt);
    simTime = 0;
  };

  resetAndPrewarm();

  return function seekTo(targetTime) {
    if (targetTime < simTime - 1e-4) resetAndPrewarm();
    const steps = Math.max(0, Math.round((targetTime - simTime) * fps));
    for (let i = 0; i < steps; i++) {
      batchedRenderer.update(dt);
      simTime += dt;
    }
  };
}
