/* Fútbol Premier: building blocks shared by the 3D world. */
import * as THREE from '../vendor/three-0.160.0.module.min.js';
export { THREE };

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
/** Fades in between a and b, holds, and fades out between c and d. */
export const band = (x, a, b, c, d) => smooth(a, b, x) * (1 - smooth(c, d, x));

/** A point around the ring. 0deg faces the headline wall (-z), 90deg faces the field (+x). */
export const around = (deg, r, y = 0) => {
  const a = THREE.MathUtils.degToRad(deg);
  return new THREE.Vector3(Math.sin(a) * r, y, -Math.cos(a) * r);
};

export function canvasTexture(w, h, draw, { srgb = true, aniso = 8 } = {}) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  return t;
}

/* ---------- The football: an exact truncated icosahedron ---------- */
const FACES = [];
{
  const phi = (1 + Math.sqrt(5)) / 2;
  const cyc = (a, b, c) => [[a, b, c], [b, c, a], [c, a, b]];
  const push = (v, d, pent) => { const l = Math.hypot(...v); FACES.push({ v: v.map(q => q / l / d * 2.3), pent }); };
  for (const s of [1, -1]) for (const t of [1, -1]) {
    cyc(0, s, t * phi).forEach(v => push(v, 2.32744, true));
    cyc(0, s * phi, t / phi).forEach(v => push(v, 2.26728, false));
    for (const u of [1, -1]) push([s, t, u], 2.26728, false);
  }
}
function seam(x, y, z) {
  let a = -9, b = -9, id = 0;
  for (let i = 0; i < 32; i++) {
    const v = FACES[i].v, k = x * v[0] + y * v[1] + z * v[2];
    if (k > a) { b = a; a = k; id = i; } else if (k > b) b = k;
  }
  return { edge: a - b, pent: FACES[id].pent };
}

export function makeBallParts(low) {
  const w = low ? 1024 : 1536, h = w / 2;
  const map = canvasTexture(w, h, g => {
    const im = g.createImageData(w, h);
    for (let j = 0; j < h; j++) {
      const th = (j + .5) / h * Math.PI, st = Math.sin(th), ct = Math.cos(th);
      for (let i = 0; i < w; i++) {
        const ph = (i + .5) / w * Math.PI * 2;
        const s = seam(-Math.cos(ph) * st, ct, Math.sin(ph) * st);
        const k = .42 + .58 * smooth(.004, .017, s.edge), p = (j * w + i) * 4, c = s.pent ? 19 : 246;
        im.data[p] = c * k; im.data[p + 1] = c * k; im.data[p + 2] = (c + (s.pent ? 3 : -2)) * k; im.data[p + 3] = 255;
      }
    }
    g.putImageData(im, 0, 0);
  });
  const shape = (a, b) => {
    const geo = new THREE.SphereGeometry(1, a, b), P = geo.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i), l = Math.hypot(x, y, z) || 1;
      const k = 1 - .022 * (1 - smooth(0, .07, seam(x / l, y / l, z / l).edge));
      P.setXYZ(i, x / l * k, y / l * k, z / l * k);
    }
    geo.computeVertexNormals();
    return geo;
  };
  return { map, geo: shape(low ? 128 : 224, low ? 64 : 112), ghostGeo: shape(48, 24) };
}

/* ---------- Painted turf: lines and words are blades of grass painted white ---------- */
export const PAINT = { ring: { size: 13 }, field: { x: 8, z: -6.5, w: 36, h: 19 } };
const PAINT_GLSL = `
  uniform sampler2D uRingPaint, uFieldPaint; uniform float uRingOn, uFieldOn;
  varying vec2 vXZ;
  float paintAt(vec2 w){
    vec2 a = w / ${PAINT.ring.size.toFixed(1)} + .5;
    vec2 b = (w - vec2(${PAINT.field.x.toFixed(1)}, ${PAINT.field.z.toFixed(1)})) / vec2(${PAINT.field.w.toFixed(1)}, ${PAINT.field.h.toFixed(1)});
    float p = 0.;
    if (a.x > 0. && a.x < 1. && a.y > 0. && a.y < 1.) p = texture2D(uRingPaint, vec2(a.x, 1. - a.y)).r * uRingOn;
    if (b.x > 0. && b.x < 1. && b.y > 0. && b.y < 1.) p = max(p, texture2D(uFieldPaint, vec2(b.x, 1. - b.y)).r * uFieldOn);
    return p;
  }`;

