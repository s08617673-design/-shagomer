import * as THREE from "three";
import { makeGlowTexture, rng } from "./world";

export type CarRig = {
  root: THREE.Group; // placed on the ring
  body: THREE.Group; // bob / roll
  pivots: THREE.Group[]; // wheel pivots
  dust: THREE.Points;
  dustMat: THREE.ShaderMaterial;
  update: (timeSec: number, speed: number, frame: number) => void;
};

export type CarOptions = {
  length: number;
  paintNames: string[];
  paint: { color: string; metalness: number; roughness: number };
  livery?: boolean;
  head: [number, number, number]; // one headlight position (x mirrored)
  tail: [number, number, number];
  headColor?: string;
  seed: number;
};

let glowWhite: THREE.Texture | null = null;
let glowRed: THREE.Texture | null = null;

const applyLivery = (mat: THREE.MeshPhysicalMaterial) => {
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec3 carPos; attribute vec3 carNrm; varying vec3 vCarPos; varying vec3 vCarNrm;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvCarPos = carPos; vCarNrm = carNrm;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vCarPos; varying vec3 vCarNrm;")
      .replace(
        "#include <color_fragment>",
        /* glsl */ `#include <color_fragment>
        {
          // BMW M tricolour: three diagonal bands on the flanks
          float side = smoothstep(0.45, 0.75, abs(normalize(vCarNrm).x));
          vec2 A = vec2(-1.95, 0.98);
          vec2 dir = normalize(vec2(2.85, -0.74));
          vec2 nrm = vec2(-dir.y, dir.x);
          vec2 pz = vec2(vCarPos.z, vCarPos.y) - A;
          float along = dot(pz, dir);
          float n = dot(pz, nrm);
          float w = mix(1.0, 0.5, clamp(along/2.9, 0.0, 1.0));
          float m = side * smoothstep(-0.05, 0.1, along) * smoothstep(2.95, 2.7, along);
          float hw = 0.105*w;
          vec3 cLight = vec3(0.02, 0.30, 0.78);
          vec3 cDark = vec3(0.012, 0.03, 0.26);
          vec3 cRed = vec3(0.72, 0.012, 0.02);
          float aa = 0.012;
          float b1 = smoothstep(hw-aa, hw+aa, n) * (1.0 - smoothstep(3.0*hw-aa, 3.0*hw+aa, n));
          float b2 = smoothstep(-hw-aa, -hw+aa, n) * (1.0 - smoothstep(hw-aa, hw+aa, n));
          float b3 = smoothstep(-3.0*hw-aa, -3.0*hw+aa, n) * (1.0 - smoothstep(-hw-aa, -hw+aa, n));
          vec3 sc = cLight*b1 + cDark*b2 + cRed*b3;
          float sm = clamp(b1+b2+b3, 0.0, 1.0) * m;
          diffuseColor.rgb = mix(diffuseColor.rgb, sc, sm);
        }`,
      );
  };
  mat.customProgramCacheKey = () => "m-livery";
  mat.needsUpdate = true;
};

