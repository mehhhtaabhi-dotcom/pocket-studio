import * as THREE from 'three';

/** Deterministic Mulberry32 PRNG for repeatable starfields, debris, and particle layouts. */
export function createSeededRandom(seed = 1337) {
  let a = seed >>> 0;
  return function rand() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Physically motivated Kelvin (1000 K - 40000 K) to linear RGB approximation (Tanner Helland curve).
 * Returns THREE.Color in linear working space for stars, accretion disks, and supernovae.
 */
export function kelvinToColor(kelvin, target = new THREE.Color()) {
  const temp = Math.max(1000, Math.min(40000, kelvin)) / 100;
  let r, g, b;

  if (temp <= 66) {
    r = 255;
    g = 99.4708025861 * Math.log(temp) - 161.1195681661;
    b = temp <= 19 ? 0 : 138.5177312231 * Math.log(temp - 10) - 305.0447927307;
  } else {
    r = 329.698727446 * Math.pow(temp - 60, -0.1332047592);
    g = 288.1221695283 * Math.pow(temp - 60, -0.0755148492);
    b = 255;
  }

  target.setRGB(
    Math.max(0, Math.min(255, r)) / 255,
    Math.max(0, Math.min(255, g)) / 255,
    Math.max(0, Math.min(255, b)) / 255,
    THREE.SRGBColorSpace
  );
  return target;
}

/** Rigid Roche limit: d = R_primary * (2 * rho_primary / rho_secondary)^(1/3) */
export function rocheLimitRigid(primaryRadius, primaryDensity, secondaryDensity) {
  return primaryRadius * Math.cbrt((2 * primaryDensity) / Math.max(secondaryDensity, 1e-6));
}

/** Fluid Roche limit (stars, gas giants, rubble piles): d ≈ 2.44 * R_primary * (rho_p / rho_s)^(1/3) */
export function rocheLimitFluid(primaryRadius, primaryDensity, secondaryDensity) {
  return 2.44 * primaryRadius * Math.cbrt(primaryDensity / Math.max(secondaryDensity, 1e-6));
}

/**
 * Exact 2-body Keplerian orbit evaluator (Newton-Raphson solver for Kepler's Equation M = E - e*sin(E)).
 * Returns position in orbital plane tilted by inclination (radians) and ascending node Omega (radians).
 */
export function keplerPosition({
  semiMajorAxis = 10,
  eccentricity = 0.0,
  inclination = 0.0,
  ascendingNode = 0.0,
  argPeriapsis = 0.0,
  meanAnomaly = 0.0,
}, target = new THREE.Vector3()) {
  const e = Math.max(0, Math.min(0.99, eccentricity));
  let E = meanAnomaly;
  for (let i = 0; i < 6; i++) {
    E = E - (E - e * Math.sin(E) - meanAnomaly) / (1 - e * Math.cos(E));
  }
  const cosE = Math.cos(E);
  const sinE = Math.sin(E);
  const xOrb = semiMajorAxis * (cosE - e);
  const zOrb = semiMajorAxis * Math.sqrt(1 - e * e) * sinE;

  const cosO = Math.cos(ascendingNode), sinO = Math.sin(ascendingNode);
  const cosW = Math.cos(argPeriapsis), sinW = Math.sin(argPeriapsis);
  const cosI = Math.cos(inclination), sinI = Math.sin(inclination);

  const x1 = xOrb * cosW - zOrb * sinW;
  const z1 = xOrb * sinW + zOrb * cosW;

  const y2 = z1 * sinI;
  const z2 = z1 * cosI;

  return target.set(
    x1 * cosO - z2 * sinO,
    y2,
    x1 * sinO + z2 * cosO
  );
}

/**
 * Deterministic Velocity-Verlet N-body gravitational integrator with Plummer softening.
 * Supports seeking cleanly to any timeSec for HyperFrames deterministic rendering.
 */
export function createNBodySimulation(initialBodies, {
  G = 1.0,
  softening = 0.25,
  fixedDt = 1 / 120,
} = {}) {
  const cloneInitial = () => initialBodies.map((b) => ({
    mass: b.mass,
    x: b.pos[0], y: b.pos[1], z: b.pos[2],
    vx: b.vel[0], vy: b.vel[1], vz: b.vel[2],
    ax: 0, ay: 0, az: 0,
  }));

  let bodies = cloneInitial();
  let simTime = 0;
  const eps2 = softening * softening;

  function computeAccels() {
    const n = bodies.length;
    for (let i = 0; i < n; i++) {
      bodies[i].ax = 0;
      bodies[i].ay = 0;
      bodies[i].az = 0;
    }
    for (let i = 0; i < n; i++) {
      const bi = bodies[i];
      for (let j = i + 1; j < n; j++) {
        const bj = bodies[j];
        const dx = bj.x - bi.x;
        const dy = bj.y - bi.y;
        const dz = bj.z - bi.z;
        const r2 = dx * dx + dy * dy + dz * dz + eps2;
        const invR3 = G / (r2 * Math.sqrt(r2));
        const fx = dx * invR3;
        const fy = dy * invR3;
        const fz = dz * invR3;
        bi.ax += fx * bj.mass;
        bi.ay += fy * bj.mass;
        bi.az += fz * bj.mass;
        bj.ax -= fx * bi.mass;
        bj.ay -= fy * bi.mass;
        bj.az -= fz * bi.mass;
      }
    }
  }

  function reset() {
    bodies = cloneInitial();
    simTime = 0;
    computeAccels();
  }

  function step(dt) {
    const halfDt = 0.5 * dt;
    for (const b of bodies) {
      b.vx += b.ax * halfDt;
      b.vy += b.ay * halfDt;
      b.vz += b.az * halfDt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.z += b.vz * dt;
    }
    computeAccels();
    for (const b of bodies) {
      b.vx += b.ax * halfDt;
      b.vy += b.ay * halfDt;
      b.vz += b.az * halfDt;
    }
    simTime += dt;
  }

  reset();

  return {
    get bodies() { return bodies; },
    get time() { return simTime; },
    reset,
    seekTo(targetTime) {
      const t = Math.max(0, targetTime);
      if (t < simTime - 1e-6) reset();
      while (simTime + fixedDt <= t + 1e-9) {
        step(fixedDt);
      }
      return bodies;
    },
  };
}