export function makeGrass({ count, size, width, height, slim, uniforms }) {
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, -.34, .55, 0, .34, .55, 0, 0, 1, 0], 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  geo.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4]);
  const seeds = new Float32Array(count * 4);
  for (let i = 0; i < seeds.length; i += 4) {
    seeds[i] = Math.random(); seeds[i + 1] = Math.random(); seeds[i + 2] = Math.random() * 6.283; seeds[i + 3] = Math.random();
  }
  geo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seeds, 4));
  geo.instanceCount = count;

  const local = { uSize: { value: size }, uWidth: { value: width }, uHeight: { value: height }, uSlim: { value: slim }, uCentre: { value: new THREE.Vector2() } };
  const mat = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, uniforms, local);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec4 aSeed; uniform float uSize, uWidth, uHeight, uTime, uSlim; uniform vec2 uCentre; uniform vec3 uBall;
        varying vec2 vXZ; varying float vTip, vRnd;`)
      .replace('#include <begin_vertex>', `
        vec2 q = mod(aSeed.xy * uSize - uCentre + uSize * .5, uSize) - uSize * .5;
        float edge = 1. - smoothstep(uSize * .34, uSize * .5, length(q));
        vec2 w = q + uCentre;
        float slim = clamp(distance(cameraPosition, vec3(w.x, 0., w.y)) * uSlim, .26, 1.);
        float tip = position.y, hh = uHeight * (.55 + .75 * aSeed.w) * edge * mix(.8, 1., slim);
        vec3 transformed = vec3(position.x * uWidth * slim * edge * cos(aSeed.z), tip * hh, position.x * uWidth * slim * edge * sin(aSeed.z));
        vec2 lean = vec2(cos(aSeed.w * 41.), sin(aSeed.w * 41.)) * .5;
        lean += .09 * vec2(sin(uTime * 1.2 + w.x * 1.6 + w.y), cos(uTime * .9 + w.y * 1.8));
        transformed.xz += lean * tip * tip * hh;
        vec2 away = w - uBall.xz;
        float press = (1. - smoothstep(.1, .72, length(away))) * (1. - smoothstep(.4, .85, uBall.y));
        transformed.xz += normalize(away + 1e-4) * press * tip * hh * 1.1;
        transformed.y *= 1. - .7 * press;
        transformed.xz += w;
        vXZ = w; vTip = tip; vRnd = aSeed.w;`);
    // one shadow sample per blade is plenty; the floor and the props keep soft shadows
    s.fragmentShader = (`#undef SHADOWMAP_TYPE_PCF
#undef SHADOWMAP_TYPE_PCF_SOFT
` + s.fragmentShader)
      .replace('#include <common>', `#include <common>
        varying float vTip, vRnd; ${PAINT_GLSL}`)
      .replace('#include <color_fragment>', `
        vec3 blade = mix(vec3(.012, .062, .012), vec3(.07, .225, .036), vTip) * (.72 + .6 * vRnd);
        float paint = smoothstep(.35, .65, paintAt(vXZ));
        diffuseColor.rgb = mix(blade, vec3(.86, .9, .84) * (.55 + .45 * vTip), paint);`)
      .replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
        normal = normalize(vNormal);`);
  };
  mat.customProgramCacheKey = () => 'fp-grass';
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.receiveShadow = true;
  mesh.userData = { centre: local.uCentre.value, full: count };
  return mesh;
}

