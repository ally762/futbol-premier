/* Fútbol Premier: the training room, the ring, the field and everything in them. */
import {
  THREE, PAINT, clamp, lerp, smooth, band, around, canvasTexture,
  makeBallParts, makeGrass, makeFloor, makeSensor, makeMatrix, studioReflections
} from './kit.js';

export const RING = { r: 3, wall: .13, h: .92, panels: 12, lampY: .54 };
export const BALL_R = .42;
const WALL_Z = -7.4;
const ROOM = { x0: -13, x1: 47, z0: WALL_Z, z1: 13.5, h: 9 };
const GREEN = new THREE.Color(0x00ff7a), RED = new THREE.Color(0xff1c2b);
const FONT = 'italic 900 100px Kanit';

/** cfg lists what this page adds to the room: see assets/js/pages. */
export function createWorld(canvas, { low: phone, cfg }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  // older built-in graphics get the lighter scene from the first frame
  const gl = renderer.getContext(), info = gl.getExtension('WEBGL_debug_renderer_info');
  const chip = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
  const light = phone || /Intel\(R\) (HD|UHD)|Intel.*(HD|UHD) Graphics|SwiftShader|llvmpipe|Microsoft Basic/i.test(chip);
  const low = phone;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = light ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xdfe4e4);
  const camera = new THREE.PerspectiveCamera(44, 1, .06, 90);

  const env = studioReflections(renderer);
  const shiny = [];
  const std = (o, k = 1) => { const m = new THREE.MeshStandardMaterial({ envMap: env, ...o }); shiny.push([m, k]); return m; };
  const add = (mesh, parent = scene, cast = true) => { mesh.castShadow = cast; mesh.receiveShadow = true; parent.add(mesh); return mesh; };

  /* ---------- Light ---------- */
  const hemi = new THREE.HemisphereLight(0xffffff, 0x6f8a68, 1.5);
  const sun = new THREE.DirectionalLight(0xfffaf0, 2.3);
  const sunFrom = new THREE.Vector3(-4.5, 9, 5.5);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(light ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: .5, far: 30 });
  sun.shadow.bias = -.0005; sun.shadow.normalBias = .035; sun.shadow.radius = 3;
  const fill = new THREE.DirectionalLight(0xe8f1ff, .9); fill.position.set(8, 5, -2);
  scene.add(hemi, sun, sun.target, fill);
  const lamp = (c, d) => { const l = new THREE.PointLight(c, 0, d, 2); scene.add(l); return l; };
  const goLight = lamp(GREEN, 8), hitLight = lamp(0xffffff, 6), redLights = (light ? [0] : [0, 1, 2]).map(() => lamp(RED, 5));

  /* ---------- Turf ---------- */
  const turf = { uTime: { value: 0 }, uBall: { value: new THREE.Vector3() }, uRingOn: { value: 0 }, uFieldOn: { value: 0 }, uRingPaint: { value: null }, uFieldPaint: { value: null } };
  const floor = makeFloor(ROOM.x1 - ROOM.x0, ROOM.z1 - ROOM.z0, turf);
  floor.position.set((ROOM.x0 + ROOM.x1) / 2, 0, (ROOM.z0 + ROOM.z1) / 2);
  scene.add(floor);
  const near = makeGrass({ count: light ? 30000 : 78000, size: 6.4, width: light ? .025 : .017, height: .1, slim: .42, uniforms: turf });
  const far = makeGrass({ count: light ? 36000 : 85000, size: 21, width: light ? .085 : .06, height: .11, slim: .085, uniforms: turf });
  scene.add(near, far);

  /* ---------- Room ---------- */
  const brick = canvasTexture(1024, 1024, (g, w, h) => {
    g.fillStyle = '#f1f3f2'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(30,45,45,${Math.random() * .025})`; g.fillRect(Math.random() * w, Math.random() * h, 7, 3); }
    g.lineWidth = 3;
    for (let r = 0; r < 8; r++) {
      const y = r * 128;
      for (const [o, c] of [[0, 'rgba(20,32,34,.13)'], [3, 'rgba(255,255,255,.9)']]) {
        g.strokeStyle = c;
        g.beginPath(); g.moveTo(0, y + o); g.lineTo(w, y + o); g.stroke();
        for (let x = (r % 2) * 128; x <= w; x += 256) { g.beginPath(); g.moveTo(x + o, y); g.lineTo(x + o, y + 128); g.stroke(); }
      }
    }
  });
  brick.wrapS = brick.wrapT = THREE.RepeatWrapping;
  const wall = (w, x, z, ry) => {
    const map = brick.clone(); map.repeat.set(w / 5, ROOM.h / 5); map.needsUpdate = true;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, ROOM.h), new THREE.MeshLambertMaterial({ map }));
    m.position.set(x, ROOM.h / 2, z); m.rotation.y = ry; m.receiveShadow = true; scene.add(m);
  };
  const midX = (ROOM.x0 + ROOM.x1) / 2, midZ = (ROOM.z0 + ROOM.z1) / 2, lenX = ROOM.x1 - ROOM.x0, lenZ = ROOM.z1 - ROOM.z0;
  wall(lenX, midX, ROOM.z0, 0); wall(lenX, midX, ROOM.z1, Math.PI);
  wall(lenZ, ROOM.x0, midZ, Math.PI / 2); wall(lenZ, ROOM.x1, midZ, -Math.PI / 2);

  const roof = new THREE.Group(); scene.add(roof);
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(lenX, lenZ), new THREE.MeshLambertMaterial({ color: 0x59605f, emissive: 0x9da6a5 }));
  ceiling.rotation.x = Math.PI / 2; ceiling.position.set(midX, ROOM.h, midZ); roof.add(ceiling);
  const beam = new THREE.InstancedMesh(new THREE.BoxGeometry(.16, .42, lenZ), new THREE.MeshLambertMaterial({ color: 0x707776, emissive: 0xc4cccb }), 15);
  const tube = new THREE.InstancedMesh(new THREE.BoxGeometry(.22, .07, 3.4), new THREE.MeshBasicMaterial({ color: 0xffffff }), 30);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < 15; i++) {
    const x = ROOM.x0 + 2 + i * 4;
    beam.setMatrixAt(i, m4.makeTranslation(x, ROOM.h - .25, midZ));
    tube.setMatrixAt(i * 2, m4.makeTranslation(x + 2, ROOM.h - .5, -2));
    tube.setMatrixAt(i * 2 + 1, m4.makeTranslation(x + 2, ROOM.h - .5, 7));
  }
  roof.add(beam, tube);

  // black wall pads, like the real room
  const padShape = new THREE.Shape([[-.72, 0], [.72, 0], [.72, 1.35], [-.72, 1.35]].map(p => new THREE.Vector2(...p)));
  const padGeo = new THREE.ExtrudeGeometry(padShape, { depth: .06, bevelEnabled: true, bevelSize: .035, bevelThickness: .05, bevelSegments: 2 });
  const pads = [], o3 = new THREE.Object3D();
  const padRun = (x0, z0, x1, z1, ry) => {
    const n = Math.floor(Math.hypot(x1 - x0, z1 - z0) / 1.54);
    for (let i = 0; i < n; i++) { o3.position.set(lerp(x0, x1, (i + .5) / n), .06, lerp(z0, z1, (i + .5) / n)); o3.rotation.y = ry; o3.updateMatrix(); pads.push(o3.matrix.clone()); }
  };
  padRun(25, ROOM.z0, ROOM.x1, ROOM.z0, 0);
  padRun(ROOM.x0, ROOM.z1, ROOM.x1, ROOM.z1, Math.PI);
  padRun(ROOM.x1, ROOM.z0, ROOM.x1, ROOM.z1, -Math.PI / 2);
  padRun(ROOM.x0, ROOM.z0, ROOM.x0, ROOM.z1, Math.PI / 2);
  const padMesh = new THREE.InstancedMesh(padGeo, new THREE.MeshLambertMaterial({ color: 0x1a1e21 }), pads.length);
  pads.forEach((p, i) => padMesh.setMatrixAt(i, p));
  padMesh.receiveShadow = true; scene.add(padMesh);

  /* ---------- The ring ---------- */
  const rubber = std({ color: 0x121518, roughness: .5 }, .55);
  const steel = std({ color: 0xaab2b5, metalness: 1, roughness: .34 }, 1);
  const glowMap = canvasTexture(128, 128, g => {
    const q = g.createRadialGradient(64, 64, 2, 64, 64, 64);
    q.addColorStop(0, 'rgba(255,255,255,.9)'); q.addColorStop(.28, 'rgba(255,255,255,.34)'); q.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = q; g.fillRect(0, 0, 128, 128);
  });
  const sensors = [];
  for (let i = 0; i < RING.panels; i++) {
    const deg = i * 30, mid = Math.PI / 2 - deg * Math.PI / 180, half = Math.PI / RING.panels - .012;
    const s = new THREE.Shape();
    s.absarc(0, 0, RING.r + RING.wall, mid - half, mid + half, false);
    s.absarc(0, 0, RING.r, mid + half, mid - half, true);
    s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, { depth: RING.h, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 2, curveSegments: 16 });
    geo.rotateX(-Math.PI / 2);
    add(new THREE.Mesh(geo, rubber));
    for (const y of [.2, .74]) {
      const b = add(new THREE.Mesh(new THREE.CylinderGeometry(.032, .032, .17, 18), steel));
      b.position.copy(around(deg + 15, RING.r + RING.wall + .035, y));
      const plate = add(new THREE.Mesh(new THREE.BoxGeometry(.26, .09, .02), steel));
      plate.position.copy(around(deg + 15, RING.r + RING.wall + .018, y)); plate.lookAt(0, y, 0);
    }
    const g = new THREE.Group();
    g.position.copy(around(deg, RING.r - .022, RING.lampY)); g.lookAt(0, RING.lampY, 0); scene.add(g);
    const bezel = new THREE.Mesh(new THREE.TorusGeometry(.195, .018, 10, 48), steel); bezel.position.z = .012; g.add(bezel);
    const face = makeSensor(); face.position.z = .016; g.add(face);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.25), new THREE.MeshBasicMaterial({ map: glowMap, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    glow.position.z = .16; g.add(glow);
    sensors.push({ i, deg, pos: around(deg, RING.r - .05, RING.lampY), face, glow, green: 0, target: 0, hit: 9 });
  }

  /* ---------- Words printed on the outside of the ring ---------- */
  (cfg.prints || []).forEach(([deg, ...lines]) => {
    const map = canvasTexture(1024, 620, (g, w, h) => {
      g.fillStyle = '#f3f6f4';
      g.beginPath(); g.moveTo(96, 40); g.lineTo(w - 20, 40); g.lineTo(w - 96, h - 40); g.lineTo(20, h - 40); g.closePath(); g.fill();
      g.fillStyle = '#0f1214'; g.textBaseline = 'middle';
      g.font = FONT; const wide = Math.max(...lines.map(t => g.measureText(t.toUpperCase()).width));
      const size = Math.min(100 * (w - 270) / wide, (h - 118) / lines.length / .92);
      g.font = FONT.replace('100px', size + 'px');
      lines.forEach((t, j) => { const y = h / 2 + (j - (lines.length - 1) / 2) * size * .92; g.fillText(t.toUpperCase(), 132 - (y - h / 2) * .14, y + size * .04); });
    });
    const arc = 25 * Math.PI / 180;
    const geo = new THREE.CylinderGeometry(RING.r + RING.wall + .027, RING.r + RING.wall + .027, .8, 20, 1, true, (180 - deg) * Math.PI / 180 - arc / 2, arc);
    const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map, transparent: true }));
    m.position.y = RING.h / 2; m.receiveShadow = true; scene.add(m);
  });

  /* ---------- Field equipment ---------- */
  const yellow = new THREE.MeshLambertMaterial({ color: 0xffc400 });
  if (!cfg.bare) for (const x of [17, 19, 21, 23]) {
    const c = add(new THREE.Mesh(new THREE.CylinderGeometry(.07, .3, .2, 28, 1, true), yellow)); c.material.side = THREE.DoubleSide; c.position.set(x, .13, 3);
    const p = add(new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, 1.15, 14), yellow)); p.position.set(x, .7, 3);
  }
  const profile = [[0, 0], [.34, 0], [.38, .1], [.25, .22], [.2, .5], [.24, .95], [.34, 1.35], [.33, 1.55], [.14, 1.66], [.12, 1.72], [.17, 1.82], [.17, 1.98], [.1, 2.1], [0, 2.13]].map(p => new THREE.Vector2(...p));
  const bodyGeo = new THREE.LatheGeometry(new THREE.SplineCurve(profile).getPoints(60), 36);
  if (!cfg.bare) for (const [x, z] of [[28, 3], [30.5, 3], [33, 3]]) { const m = add(new THREE.Mesh(bodyGeo, rubber)); m.position.set(x, 0, z); m.scale.z = .72; m.rotation.y = Math.PI / 2; }

  const GOAL = { x: 42, z0: .2, z1: 6.6, h: 2.7, deep: 1.9 };
  const white = std({ color: 0xf6f8f7, roughness: .4 }, .6);
  const bar = (a, b, r = .065) => {
    const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A);
    const m = add(new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 16), white));
    m.position.copy(A).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  };
  for (const z of [GOAL.z0, GOAL.z1]) { bar([GOAL.x, 0, z], [GOAL.x, GOAL.h, z]); bar([GOAL.x, GOAL.h, z], [GOAL.x + .9, GOAL.h, z], .03); bar([GOAL.x + .9, GOAL.h, z], [GOAL.x + GOAL.deep, 0, z], .03); }
  bar([GOAL.x, GOAL.h, GOAL.z0], [GOAL.x, GOAL.h, GOAL.z1]);
  const net = { uAt: { value: new THREE.Vector2(4.5, 1.6) }, uPush: { value: 0 } };
  {
    const pts = [], cols = 44, rows = 20;
    const at = (u, v) => [GOAL.x + lerp(GOAL.deep, .9, v), v * GOAL.h, lerp(GOAL.z0, GOAL.z1, u)];
    for (let a = 0; a <= cols; a++) for (let b = 0; b < rows; b++) pts.push(...at(a / cols, b / rows), ...at(a / cols, (b + 1) / rows));
    for (let b = 0; b <= rows; b++) for (let a = 0; a < cols; a++) pts.push(...at(a / cols, b / rows), ...at((a + 1) / cols, b / rows));
    for (const z of [GOAL.z0, GOAL.z1]) for (let k = 0; k <= 12; k++) {
      const v = k / 12; pts.push(GOAL.x, v * GOAL.h, z, GOAL.x + lerp(GOAL.deep, .9, v), v * GOAL.h, z);
      pts.push(GOAL.x + v * .9, GOAL.h, z, GOAL.x + v * GOAL.deep, 0, z);
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    const mat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .75 });
    mat.onBeforeCompile = s => {
      Object.assign(s.uniforms, net);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec2 uAt; uniform float uPush;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvec2 nd = position.zy - uAt; transformed.x += uPush * exp(-dot(nd, nd) * .75);');
    };
    const l = new THREE.LineSegments(geo, mat); l.frustumCulled = false; scene.add(l);
  }

  /* ---------- Four-sided scoreboard ---------- */
  const cube = new THREE.Group(); scene.add(cube);
  let videoFace = null;
  if (cfg.board) {
    const size = 3.5, h = 2.5;
    cube.add(new THREE.Mesh(new THREE.BoxGeometry(size, h + .3, size), rubber));
    cfg.board.forEach((item, k) => {
      const deg = 180 - k * 90, isVideo = item === 'video', lines = isVideo ? [] : item;
      const face = makeMatrix(size - .16, h, isVideo ? 216 : 112, isVideo ? 162 : 80, (g, w, hh) => {
        g.fillStyle = '#000'; g.fillRect(0, 0, w, hh);
        g.textAlign = 'center'; g.textBaseline = 'middle';
        if (isVideo) {
          g.fillStyle = '#00ff7a'; g.beginPath(); g.moveTo(w * .42, hh * .33); g.lineTo(w * .63, hh * .5); g.lineTo(w * .42, hh * .67); g.fill();
          return;
        }
        lines.forEach((t, j) => {
          let s = 30; g.font = `800 ${s}px "Schibsted Grotesk"`;
          s = Math.min(30, s * (w - 6) / g.measureText(t).width); g.font = `800 ${s}px "Schibsted Grotesk"`;
          g.fillStyle = j ? '#00ff7a' : '#ffffff'; g.fillText(t, w / 2, hh / 2 - 14 + j * 24);
        });
        g.fillStyle = '#ff1c2b'; for (let x = 0; x < cfg.board.length; x++) { g.fillStyle = x === k ? '#00ff7a' : '#4a0c12'; g.fillRect(w / 2 - cfg.board.length * 5 + 2 + x * 10, hh - 9, 5, 3); }
      });
      if (isVideo) videoFace = face;
      face.position.copy(around(deg, size / 2 + .012)); face.rotation.y = Math.PI - deg * Math.PI / 180;
      cube.add(face);
    });
    for (const x of [-1.5, 1.5]) for (const z of [-1.5, 1.5]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, 9, 8), steel); c.position.set(x, 5.8, z); cube.add(c); }
  }

  /* ---------- ICON Q: a curved wall with lights and a scoreboard ---------- */
  const IQ = { x: -7.9, z: 1.2, r: 4.1, panels: [] };
  if (cfg.iconq) {
    const label = canvasTexture(512, 128, g => {
      g.fillStyle = '#f3f6f4'; g.beginPath(); g.moveTo(34, 8); g.lineTo(504, 8); g.lineTo(478, 120); g.lineTo(8, 120); g.fill();
      g.fillStyle = '#0f1214'; g.font = FONT.replace('100px', '92px'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ICON Q', 254, 70);
    });
    for (let k = -2; k <= 2; k++) {
      const a = k * 22.5 * Math.PI / 180, g = new THREE.Group();
      g.position.set(IQ.x + Math.sin(a) * IQ.r, 0, IQ.z - Math.cos(a) * IQ.r); g.rotation.y = -a; scene.add(g);
      const shape = new THREE.Shape([[-.79, 0], [.79, 0], [.79, 1.3], [-.79, 1.3]].map(p => new THREE.Vector2(...p)));
      const body = add(new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: .12, bevelEnabled: true, bevelSize: .018, bevelThickness: .018, bevelSegments: 2 }), rubber), g);
      body.position.z = -.14;
      for (const x of [-.74, .74]) { const foot = add(new THREE.Mesh(new THREE.BoxGeometry(.05, .06, .9), steel), g); foot.position.set(x, .06, -.45); }
      if (k === 0) {
        const score = makeMatrix(.96, .5, 48, 25, (c, w, h) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); c.fillStyle = '#00ff7a'; c.font = '800 19px "Schibsted Grotesk"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('GO', w / 2, h / 2 + 1); });
        score.position.set(0, .86, .012); g.add(score);
      }
      const face = makeSensor(); face.position.set(0, k === 0 ? .34 : .62, .014); g.add(face);
      const bezel = new THREE.Mesh(new THREE.TorusGeometry(.195, .018, 10, 48), steel); bezel.position.copy(face.position); g.add(bezel);
      const glow = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 1.35), new THREE.MeshBasicMaterial({ map: glowMap, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
      glow.position.set(0, face.position.y, .12); g.add(glow);
      if (k) { const l = new THREE.Mesh(new THREE.PlaneGeometry(.72, .18), new THREE.MeshLambertMaterial({ map: label, transparent: true })); l.position.set(0, 1.1, .02); g.add(l); }
      g.updateMatrixWorld();
      IQ.panels.push({ face, glow, green: 0, hit: 9, pos: face.getWorldPosition(new THREE.Vector3()), front: g.localToWorld(new THREE.Vector3(0, face.position.y, .8)) });
    }
  }

  /* ---------- Ball ---------- */
  const parts = makeBallParts(light);
  const leather = new THREE.MeshPhysicalMaterial({ map: parts.map, envMap: env, roughness: .42, clearcoat: light ? 0 : .35, clearcoatRoughness: .35 });
  shiny.push([leather, .8]);
  const ball = add(new THREE.Mesh(parts.geo, leather)); ball.scale.setScalar(BALL_R); ball.rotation.set(.5, .5, .2);
  const contact = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: glowMap, color: 0x000000, transparent: true, depthWrite: false, opacity: .6 }));
  contact.rotation.x = -Math.PI / 2; contact.renderOrder = 2; scene.add(contact);

  // Practice and Refine: scattered attempts that become one clean line
  const PATHS = low ? 7 : 9, STEPS = low ? 7 : 8;
  const ghosts = new THREE.InstancedMesh(parts.ghostGeo, leather, PATHS * STEPS);
  ghosts.castShadow = true; ghosts.frustumCulled = false; scene.add(ghosts);
  const aim = around(0, RING.r - .3, RING.lampY);
  const tries = Array.from({ length: PATHS }, (_, j) => ({ deg: -78 + j * 156 / (PATHS - 1), arc: .25 + ((j * 5) % 9) / 6 }));
  function setGhosts(show, refine) {
    ghosts.visible = show > .001;
    if (!ghosts.visible) return;
    for (let j = 0, n = 0; j < PATHS; j++) {
      const wild = around(tries[j].deg, RING.r - .3, .5);
      const ex = lerp(wild.x, aim.x, refine), ez = lerp(wild.z, aim.z, refine), ey = lerp(wild.y, aim.y, refine);
      const arc = lerp(tries[j].arc, .22, refine);
      for (let k = 0; k < STEPS; k++, n++) {
        const u = (k + 1) / STEPS, order = (j + u) / PATHS;
        const s = smooth(order * .85, order * .85 + .12, show) * .175 * (j === (PATHS >> 1) ? 1 : 1 - smooth(.72, 1, refine));
        o3.position.set(lerp(0, ex, u), lerp(.25, ey, u) + arc * 4 * u * (1 - u), lerp(1.9, ez, u));
        o3.rotation.set(u * 5 + j, j * 1.3 * (1 - refine), 0); o3.scale.setScalar(Math.max(s, 1e-4)); o3.updateMatrix();
        ghosts.setMatrixAt(n, o3.matrix);
      }
    }
    ghosts.instanceMatrix.needsUpdate = true;
  }

  /* ---------- Words painted on the wall ---------- */
  const murals = [];
  for (const [key, opts] of Object.entries(cfg.murals || {})) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshLambertMaterial({ transparent: true, depthWrite: false }));
    m.position.z = WALL_Z + .012; m.receiveShadow = true; m.renderOrder = 1; scene.add(m);
    murals.push({ key, opts, mesh: m, lines: { wide: opts.wide, tall: opts.tall || opts.wide } });
  }

  const PEOPLE = {
    felipe(g, img, w, h) {
      g.fillStyle = '#00c466'; g.fillRect(0, 0, w, h);
      g.filter = 'grayscale(1) contrast(1.3) brightness(1.1)';
      g.globalCompositeOperation = 'multiply';
      const iw = 1010, ih = iw * img.height / img.width;
      // keep the coach, drop the television behind him
      const path = [[.29, 0], [.38, 0], [.38, .085], [.46, .068], [.54, .08], [.6, .12], [.625, .21], [.65, .27], [.65, .31], [1, .31], [1, 1], [0, 1], [0, .45], [.29, .45]];
      g.beginPath(); path.forEach(([x, y], k) => g[k ? 'lineTo' : 'moveTo'](-60 + x * iw, 60 + y * ih)); g.closePath(); g.clip();
      g.drawImage(img, -60, 60, iw, ih);
    },
    juan(g, img, w, h) {
      g.filter = 'grayscale(1) contrast(1.18) brightness(1.08)';
      const ih = h * 1.06, iw = ih * img.width / img.height;
      g.drawImage(img, (w - iw) * .42, 0, iw, ih);
    }
  };
  const posters = Object.entries(cfg.posters || {}).map(([key, who]) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 5), new THREE.MeshLambertMaterial({ color: 0xffffff }));
    mesh.receiveShadow = true; scene.add(mesh);
    new THREE.ImageLoader().load(`assets/img/${who}.jpg`, img => {
      mesh.material.map = canvasTexture(900, 1250, (g, w, h) => PEOPLE[who](g, img, w, h));
      mesh.material.needsUpdate = true;
    });
    return { key, mesh };
  });

  /** Where a screen rectangle lands on the headline wall, for a given shot. */
  const probe = new THREE.PerspectiveCamera(), ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -WALL_Z);
  function rectOnWall(shot, [x0, x1, y0, y1], aspect) {
    probe.fov = shot.fov; probe.aspect = aspect; probe.position.set(...shot.pos); probe.up.set(0, 1, 0); probe.lookAt(...shot.look);
    probe.updateProjectionMatrix(); probe.updateMatrixWorld();
    const hit = (x, y) => { ray.setFromCamera({ x, y }, probe); return ray.ray.intersectPlane(plane, new THREE.Vector3()) || new THREE.Vector3(); };
    const tl = hit(x0, y1), tr = hit(x1, y1), bl = hit(x0, y0), br = hit(x1, y0);
    const r = { x0: Math.max(tl.x, bl.x), x1: Math.min(tr.x, br.x), y1: Math.min(tl.y, tr.y), y0: Math.max(bl.y, br.y) };
    r.y0 = Math.max(r.y0, .15); r.y1 = Math.min(r.y1, ROOM.h - .9);
    return r;
  }
  function paintWall(shots, tall, aspect, headroom = 0) {
    for (const m of murals) {
      const shot = shots[m.key], [rx0, rx1, ry0, ry1] = shot.rect, r = rectOnWall(shot, [rx0, rx1, ry0, ry1 - headroom], aspect), lines = (tall ? m.lines.tall : m.lines.wide).map(t => t.toUpperCase());
      const w = r.x1 - r.x0, h = r.y1 - r.y0, px = Math.min(low ? 1400 : 2600, 220 * w);
      const cw = Math.round(px), ch = Math.round(px * h / w);
      const tex = canvasTexture(cw, ch, g => {
        g.font = FONT; const wide = Math.max(...lines.map(t => { const q = g.measureText(t); return q.actualBoundingBoxLeft + q.actualBoundingBoxRight; }));
        const lead = m.opts.lead || .84, size = Math.min(100 * cw * .985 / wide, ch / (lines.length * lead + .02));
        g.font = FONT.replace('100px', size + 'px');
        g.fillStyle = m.opts.neon ? '#f2fff8' : '#0e1214';
        const total = lines.length * size * lead, top = shot.align === 'top' ? 0 : ch - total;
        lines.forEach((t, j) => g.fillText(t, g.measureText(t).actualBoundingBoxLeft + 2, top + (j + 1) * size * lead - size * .06));
      }, { aniso: 16 });
      m.mesh.material.map?.dispose(); m.mesh.material.map = tex;
      if (m.opts.neon) { m.mesh.material.emissive.set(0xffffff); m.mesh.material.emissiveMap = tex; }
      m.mesh.material.needsUpdate = true;
      m.mesh.scale.set(w, h, 1); m.mesh.position.x = (r.x0 + r.x1) / 2; m.mesh.position.y = (r.y0 + r.y1) / 2;
    }
    for (const { key, mesh } of posters) {
      const p = shots[key], pr = rectOnWall(p, p.poster, aspect);
      const k = Math.min((pr.x1 - pr.x0) / 3.6, (pr.y1 - pr.y0) / 5);
      mesh.scale.set(k, k, 1); mesh.position.set((pr.x0 + pr.x1) / 2, pr.y1 - 2.5 * k, WALL_Z + .02);
    }
  }

  function paintTurf(tall) {
    turf.uRingPaint.value?.dispose(); turf.uFieldPaint.value?.dispose();
    const R = low ? 1024 : 2048, u = R / PAINT.ring.size;
    turf.uRingPaint.value = canvasTexture(R, R, g => {
      g.fillStyle = '#000'; g.fillRect(0, 0, R, R); g.translate(R / 2, R / 2); g.fillStyle = '#fff';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      const s = cfg.ringText || ' ', r = (cfg.ringRadius || 4.1) * u;
      g.font = FONT; const base = [...s].reduce((a, c) => a + g.measureText(c).width, 0);
      const size = 100 * (2 * Math.PI * r) / base * .995;
      g.font = FONT.replace('100px', size + 'px');
      let a = -Math.PI / 2 - Math.PI * (cfg.ringTurn ?? .62);
      for (const c of s) {
        const da = g.measureText(c).width / r; a += da / 2;
        g.save(); g.rotate(a + Math.PI / 2); g.translate(0, -r); g.fillText(c, 0, 0); g.restore();
        a += da / 2;
      }
      g.font = FONT.replace('100px', 2.15 * u + 'px');
      if (cfg.ringInner) { g.fillText(cfg.ringInner[0], -1.5 * u, .12 * u); g.fillText(cfg.ringInner[1], 1.62 * u, .12 * u); }
    }, { srgb: false });

    const F = PAINT.field, W = low ? 1400 : 2880, k = W / F.w, H = Math.round(F.h * k);
    turf.uFieldPaint.value = canvasTexture(W, H, g => {
      g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
      g.scale(k, k); g.translate(-F.x, -F.z);
      g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = .12;
      g.beginPath(); g.moveTo(17.5, -5.4); g.lineTo(42, -5.4); g.lineTo(42, 11.6); g.lineTo(17.5, 11.6); g.stroke(); g.strokeRect(37, -1.2, 5, 9.2);
      g.beginPath(); g.arc(26.5, 3, 3.6, 0, 7); g.stroke(); g.beginPath(); g.moveTo(26.5, -5.4); g.lineTo(26.5, 11.6); g.stroke();
      const word = (t, x, len, wide) => {
        g.save(); g.translate(x, 3); g.rotate(Math.PI / 2); g.font = FONT;
        const q = g.measureText(t), tw = q.actualBoundingBoxLeft + q.actualBoundingBoxRight, th = q.actualBoundingBoxAscent;
        g.scale(wide / tw, len / th); g.fillText(t, -tw / 2 + q.actualBoundingBoxLeft, 0); g.restore();
      };
      const w = tall ? 3.3 : 7.6;
      for (const [text, x, long] of cfg.field || []) word(text, x, long, w);
    }, { srgb: false });
  }

  /* ---------- Frame state ---------- */
  const prev = new THREE.Vector3(), step = new THREE.Vector3(), axis = new THREE.Vector3(), q = new THREE.Quaternion();
  let first = true;

  const api = {
    THREE, light, renderer, scene, camera, sensors, ball, ROOM, IQ,
    paintWall, paintTurf, setGhosts, net, GOAL,
    resize(w, h, dpr) { renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); camera.aspect = w / h; },
    grassShare(k) { near.geometry.instanceCount = Math.round(near.userData.full * k); far.geometry.instanceCount = Math.round(far.userData.full * k); },
    placeBall(p, jump) {
      if (first || jump) { prev.copy(p); first = false; }
      step.subVectors(p, prev); prev.copy(p); ball.position.copy(p);
      const d = step.length();
      if (d > 1e-5 && d < 6) { axis.set(step.z, 0, -step.x); if (axis.lengthSq() > 1e-9) ball.quaternion.premultiply(q.setFromAxisAngle(axis.normalize(), Math.hypot(step.x, step.z) / BALL_R)); }
      turf.uBall.value.copy(p);
      const up = Math.max(0, p.y - BALL_R);
      contact.position.set(p.x, .085, p.z); contact.scale.setScalar(.62 + up * .35);
      contact.material.opacity = .85 * Math.exp(-up * 1.5);
    },
    render(s, dt, time) {
      const { night } = s;
      turf.uTime.value = time; turf.uRingOn.value = s.ringPaint; turf.uFieldOn.value = s.fieldPaint;
      hemi.intensity = lerp(1.9, .035, night); sun.intensity = lerp(2.6, .05, night); fill.intensity = lerp(.9, 0, night);
      renderer.toneMappingExposure = lerp(1.16, 1.12, night);
      for (const [m, k] of shiny) m.envMapIntensity = k * lerp(1, .05, night);
      tube.material.color.setScalar(lerp(1, .02, night));
      ceiling.material.emissiveIntensity = beam.material.emissiveIntensity = lerp(1, .01, night);
      roof.visible = camera.position.y < ROOM.h - .6;
      cube.position.y = s.cubeY; cube.visible = s.cubeY < 9.5;
      ball.visible = s.ballOn > .5; contact.visible = ball.visible;
      for (const m of murals) { const v = s.murals[m.key] || 0; m.mesh.visible = v > .004; m.mesh.material.opacity = v; if (m.opts.neon) m.mesh.material.emissiveIntensity = .7 * v; }

      if (videoFace && cube.visible && api.video && !api.video.paused && api.video.readyState > 1) {
        videoFace.userData.redraw((g, w, h) => {
          const v = api.video, k = Math.min(w / v.videoWidth, h / v.videoHeight), vw = v.videoWidth * k, vh = v.videoHeight * k;
          g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.drawImage(v, (w - vw) / 2, (h - vh) / 2, vw, vh);
        });
      }
      IQ.panels.forEach((l, k) => {
        l.green += ((s.iq === k ? 1 : 0) - l.green) * Math.min(1, dt * 22); l.hit += dt;
        const u = l.face.material.uniforms;
        u.uColor.value.copy(RED).lerp(GREEN, l.green); u.uOn.value = lerp(.62, 1.25, l.green); u.uHit.value = l.hit;
        l.glow.material.color.copy(RED).lerp(GREEN, l.green);
        l.glow.material.opacity = lerp(.2 + night * .4, .9, l.green) + Math.exp(-l.hit * 5) * .5;
      });

      for (const p of posters) p.mesh.visible = (s.murals[p.key] || 0) > .5;

      // lamps
      let go = null;
      for (const l of sensors) {
        l.green += (l.target - l.green) * Math.min(1, dt * 22); l.hit += dt;
        l.face.material.uniforms.uColor.value.copy(RED).lerp(GREEN, l.green);
        l.face.material.uniforms.uOn.value = lerp(.62, 1.25, l.green) * s.lamps;
        l.face.material.uniforms.uHit.value = l.hit;
        const flash = Math.exp(-l.hit * 5);
        l.glow.material.color.copy(RED).lerp(GREEN, l.green);
        l.glow.material.opacity = s.lamps * (lerp(.2 + night * .4, .85, l.green) + flash * .6);
        l.glow.scale.setScalar(1 + l.green * .25 + flash * .7);
        if (l.target && (!go || l.hit < go.hit)) go = l;
      }
      if (go) goLight.position.copy(around(go.deg, RING.r - .55, .62));
      const allGreen = s.allGreen;
      if (allGreen > .5) goLight.position.set(0, .9, 0);
      const iq = IQ.panels[s.iq];
      if (iq) goLight.position.copy(iq.front);
      goLight.intensity += ((go || iq ? lerp(5, 17, night) : 0) * s.lamps - goLight.intensity) * Math.min(1, dt * 14);
      const hot = sensors.reduce((a, b) => (b.hit < a.hit ? b : a));
      hitLight.position.copy(around(hot.deg, RING.r - .5, .6)); hitLight.color.copy(hot.green > .4 ? GREEN : RED);
      hitLight.intensity = 26 * Math.exp(-hot.hit * 6);
      redLights.forEach((l, k) => {
        const d = light ? -28 : [-40, 42, 95][k]; l.position.copy(around(d, RING.r - .55, .6));
        l.intensity = night * s.lamps * (light ? 5 : 3.6);
      });

      // grass follows the view; shadows follow the action
      const f = s.focus;
      near.userData.centre.set(f.x, f.z); far.userData.centre.set(s.wide.x, s.wide.z);
      near.visible = camera.position.y < 7;
      sun.target.position.set(s.shadow.x, 0, s.shadow.z); sun.position.copy(sun.target.position).add(sunFrom);
      renderer.render(scene, camera);
    }
  };
  return api;
}
export { clamp, lerp, smooth, band, around };
