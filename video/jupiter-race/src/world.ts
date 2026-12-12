import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// ---------- World constants ----------
export const RJ = 100; // Jupiter radius
export const RING_IN = 128;
export const RING_OUT = 232;
export const LANE = 176; // racing line radius
export const SUN = new THREE.Vector3(0.74, 0.3, 0.6).normalize();

// Deterministic PRNG
export const rng = (seed: number) => {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const NOISE = /* glsl */ `
float hash31(vec3 p){ p = fract(p*0.1031); p += dot(p, p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float hash21(vec2 p){ vec3 p3 = fract(vec3(p.xyx)*0.1031); p3 += dot(p3, p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
float hash11(float p){ p = fract(p*0.1031); p *= p+33.33; p *= p+p; return fract(p); }
float vnoise(vec3 p){
  vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(mix(hash31(i),hash31(i+vec3(1,0,0)),f.x), mix(hash31(i+vec3(0,1,0)),hash31(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash31(i+vec3(0,0,1)),hash31(i+vec3(1,0,1)),f.x), mix(hash31(i+vec3(0,1,1)),hash31(i+vec3(1,1,1)),f.x),f.y),f.z);
}
float vnoise2(vec2 p){
  vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash21(i),hash21(i+vec2(1,0)),f.x), mix(hash21(i+vec2(0,1)),hash21(i+vec2(1,1)),f.x), f.y);
}
float vnoise1(float x){ float i=floor(x), f=fract(x); f=f*f*(3.-2.*f); return mix(hash11(i),hash11(i+1.),f); }
float fbm(vec3 p){ float a=0.5,s=0.; for(int i=0;i<5;i++){ s+=a*vnoise(p); p=p*2.03+vec3(17.1,3.7,9.2); a*=0.5;} return s; }
float fbm1(float x){ float a=0.5,s=0.; for(int i=0;i<4;i++){ s+=a*vnoise1(x); x=x*2.17+19.3; a*=0.5;} return s; }
`;

// ---------- Jupiter ----------
const BAND_STOPS: [number, string][] = [
  [-90, "#5f5b59"], [-72, "#7c7268"], [-60, "#9d8d7b"], [-52, "#8a745f"], [-45, "#cbbba0"],
  [-39, "#b3967a"], [-34, "#956f52"], [-30, "#e0d2b6"], [-25, "#e6d9bc"], [-21, "#b3774d"],
  [-15, "#a06541"], [-10, "#bd885c"], [-7, "#ead9b6"], [0, "#f1e5c9"], [3, "#e2cfac"],
  [7, "#e9dbbb"], [9.5, "#a6603a"], [15, "#985634"], [19, "#c39468"], [22, "#e5d7b9"],
  [27, "#d8c5a2"], [30.5, "#a78263"], [34, "#d5c4a5"], [40, "#b7a285"], [46, "#c7b699"],
  [52, "#9d8d7a"], [60, "#8c8073"], [72, "#77706a"], [90, "#625f5d"],
];

const makeBandTexture = () => {
  const N = 1024;
  const data = new Uint8Array(N * 4);
  const cols = BAND_STOPS.map(([lat, hex]) => ({ lat, c: new THREE.Color(hex) }));
  for (let i = 0; i < N; i++) {
    const lat = (i / (N - 1)) * 180 - 90;
    let k = 0;
    while (k < cols.length - 2 && lat > cols[k + 1].lat) k++;
    const a = cols[k];
    const b = cols[k + 1];
    let t = THREE.MathUtils.clamp((lat - a.lat) / (b.lat - a.lat), 0, 1);
    t = t * t * (3 - 2 * t);
    // THREE.Color parses hex into linear working space; convert back to sRGB bytes
    const c = a.c.clone().lerp(b.c, t).convertLinearToSRGB();
    data[i * 4] = Math.round(c.r * 255);
    data[i * 4 + 1] = Math.round(c.g * 255);
    data[i * 4 + 2] = Math.round(c.b * 255);
    data[i * 4 + 3] = 255;
  }
  const tex = new THREE.DataTexture(data, 1, N, THREE.RGBAFormat);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
};

const RING_DENSITY_GLSL = /* glsl */ `
// Shared large-scale ring profile (used for the ring itself and its shadow on the planet)
float ringProfile(float r){
  float t = (r - ${RING_IN.toFixed(1)}) / ${(RING_OUT - RING_IN).toFixed(1)};
  float edge = smoothstep(0.0, 0.05, t) * smoothstep(1.0, 0.86, t);
  float big = fbm1(r*0.16 + 3.0);
  // main ring between ~150 and ~205, faint halo inside, gossamer outside
  float main = smoothstep(148.0, 155.0, r) * (1.0 - smoothstep(203.0, 206.5, r));
  float d = mix(0.10, 0.42 + 0.75*big, main);
  // bright sharp outer rim of the main ring
  d += 0.35 * smoothstep(198.0, 203.5, r) * (1.0 - smoothstep(203.5, 206.5, r));
  // narrow divisions
  d *= 1.0 - 0.9*(1.0 - smoothstep(0.35, 1.3, abs(r-163.5)));
  d *= 1.0 - 0.8*(1.0 - smoothstep(0.25, 0.9, abs(r-189.0)));
  d *= 1.0 - 0.7*(1.0 - smoothstep(0.2, 0.7, abs(r-195.5)));
  return clamp(d, 0.0, 1.0) * edge;
}
`;

export const createJupiter = () => {
  const group = new THREE.Group();
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uSun: { value: SUN.clone() },
      uBands: { value: makeBandTexture() },
      uSpot: { value: 2.2 }, // longitude of the Great Red Spot (planet frame)
    },
    vertexShader: /* glsl */ `
      varying vec3 vPos; varying vec3 vWN; varying vec3 vWP;
      void main(){
        vPos = position;
        vec4 wp = modelMatrix * vec4(position,1.0);
        vWP = wp.xyz;
        vWN = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */ `
      precision highp float;
      uniform vec3 uSun; uniform sampler2D uBands; uniform float uSpot;
      varying vec3 vPos; varying vec3 vWN; varying vec3 vWP;
      ${NOISE}
      ${RING_DENSITY_GLSL}
      void main(){
        vec3 p = normalize(vPos);
        float lat = asin(clamp(p.y,-1.,1.));
        float lon = atan(p.z, p.x);
        float cl = cos(lat);

        // turbulence stretched along longitude (zonal flow)
        vec3 q = vec3(p.x*3.2, p.y*13.0, p.z*3.2);
        float w1 = fbm(q);
        float w2 = fbm(q*2.4 + vec3(5.2, w1*2.2, 1.3));
        float w3 = fbm(vec3(p.x*11.0, p.y*46.0, p.z*11.0) + w2*2.5);
        float shear = ((w2-0.5)*0.066 + (w1-0.5)*0.040 + (w3-0.5)*0.016) * (0.35 + 0.65*cl);

        // Great Red Spot
        float lat0 = 0.385;
        float dl = lon - uSpot; dl = atan(sin(dl), cos(dl));
        vec2 e = vec2(dl*cl/0.25, (lat-lat0)/0.105);
        float er = length(e);
        // bands bend around the spot
        float bend = exp(-er*er*0.55) * 0.030 * sign(e.y) * smoothstep(0.75,1.3,er);

        float v = clamp(lat/3.14159265 + 0.5 + shear + bend, 0.0, 1.0);
        vec3 col = texture2D(uBands, vec2(0.5, v)).rgb;

        // fine streaky detail
        float d1 = fbm(vec3(p.x*7.0, p.y*70.0, p.z*7.0) + w2*3.0);
        float d2 = vnoise(vec3(p.x*26.0, p.y*210.0, p.z*26.0) + w3*4.0);
        col *= 0.74 + 0.40*d1 + 0.14*d2;
        col = mix(vec3(dot(col, vec3(0.3,0.59,0.11))), col, 1.45);
        col = max(col, 0.0);
        // festoons / darker eddies inside belts
        float eddy = smoothstep(0.58, 0.8, fbm(vec3(p.x*9.0, p.y*24.0, p.z*9.0) + vec3(w1*3.0)));
        col = mix(col, col*vec3(0.62,0.58,0.6), eddy*0.45);

        // spot body with swirl
        float ang = atan(e.y, e.x) + (1.0-clamp(er,0.,1.))*4.0;
        float sw = fbm(vec3(cos(ang)*2.0, sin(ang)*2.0, er*5.0) + 7.0);
        vec3 spotCol = mix(vec3(0.33,0.08,0.035), vec3(0.52,0.18,0.09), sw);
        float spotMask = smoothstep(1.0, 0.72, er);
        float collar = smoothstep(1.35, 1.02, er) - spotMask;
        col = mix(col, vec3(0.90,0.80,0.64), clamp(collar,0.,1.)*0.14);
        col = mix(col, spotCol, spotMask*0.92);

        // polar haze
        col = mix(col, vec3(0.36,0.38,0.42), smoothstep(1.05, 1.5, abs(lat))*0.55);

        // lighting
        vec3 N = normalize(vWN);
        vec3 V = normalize(cameraPosition - vWP);
        float ndl = dot(N, uSun);
        float lit = smoothstep(-0.10, 0.28, ndl) * pow(clamp(ndl*0.92+0.08, 0.0, 1.0), 0.72);
        float mu = clamp(dot(N,V), 0.0, 1.0);
        float limb = mix(0.42, 1.0, pow(mu, 0.45));

        // ring shadow on the cloud tops
        float s = -vWP.y / uSun.y;
        float rs = 0.0;
        if (s > 0.0) { vec3 hit = vWP + uSun*s; rs = ringProfile(length(hit.xz)); }
        lit *= 1.0 - 0.62*rs;

        vec3 c = col * lit * limb * 0.74;
        // terminator warmth + faint night-side glow
        c += col * vec3(0.9,0.45,0.25) * smoothstep(-0.12,0.05,ndl)*(1.0-smoothstep(0.05,0.3,ndl)) * 0.05;
        c += vec3(0.010,0.012,0.018) * limb;
        // atmospheric rim on the lit limb
        float rim = pow(1.0-mu, 3.0) * smoothstep(-0.05, 0.4, ndl);
        c += vec3(0.95,0.66,0.42) * rim * 0.22;

        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const planet = new THREE.Mesh(new THREE.SphereGeometry(RJ, 192, 128), mat);
  // slight oblateness like the real thing
  planet.scale.set(1, 0.955, 1);
  group.add(planet);

  // atmosphere halo
  const halo = new THREE.Mesh(
    new THREE.SphereGeometry(RJ * 1.035, 96, 64),
    new THREE.ShaderMaterial({
      uniforms: { uSun: { value: SUN.clone() } },
      transparent: true,
      depthWrite: false,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        varying vec3 vWN; varying vec3 vWP;
        void main(){ vec4 wp = modelMatrix*vec4(position,1.0); vWP = wp.xyz; vWN = normalize(mat3(modelMatrix)*normal); gl_Position = projectionMatrix*viewMatrix*wp; }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uSun; varying vec3 vWN; varying vec3 vWP;
        void main(){
          vec3 N = normalize(vWN); vec3 V = normalize(cameraPosition - vWP);
          float f = pow(clamp(dot(-N, V), 0.0, 1.0), 2.2);
          float lit = smoothstep(-0.25, 0.5, dot(N, uSun));
          gl_FragColor = vec4(vec3(1.0,0.66,0.40) * f * lit * 0.38, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }),
  );
  halo.scale.set(1, 0.955, 1);
  halo.renderOrder = -5;
  group.add(halo);
  return { group, planet, mat };
};

// ---------- Ring ----------
export const createRing = () => {
  const geo = new THREE.RingGeometry(RING_IN, RING_OUT, 720, 8);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uSun: { value: SUN.clone() },
      uBeamA: { value: new THREE.Vector4(0, 0, 0, 0) }, // xz = position, zw = forward dir (per car)
      uBeamB: { value: new THREE.Vector4(0, 0, 0, 0) },
      uBeamScale: { value: 1 },
      uShadowA: { value: new THREE.Vector4(0, 0, 0, 1) }, // car footprint: xz centre, zw forward
      uShadowB: { value: new THREE.Vector4(0, 0, 0, 1) },
      uTrailA: { value: new THREE.Vector4(0, 0, 0, 0) }, // r, theta, half-width, strength
      uTrailB: { value: new THREE.Vector4(0, 0, 0, 0) },
    },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      varying vec3 vW;
      void main(){ vec4 wp = modelMatrix*vec4(position,1.0); vW = wp.xyz; gl_Position = projectionMatrix*viewMatrix*wp; }`,
    fragmentShader: /* glsl */ `
      precision highp float;
      uniform vec3 uSun; uniform vec4 uBeamA; uniform vec4 uBeamB; uniform float uBeamScale;
      uniform vec4 uShadowA; uniform vec4 uShadowB; uniform vec4 uTrailA; uniform vec4 uTrailB;
      varying vec3 vW;
      ${NOISE}
      ${RING_DENSITY_GLSL}
      // dust wake following the lane behind a car (wide shots)
      float trail(vec4 t, float r, float th){
        float lag = t.y - th; lag = atan(sin(lag), cos(lag));
        float a = smoothstep(0.0, 0.03, lag) * pow(clamp(1.0 - lag/0.75, 0.0, 1.0), 2.2);
        float w = t.z * (0.55 + lag*2.2);
        float x = (r - t.x)/w;
        return a * exp(-x*x) * t.w;
      }
      float beam(vec4 b, vec2 p){
        vec2 f = b.zw; vec2 d = (p - b.xy) / uBeamScale;
        float along = dot(d, f); float side = dot(d, vec2(-f.y, f.x));
        float a = smoothstep(1.6, 4.5, along) * exp(-max(along-3.0,0.0)*0.075);
        float w = 0.9 + along*0.20;
        return a * exp(-(side*side)/(w*w));
      }
      float carShadow(vec4 s, vec2 p){
        vec2 f = s.zw; vec2 d = (p - s.xy) / uBeamScale;
        // sun-projected offset
        d += normalize(uSun.xz) * 0.35;
        float along = dot(d, f); float side = dot(d, vec2(-f.y, f.x));
        float q = length(vec2(along/2.75, side/1.25));
        return 1.0 - 0.8*(1.0 - smoothstep(0.55, 1.15, q));
      }
      void main(){
        float r = length(vW.xz);
        float th = atan(vW.z, vW.x);
        float fw = fwidth(r) + 1e-5;
        float arc = th * ${LANE.toFixed(1)};

        float dens = ringProfile(r);
        float aMid = 1.0 - smoothstep(0.6, 2.4, fw);
        float aFine = 1.0 - smoothstep(0.06, 0.3, fw);
        float aFiner = 1.0 - smoothstep(0.009, 0.04, fw);
        float mid = fbm1(r*0.95 + 11.0);
        float fine = vnoise1(r*6.5 + 5.0);
        float finer = vnoise1(r*29.0 + 2.0);
        float tex = (1.0 + aMid*(mid-0.5)*1.5) * (1.0 + aFine*(fine-0.5)*1.0) * (1.0 + aFiner*(finer-0.5)*0.55);
        // grains, streaked along the direction of travel
        float g = vnoise2(vec2(r*4.5, arc*0.22)) * 0.6 + vnoise2(vec2(r*13.0, arc*0.55)) * 0.4;
        float aG = 1.0 - smoothstep(0.02, 0.14, fw);
        tex *= 1.0 + aG*(g-0.5)*0.85;
        // icy glints
        vec2 cell = vec2(r*2.6, arc*0.18);
        float sp = hash21(floor(cell));
        vec2 cf = fract(cell)-0.5;
        float glint = step(0.955, sp) * smoothstep(0.42, 0.0, length(cf*vec2(1.0,0.35))) * aG;

        float d = clamp(dens*tex, 0.0, 1.4);
        vec3 V = normalize(cameraPosition - vW);
        float graze = 1.0 / max(abs(V.y), 0.22);
        float alpha = 1.0 - pow(1.0 - clamp(d*1.15, 0.0, 0.985), graze);

        // colour: dusty gold to pale ice
        float hueN = fbm1(r*0.045 + 40.0);
        vec3 cDust = vec3(0.30,0.17,0.10);
        vec3 cGold = vec3(0.78,0.52,0.30);
        vec3 cIce  = vec3(0.80,0.70,0.60);
        vec3 col = mix(cDust, mix(cGold, cIce, smoothstep(0.42,0.78,hueN)), clamp(d*0.95,0.0,1.0));
        col += vec3(1.0,0.93,0.82) * glint * 0.7;

        // planet shadow
        float dS = dot(vW, uSun);
        float perp = length(vW - dS*uSun);
        float sh = dS < 0.0 ? smoothstep(${(RJ * 0.975).toFixed(1)}, ${(RJ * 1.03).toFixed(1)}, perp) : 1.0;
        // forward scattering when looking towards the sun
        float fs = pow(clamp(dot(-V, uSun)*0.5+0.5, 0.0, 1.0), 6.0);
        float light = (0.05 + 0.95*sh) * (0.92 + 0.9*fs);
        light *= carShadow(uShadowA, vW.xz) * carShadow(uShadowB, vW.xz);
        vec3 c = col * light * 0.56;
        // planet-shine in the shadow
        c += col * vec3(0.9,0.6,0.4) * 0.035;

        float tr = trail(uTrailA, r, th) + trail(uTrailB, r, th);
        float trn = 0.55 + 0.9*vnoise2(vec2(r*0.9, arc*0.12));
        c += vec3(1.0,0.86,0.66) * tr * trn * (0.25 + 0.75*sh) * 1.1;
        alpha = clamp(alpha + tr*0.35, 0.0, 1.0);

        // headlight pools
        float bm = beam(uBeamA, vW.xz) + beam(uBeamB, vW.xz);
        c += vec3(1.0,0.95,0.86) * bm * (0.2 + 0.9*d) * 0.9;
        alpha = clamp(alpha + bm*0.25, 0.0, 1.0);

        gl_FragColor = vec4(c, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = 1;
  return { mesh, mat };
};

// ---------- Stars ----------
export const createStars = () => {
  const group = new THREE.Group();
  const rand = rng(1234);
  const tiers = [
    { n: 5200, size: 1.5, b: 0.55 },
    { n: 1500, size: 2.3, b: 0.8 },
    { n: 260, size: 3.6, b: 1.0 },
  ];
  for (const t of tiers) {
    const pos = new Float32Array(t.n * 3);
    const col = new Float32Array(t.n * 3);
    for (let i = 0; i < t.n; i++) {
      const u = rand() * 2 - 1;
      const a = rand() * Math.PI * 2;
      const s = Math.sqrt(1 - u * u);
      const R = 9000;
      pos[i * 3] = Math.cos(a) * s * R;
      pos[i * 3 + 1] = u * R;
      pos[i * 3 + 2] = Math.sin(a) * s * R;
      const k = rand();
      const b = t.b * (0.45 + 0.55 * rand());
      const c = k < 0.2 ? [1.0, 0.82, 0.66] : k < 0.4 ? [0.75, 0.84, 1.0] : [1, 1, 1];
      col[i * 3] = c[0] * b;
      col[i * 3 + 1] = c[1] * b;
      col[i * 3 + 2] = c[2] * b;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const m = new THREE.PointsMaterial({ size: t.size, sizeAttenuation: false, vertexColors: true, depthWrite: false, toneMapped: false });
    const p = new THREE.Points(g, m);
    p.renderOrder = -10;
    p.frustumCulled = false;
    group.add(p);
  }
  return group;
};

// ---------- Moons ----------
export const createMoons = () => {
  const g = new THREE.Group();
  const mk = (r: number, color: string, pos: [number, number, number]) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), new THREE.MeshStandardMaterial({ color, roughness: 0.95, metalness: 0 }));
    m.position.set(...pos);
    g.add(m);
  };
  mk(7.5, "#d9c27a", [430, 36, -150]); // Io
  mk(6.2, "#cfc7b8", [-520, -22, 310]); // Europa
  mk(10, "#8f8577", [-300, 60, -760]); // Ganymede
  return g;
};

// ---------- Ice / rock debris sitting in the ring ----------
const rockGeometry = (detail: number, amp: number) => {
  let geo: THREE.BufferGeometry = new THREE.IcosahedronGeometry(1, detail);
  geo.deleteAttribute("normal");
  geo.deleteAttribute("uv");
  geo = mergeVertices(geo, 1e-4);
  const p = geo.attributes.position;
  const v = new THREE.Vector3();
  const n3 = (x: number, y: number, z: number) => {
    const h = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453;
    return h - Math.floor(h);
  };
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    // low-frequency lumps so shared vertices move together
    const f = 1 + amp * (Math.sin(v.x * 2.3 + 1.7) * Math.cos(v.y * 2.9 + 0.3) + 0.6 * Math.sin(v.z * 4.1 + v.x * 3.3) + 0.35 * (n3(Math.round(v.x * 40), Math.round(v.y * 40), Math.round(v.z * 40)) - 0.5));
    v.multiplyScalar(f);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
};

export const createDebris = () => {
  const group = new THREE.Group();
  const rand = rng(77);
  const m = new THREE.Matrix4();
  const e = new THREE.Euler();
  const pos = new THREE.Vector3();
  const c = new THREE.Color();
  const X = new THREE.Vector3();
  const Y = new THREE.Vector3();
  const Z = new THREE.Vector3();
  const build = (N: number, geo: THREE.BufferGeometry, flat: boolean, sizeFn: () => number, lift: number, clearIn: number, clearOut: number) => {
    const mat = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.82, metalness: 0.05, flatShading: flat });
    const mesh = new THREE.InstancedMesh(geo, mat, N);
    for (let i = 0; i < N; i++) {
      // keep the racing lanes and the camera paths clear: debris only frames the track
      let r = LANE - 30 + rand() * 60;
      const off = r - LANE;
      if (off > -clearIn && off < clearOut) r = off < (clearOut - clearIn) / 2 ? LANE - clearIn - rand() * 14 : LANE + clearOut + rand() * 10;
      const th = rand() * Math.PI * 2;
      const size = sizeFn();
      const y = (rand() - 0.5) * lift + size * 0.25;
      pos.set(Math.cos(th) * r, y, Math.sin(th) * r);
      // long axis along the direction of travel, so passing chunks read as motion-streaked
      const tilt = (rand() - 0.5) * 0.5;
      Z.set(-Math.sin(th), tilt * 0.3, Math.cos(th)).normalize();
      e.set(rand() * 6.28, rand() * 6.28, rand() * 6.28);
      X.set(1, 0, 0).applyEuler(e);
      Y.crossVectors(Z, X).normalize();
      X.crossVectors(Y, Z).normalize();
      const stretch = 2.2 + rand() * 1.6;
      X.multiplyScalar(size * (0.75 + rand() * 0.5));
      Y.multiplyScalar(size * (0.6 + rand() * 0.45));
      Z.multiplyScalar(size * stretch);
      m.makeBasis(X, Y, Z);
      m.setPosition(pos);
      mesh.setMatrixAt(i, m);
      const ice = rand();
      c.setRGB(0.20 + ice * 0.22, 0.155 + ice * 0.215, 0.12 + ice * 0.22);
      mesh.setColorAt(i, c);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.frustumCulled = false;
    group.add(mesh);
  };
  build(7000, rockGeometry(1, 0.16), true, () => 0.04 + rand() * 0.14, 0.2, 8.5, 16);
  build(300, rockGeometry(2, 0.2), false, () => 0.18 + rand() * 0.3, 1.2, 14, 20);
  return group;
};

// ---------- Soft round sprite texture ----------
export const makeGlowTexture = (stops: [number, string][]) => {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  for (const [o, col] of stops) g.addColorStop(o, col);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};