export function makeFloor(w, d, uniforms) {
  const map = canvasTexture(512, 512, g => {
    g.fillStyle = '#1d4a1a'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 15000; i++) {
      const l = 13 + Math.random() * 17;
      g.strokeStyle = `hsl(${104 + Math.random() * 14} ${46 + Math.random() * 18}% ${l}%)`;
      const x = Math.random() * 512, y = Math.random() * 512, a = Math.random() * 6.28;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9); g.stroke();
    }
  });
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(w / 2.6, d / 2.6);
  const mat = new THREE.MeshLambertMaterial({ map });
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vXZ;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvXZ = (modelMatrix * vec4(position, 1.)).xz;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\n${PAINT_GLSL}`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.6, .66, .58), smoothstep(.35, .65, paintAt(vXZ)) * .85);`);
  };
  mat.customProgramCacheKey = () => 'fp-floor';
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
  m.rotation.x = -Math.PI / 2;
  m.receiveShadow = true;
  return m;
}

/* ---------- LED hardware ---------- */
export function makeSensor() {
  const mat = new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(1, .1, .15) }, uOn: { value: 1 }, uHit: { value: 9 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `
      varying vec2 vUv; uniform vec3 uColor; uniform float uOn, uHit;
      void main(){
        vec2 p = (vUv - .5) * 2.; float r = length(p);
        if (r > 1.) discard;
        float k = floor(r * 5.2 + .5), n = max(1., k * 6.), s = 6.28318 / n;
        float a = atan(p.y, p.x); a -= s * floor(a / s + .5);
        float d = length(r * vec2(cos(a), sin(a)) - vec2(k / 5.2, 0.));
        float lamp = (1. - smoothstep(.055, .08, d)) * step(k, 4.5);
        float wave = exp(-pow((r - uHit * 1.6) * 5., 2.)) * exp(-uHit * 1.4);
        gl_FragColor = vec4(vec3(.012) + lamp * mix(uColor * uOn * 1.35, vec3(1.), clamp(wave + uOn * .16, 0., 1.)), 1.);
        #include <colorspace_fragment>
      }`
  });
  return new THREE.Mesh(new THREE.CircleGeometry(.185, 48), mat);
}

/** A matrix display: each texel of a small canvas becomes one round lamp. */
export function makeMatrix(w, h, cols, rows, draw) {
  const c = document.createElement('canvas');
  c.width = cols; c.height = rows;
  const map = new THREE.CanvasTexture(c);
  map.minFilter = map.magFilter = THREE.NearestFilter;
  map.generateMipmaps = false;
  map.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.ShaderMaterial({
    uniforms: { map: { value: map }, cells: { value: new THREE.Vector2(cols, rows) } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `
      varying vec2 vUv; uniform sampler2D map; uniform vec2 cells;
      void main(){
        vec2 g = vUv * cells, f = fract(g) - .5;
        vec3 c = texture2D(map, (floor(g) + .5) / cells).rgb;
        float dotMask = 1. - smoothstep(.36, .47, length(f));
        float far = smoothstep(.35, .8, fwidth(g.x));
        gl_FragColor = vec4(vec3(.008) + (c * 1.5 + .006) * mix(dotMask, .7, far), 1.);
        #include <colorspace_fragment>
      }`
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  mesh.userData.redraw = fn => { const g = c.getContext('2d'); g.clearRect(0, 0, cols, rows); fn(g, cols, rows); map.needsUpdate = true; };
  mesh.userData.redraw(draw);
  return mesh;
}

/** A small studio used only for reflections on the ball and the ring. */
export function studioReflections(renderer) {
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 12), new THREE.MeshBasicMaterial({ color: 0x77807f, side: THREE.BackSide })));
  const floor = new THREE.Mesh(new THREE.CircleGeometry(19, 24), new THREE.MeshBasicMaterial({ color: 0x1f3d1c }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -3; s.add(floor);
  for (const x of [-7, 0, 7]) {
    const l = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 14), new THREE.MeshBasicMaterial({ color: new THREE.Color(7, 7, 6.6), side: THREE.DoubleSide }));
    l.position.set(x, 8, 0); l.rotation.x = Math.PI / 2; s.add(l);
  }
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, .03).texture;
  p.dispose();
  return t;
}
