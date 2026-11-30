/* Fútbol Premier: connects a page to the 3D world.
   Each page describes its own camera, ball, lights and games in assets/js/pages. */
const root = document.documentElement;
if (root.classList.contains('live')) {
  start().catch(err => { console.error(err); window.goFlat(); });
}

async function start() {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const [{ createWorld, RING, clamp, lerp, smooth, around }, { default: page }] =
    await Promise.all([import('./world.js'), import(`./pages/${document.body.dataset.page}.js`)]);
  // canvas lettering needs the real fonts, but never wait forever for them
  await Promise.race([
    Promise.all(['italic 900 60px Kanit', '800 30px "Schibsted Grotesk"'].map(f => document.fonts.load(f, 'ABC'))),
    new Promise(r => setTimeout(r, 3000))
  ]);
  if (!root.classList.contains('live')) return;

  const low = matchMedia('(pointer: coarse)').matches || innerWidth < 820;
  const canvas = $('#world');
  const world = createWorld(canvas, { low, cfg: page.world });
  const { camera, sensors } = world;
  const V3 = world.THREE.Vector3;
  world.video = $('#board-video');

  /* ---------- Size ---------- */
  let W = 0, H = 0, tall = null, dpr = Math.min(devicePixelRatio || 1, low ? 1.5 : world.light ? 1 : 1.75), tops = [];
  const scenes = $$('[data-scene]');
  const measure = () => { tops = scenes.map(s => [s.offsetTop, s.offsetHeight]); };
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const changed = w !== W || Math.abs(h - H) > 90; // ignore the phone address bar
    if (!changed && H) { measure(); return; }
    W = w; H = h;
    world.resize(W, H, dpr);
    const t = W / H < .95;
    const shots = Object.fromEntries(Object.entries(page.shots).map(([k, s]) => [k, t ? s.tall : s.wide]));
    world.paintWall(shots, t, W / H, !t && H < 620 ? .16 : 0);
    if (t !== tall) world.paintTurf(t);
    tall = t;
    measure();
  }
  resize();
  let resizeTimer;
  addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(resize, 120); });
  new ResizeObserver(measure).observe(document.body);

  /* ---------- Scroll to scene time ---------- */
  const scrollTime = () => {
    const y = scrollY;
    for (let i = scenes.length - 1; i >= 0; i--) if (y >= tops[i][0] - 1) return Math.min(i + (y - tops[i][0]) / tops[i][1], scenes.length);
    return 0;
  };
  const timeToScroll = t => { const i = Math.min(Math.floor(t), scenes.length - 1); return tops[i][0] + (t - i) * tops[i][1]; };
  const land = i => i + (page.land?.[i] || 0);
  let cur = scrollTime(), jumpAt = null, wipe = 0;

  function goTo(t) {
    closeMenu(false);
    if (Math.abs(t - cur) > 1.25) jumpAt = t; // far away: cut through black instead of racing past everything
    else scrollTo({ top: timeToScroll(t), behavior: 'smooth' });
  }
  const goScene = i => goTo(land(i));
  const sceneFor = hash => (hash ? scenes.findIndex(s => '#' + s.id === hash) : -1);
  const here = path => path.replace(/(index)?\.(php|html)$/, '').replace(/\/$/, '');
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href*="#"]');
    if (!a || a.classList.contains('skip') || here(a.pathname) !== here(location.pathname)) return;
    const i = sceneFor(a.hash);
    if (i < 0) { closeMenu(false); return; }
    e.preventDefault();
    history.replaceState(null, '', a.hash);
    goScene(i);
  });
  const wanted = new URLSearchParams(location.search).get('t');
  const linked = sceneFor(location.hash);
  if (wanted !== null || linked > 0) {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    cur = wanted !== null ? +wanted : land(linked);
    const place = () => scrollTo({ top: timeToScroll(cur), behavior: 'instant' });
    place();
    addEventListener('load', place, { once: true });
  }

  /* ---------- Page text ---------- */
  const beats = $$('[data-in]').map(el => {
    const i = scenes.indexOf(el.closest('[data-scene]'));
    return { el, i, a: i + +el.dataset.in, b: i + +el.dataset.out, on: null };
  });
  for (const b of beats) {
    // keyboard users: bring the scene to whatever receives focus
    b.el.addEventListener('focusin', () => { if (!b.on) scrollTo({ top: timeToScroll(Math.max(0, Math.min(b.a + .06, (b.a + b.b) / 2))), behavior: 'instant' }); });
  }
  $('.skip').addEventListener('click', e => {
    const b = beats.find(x => x.i === 1);
    if (!b) return;
    e.preventDefault(); goScene(1); b.el.setAttribute('tabindex', '-1'); b.el.focus({ preventScroll: true });
  });
  const signals = $$('.signals a').map(a => ({ a, at: sceneFor(a.hash) })).filter(s => s.at >= 0);

  /* ---------- Hitting a light ---------- */
  let play = {};
  const hits = sensors.map(s => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'hit'; b.hidden = true;
    b.onclick = () => play.strike?.(s);
    $('#hits').append(b);
    return b;
  });
  let shot = null, shake = 0;
  const impact = [];
  const game = {
    sensors, ball: world.ball, world, T: cur, hovering: false, goScene,
    get busy() { return !!shot; },
    onImpact: fn => impact.push(fn),
    /** Send the ball into a lamp. then() runs at the moment it lands. */
    kick(s, then, quick) {
      if (shot && !quick) return;
      shot = { t: 0, s, then, go: quick ? .17 : .3, back: quick ? .3 : .75, from: world.ball.position.clone(), done: false };
    }
  };
  $('#hits').addEventListener('pointerover', () => { game.hovering = true; });
  $('#hits').addEventListener('pointerout', () => { game.hovering = false; });
  play = page.setup?.(game) || {};

  /* ---------- Ring menu ---------- */
  const menu = $('#menu'), menuBtn = $('.ringbtn'), items = $$('#menu a');
  const behind = [$('main'), $('.foot'), $('#hits')];
  let menuOpen = false, menuMix = 0, aimDeg = null;
  function openMenu() {
    menuOpen = true; menu.hidden = false; play.stop?.();
    menuBtn.setAttribute('aria-expanded', 'true'); $('.lbl', menuBtn).textContent = 'Close';
    root.classList.add('menu-open'); behind.forEach(el => { el.inert = true; });
    items[0].focus({ preventScroll: true });
  }
  function closeMenu(refocus = true) {
    if (!menuOpen) return;
    menuOpen = false; menu.hidden = true; aimDeg = null;
    menuBtn.setAttribute('aria-expanded', 'false'); $('.lbl', menuBtn).textContent = 'Menu';
    root.classList.remove('menu-open'); behind.forEach(el => { el.inert = false; });
    if (refocus) menuBtn.focus({ preventScroll: true });
  }
  menuBtn.onclick = () => (menuOpen ? closeMenu() : openMenu());
  addEventListener('keydown', e => { if (e.key === 'Escape') { if (menuOpen) closeMenu(); else play.stop?.(); } });
  addEventListener('pageshow', e => { if (e.persisted) closeMenu(false); });
  for (const a of items) {
    const point = () => { aimDeg = +a.dataset.deg; };
    a.addEventListener('pointerenter', point); a.addEventListener('focus', point);
  }

  /* ---------- Frame ---------- */
  const CALM = { night: 0, black: 0, lamps: 1, ringPaint: 0, fieldPaint: 0, cubeY: 10.5, ghosts: 0, refine: 0, netPush: 0, allGreen: 0, iq: -1, light: false, murals: {} };
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  if (!low) addEventListener('pointermove', e => { mouse.x = e.clientX / W - .5; mouse.y = e.clientY / H - .5; }, { passive: true });
  const pos = new V3(), look = new V3(), v = new V3(), ballPos = new V3(), focus = new V3(), wide = new V3(), shade = new V3(), menuBall = new V3(0, .42, 0);
  const cut = $('#cut'), foot = $('.foot');
  let last = performance.now(), clock = 0, slow = 0, frames = 0, level = 0, lastT = cur;

  function update(now) {
    const raw = (now - last) / 1000; last = now;
    const dt = clamp(raw, 0, .05);
    clock += dt;
    if (document.hidden) return;

    // quality steps down if this device struggles
    if (raw < .2) { slow = lerp(slow, raw, .04); frames++; }
    if (frames > 90 && slow > .027 && level < 3) {
      level++; frames = 0; slow = .016;
      dpr = Math.max(.8, dpr * .78); world.resize(W, H, dpr); world.grassShare([1, .65, .42, .25][level]);
    }

    // scene time
    if (jumpAt !== null) {
      wipe = Math.min(1, wipe + dt * 5);
      if (wipe === 1) { cur = jumpAt; scrollTo({ top: timeToScroll(cur), behavior: 'instant' }); jumpAt = null; }
    } else {
      wipe = Math.max(0, wipe - dt * 2.6);
      const target = scrollTime();
      if (Math.abs(target - cur) > 2) cur = target; // scrollbar drag or browser find
      cur += (target - cur) * (1 - Math.exp(-dt * 7));
    }
    const T = game.T = cur, mood = { ...CALM, ...page.moodAt(T, clock) };
    const covered = foot.getBoundingClientRect().top < H * .04;
    play.tick?.(T, dt, clock);

    // text and header
    for (const b of beats) {
      const on = T >= b.a && T <= b.b && jumpAt === null;
      if (on !== b.on) { b.on = on; b.el.classList.toggle('on', on); }
    }
    let active = signals[0];
    for (const s of signals) if (T >= s.at - .04) active = s;
    for (const s of signals) {
      const state = String(s === active);
      if (s.a.getAttribute('aria-current') !== state) s.a.setAttribute('aria-current', state);
    }
    root.classList.toggle('dark', !menuOpen && (mood.night > .5 || mood.light || mood.ringPaint > .5));

    // camera
    menuMix += ((menuOpen ? 1 : 0) - menuMix) * (1 - Math.exp(-dt * 6));
    if (menuMix < .002) menuMix = 0;
    const view = page.cameraAt(T, tall);
    pos.set(...view.pos); look.set(...view.look);
    let fov = view.fov;
    mouse.sx += (mouse.x - mouse.sx) * dt * 4; mouse.sy += (mouse.y - mouse.sy) * dt * 4;
    if (menuMix) {
      const m = smooth(0, 1, menuMix);
      pos.lerp(v.set(0, tall ? 21.5 : 17, .03), m); look.lerp(v.set(0, 0, 0), m); fov = lerp(fov, 36, m);
    }
    const sway = (1 - menuMix) * (page.sway ?? 1);
    // looking straight down, the view slides instead of turning
    const above = smooth(6, 10, pos.y);
    pos.x += mouse.sx * .16 * sway; look.x += mouse.sx * .16 * sway * above;
    pos.y -= mouse.sy * .1 * sway;
    shake *= Math.exp(-dt * 9);
    pos.y += Math.sin(clock * 90) * shake * .03;
    camera.position.copy(pos); camera.up.set(0, 1, 0); camera.lookAt(look);
    camera.fov = fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();

    // ball
    ballPos.set(...page.ballAt(T, tall, clock, game));
    if (Math.abs(T - lastT) > .4 && shot) shot = null;
    if (shot) {
      const s = shot; s.t += dt;
      v.copy(s.s.pos).multiplyScalar((RING.r - .42) / RING.r); v.y = RING.lampY;
      if (s.t < s.go) {
        const u = s.t / s.go;
        ballPos.lerpVectors(s.from, v, u * (1.4 - .4 * u)); ballPos.y += .18 * 4 * u * (1 - u);
      } else {
        if (!s.done) { s.done = true; s.s.hit = 0; shake = 1; impact.forEach(fn => fn()); s.then?.(); }
        const u = clamp((s.t - s.go) / s.back);
        const end = ballPos.clone(), e = 1 - (1 - u) * (1 - u);
        ballPos.lerpVectors(v, end, e); ballPos.y = lerp(v.y, end.y, e) + .3 * 4 * u * (1 - u) * (1 - u);
        if (u >= 1 && shot === s) shot = null;
      }
    }
    if (menuMix > .01) {
      if (aimDeg !== null) v.copy(around(aimDeg, 2.1, .42)); else v.set(0, .42, 0);
      menuBall.lerp(v, 1 - Math.exp(-dt * 7));
      ballPos.lerp(menuBall, smooth(0, .6, menuMix));
    } else menuBall.set(0, .42, 0);
    world.placeBall(ballPos, Math.abs(T - lastT) > .4);
    lastT = T;

    // which lights can be seen and reached
    const playing = !menuOpen && !covered && jumpAt === null && !!play.playable?.(T);
    const zone = { x: tall ? .86 : .95, lo: tall ? -.62 : -.95 };
    for (const s of sensors) {
      v.copy(s.pos).project(camera);
      const facing = page.fromAbove || s.pos.x * (camera.position.x - s.pos.x) + s.pos.z * (camera.position.z - s.pos.z) < 0;
      s.onScreen = playing && facing && v.z < 1 && Math.abs(v.x) < zone.x && v.y > zone.lo && v.y < .8;
      s.sx = (v.x * .5 + .5) * W; s.sy = (.5 - v.y * .5) * H;
      s.size = clamp(H / Math.tan(camera.fov * Math.PI / 360) * .27 / camera.position.distanceTo(s.pos), 46, 150);
    }
    for (const s of sensors) {
      const green = menuOpen ? aimDeg !== null && s.deg === aimDeg : mood.allGreen ? true : play.green?.(s, T, clock, mood);
      s.target = green ? 1 : 0;
    }

    // real buttons over the lamps
    sensors.forEach((s, k) => {
      const el = hits[k], usable = s.onScreen && !!play.usable?.(s, T);
      if (el.hidden === usable) el.hidden = !usable;
      if (!usable) return;
      el.style.transform = `translate(${s.sx.toFixed(1)}px,${s.sy.toFixed(1)}px)`;
      el.style.setProperty('--s', s.size.toFixed(0) + 'px');
      const name = play.name(s, T);
      if (el.getAttribute('aria-label') !== name) el.setAttribute('aria-label', name);
      el.classList.toggle('go', s.target === 1);
      el.classList.toggle('hint', !!play.hint?.(T));
    });

    if (menuOpen && !tall) for (const a of items) {
      v.copy(around(+a.dataset.deg, 4.35)); v.x *= 1.42; v.project(camera);
      a.style.left = `${((v.x * .5 + .5) * W).toFixed(1)}px`; a.style.top = `${((.5 - v.y * .5) * H).toFixed(1)}px`;
    }

    cut.style.opacity = menuOpen ? 0 : Math.max(mood.black, smooth(0, 1, wipe)).toFixed(3);
    if (covered && !menuMix) return;

    // what the grass and the shadows should follow
    const up = smooth(4, 8, camera.position.y);
    v.subVectors(look, pos).setY(0); if (v.lengthSq() > 1e-6) v.normalize();
    focus.copy(pos).addScaledVector(v, 2.5);
    wide.copy(pos).addScaledVector(v, 7).lerp(look, up);
    const follow = !!page.follow?.(T);
    shade.copy(pos).addScaledVector(v, 4).lerp(follow ? ballPos : v.set(0, 0, 0), follow ? .5 : 1);
    world.setGhosts(menuOpen ? 0 : mood.ghosts, mood.refine);
    world.net.uPush.value = mood.netPush;
    const open = 1 - menuMix;
    world.render({
      ...mood, night: mood.night * open, ringPaint: mood.ringPaint * open, fieldPaint: mood.fieldPaint * open,
      cubeY: lerp(mood.cubeY, 10.5, smooth(0, .25, menuMix)), allGreen: menuOpen ? 0 : mood.allGreen,
      ballOn: mood.ghosts > .02 && menuMix < .5 ? 0 : 1, focus, wide, shadow: shade
    }, dt, clock);
  }
  // prepare every material now, so nothing stutters the first time it appears
  world.renderer.compile(world.scene, camera);
  // draw one frame straight away, so a failure is caught by the still version
  update(performance.now());
  world.renderer.setAnimationLoop(update);
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); location.reload(); }, { once: true });
  root.classList.remove('loading');
  root.classList.add('ready');
}