export const buildCar = (source: THREE.Object3D, o: CarOptions): CarRig => {
  if (!glowWhite) {
    glowWhite = makeGlowTexture([
      [0, "rgba(255,255,255,1)"],
      [0.08, "rgba(255,250,240,0.95)"],
      [0.25, "rgba(255,240,215,0.35)"],
      [0.55, "rgba(255,225,190,0.08)"],
      [1, "rgba(255,220,180,0)"],
    ]);
    glowRed = makeGlowTexture([
      [0, "rgba(255,120,90,1)"],
      [0.12, "rgba(255,40,25,0.8)"],
      [0.4, "rgba(255,20,10,0.22)"],
      [1, "rgba(255,0,0,0)"],
    ]);
  }
  const model = source.clone(true);
  const root = new THREE.Group();
  const body = new THREE.Group();
  const norm = new THREE.Group();
  root.add(body);
  body.add(norm);
  norm.add(model);
  root.updateMatrixWorld(true);

  // normalise: length along Z, wheels on y=0, centred
  let box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  const s = o.length / size.z;
  norm.scale.setScalar(s);
  root.updateMatrixWorld(true);
  box = new THREE.Box3().setFromObject(model);
  const c = box.getCenter(new THREE.Vector3());
  norm.position.set(-c.x, -box.min.y, -c.z);
  root.updateMatrixWorld(true);

  // materials
  const paintMats = new Set<THREE.Material>();
  model.traverse((n) => {
    const mesh = n as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.renderOrder = 5;
    mesh.frustumCulled = false;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const m of mats) {
      const pm = m as THREE.MeshPhysicalMaterial;
      if (o.paintNames.includes(pm.name)) {
        paintMats.add(pm);
        if (o.livery) {
          // bake car-space position/normal so the livery is independent of mesh transforms
          const g = mesh.geometry;
          const p = g.attributes.position;
          const nn = g.attributes.normal;
          const cp = new Float32Array(p.count * 3);
          const cn = new Float32Array(p.count * 3);
          const v = new THREE.Vector3();
          const nm = new THREE.Matrix3().getNormalMatrix(mesh.matrixWorld);
          for (let i = 0; i < p.count; i++) {
            v.fromBufferAttribute(p, i).applyMatrix4(mesh.matrixWorld);
            cp[i * 3] = v.x; cp[i * 3 + 1] = v.y; cp[i * 3 + 2] = v.z;
            if (nn) {
              v.fromBufferAttribute(nn, i).applyMatrix3(nm).normalize();
              cn[i * 3] = v.x; cn[i * 3 + 1] = v.y; cn[i * 3 + 2] = v.z;
            }
          }
          g.setAttribute("carPos", new THREE.BufferAttribute(cp, 3));
          g.setAttribute("carNrm", new THREE.BufferAttribute(cn, 3));
        }
      }
    }
  });
  for (const m of paintMats) {
    const pm = m as THREE.MeshPhysicalMaterial;
    pm.color.set(o.paint.color);
    pm.metalness = o.paint.metalness;
    pm.roughness = o.paint.roughness;
    pm.clearcoat = 1;
    pm.clearcoatRoughness = 0.06;
    pm.envMapIntensity = 1.0;
    if (o.livery) applyLivery(pm);
    pm.needsUpdate = true;
  }

  // wheels: auto-detect wheel-shaped parts and give each a pivot on its axle
  const pivots: THREE.Group[] = [];
  const candidates: THREE.Object3D[] = [];
  const visit = (n: THREE.Object3D, depth: number) => {
    if (depth > 6) return;
    const b = new THREE.Box3().setFromObject(n);
    if (b.isEmpty()) return;
    const sz = b.getSize(new THREE.Vector3());
    const ce = b.getCenter(new THREE.Vector3());
    const round = Math.abs(sz.y - sz.z) / Math.max(sz.y, sz.z) < 0.12;
    const isWheel = round && sz.y > 0.3 && sz.y < 0.85 && sz.x < 0.48 && Math.abs(ce.x) > 0.55 && ce.y < 0.6 && !/brake$|caliper|Brake\d*$/i.test(n.name);
    if (isWheel) {
      candidates.push(n);
      return;
    }
    if (sz.z > 1.2 || sz.x > 1.0) for (const ch of [...n.children]) visit(ch, depth + 1);
  };
  visit(model, 0);
  for (const n of candidates) {
    const b = new THREE.Box3().setFromObject(n);
    const ce = b.getCenter(new THREE.Vector3());
    const pivot = new THREE.Group();
    pivot.position.copy(ce);
    body.add(pivot);
    pivot.updateMatrixWorld(true);
    pivot.attach(n);
    pivots.push(pivot);
  }

  // lights
  const mkSprite = (tex: THREE.Texture, pos: [number, number, number], scale: number, opacity: number) => {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity, toneMapped: false }));
    sp.position.set(...pos);
    sp.scale.setScalar(scale);
    sp.renderOrder = 8;
    sp.userData.glow = true;
    body.add(sp);
    return sp;
  };
  for (const sx of [-1, 1]) {
    mkSprite(glowWhite!, [o.head[0] * sx, o.head[1], o.head[2]], 0.85, 0.9);
    mkSprite(glowWhite!, [o.head[0] * sx, o.head[1], o.head[2]], 3.0, 0.1);
    mkSprite(glowRed!, [o.tail[0] * sx, o.tail[1], o.tail[2]], 1.2, 0.8);
  }

  // dust kicked up by the rear wheels
  const N = 520;
  const rand = rng(o.seed);
  const seeds = new Float32Array(N * 4);
  const side = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    seeds[i * 4] = rand();
    seeds[i * 4 + 1] = rand();
    seeds[i * 4 + 2] = rand();
    seeds[i * 4 + 3] = rand();
    side[i] = i % 2 === 0 ? -1 : 1;
  }
  const dg = new THREE.BufferGeometry();
  dg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 3), 3));
  dg.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 4));
  dg.setAttribute("aSide", new THREE.BufferAttribute(side, 1));
  const dustMat = new THREE.ShaderMaterial({
    uniforms: {
      uT: { value: 0 },
      uSpeed: { value: 60 },
      uPx: { value: 1000 }, // projection scale in px
      uScale: { value: 1 },
      uTrack: { value: o.tail[0] * 1.25 },
      uLen: { value: 1 },
      uSize: { value: 1 },
    },
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      attribute vec4 aSeed; attribute float aSide;
      uniform float uT; uniform float uSpeed; uniform float uPx; uniform float uScale; uniform float uTrack; uniform float uLen; uniform float uSize;
      varying float vA;
      void main(){
        float life = (0.35 + aSeed.x*0.75) * uLen;
        float age = fract(uT/life + aSeed.y);
        float t = age*life;
        vec3 p;
        p.x = aSide*uTrack + (aSeed.z-0.5)*0.5 + (aSeed.z-0.5)*t*3.2*uLen;
        p.y = 0.06 + (0.15 + aSeed.w*1.3)*sqrt(age)*0.9*uLen;
        p.z = -1.25 - (aSeed.w*0.5) - uSpeed*0.42*t;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        float sz = (0.22 + 2.1*age*uLen) * uScale * uSize;
        gl_PointSize = clamp(sz * uPx / max(-mv.z, 0.01), 0.0, 420.0);
        vA = pow(1.0-age, 1.6) * smoothstep(0.0, 0.06, age) * (0.16 + 0.16*aSeed.x);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      varying float vA;
      void main(){
        vec2 d = gl_PointCoord - 0.5;
        float r = length(d)*2.0;
        float a = smoothstep(1.0, 0.0, r);
        gl_FragColor = vec4(vec3(0.80,0.62,0.44), a*a*vA);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const dust = new THREE.Points(dg, dustMat);
  dust.frustumCulled = false;
  dust.renderOrder = 6;
  root.add(dust);

  const update = (timeSec: number, speed: number, frame: number) => {
    for (const p of pivots) p.rotation.x = frame * 0.47;
    // tiny suspension life
    body.position.y = Math.sin(timeSec * 9.0 + o.seed) * 0.006;
    body.rotation.z = Math.sin(timeSec * 2.1 + o.seed * 1.7) * 0.006;
    body.rotation.x = Math.sin(timeSec * 3.3 + o.seed) * 0.003;
    dustMat.uniforms.uT.value = timeSec;
    dustMat.uniforms.uSpeed.value = speed;
  };

  return { root, body, pivots, dust, dustMat, update };
};
