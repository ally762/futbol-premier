/* Fútbol Premier: the things visitors can play. */
const $ = s => document.querySelector(s);

/** The wandering green light on the home page. It waits while someone is aiming. */
export function heroLights(game) {
  let timer = 0;
  const self = {
    current: 11,
    tick(dt) {
      timer += dt;
      const b = game.ball.position;
      const pool = game.sensors.filter(s => s.onScreen && Math.hypot(s.pos.x - b.x, s.pos.z - b.z) > 1.4);
      if (pool.length && (!game.sensors[self.current].onScreen || (timer > 3.4 && !game.hovering && !game.busy))) {
        timer = 0;
        const others = pool.filter(s => s.i !== self.current);
        self.current = (others[Math.floor(Math.random() * others.length)] || pool[0]).i;
      }
    }
  };
  return self;
}

/** Five green lights, as fast as you can. */
export function makeDrill(game, inScene) {
  const root = document.documentElement;
  const num = $('#drill-num'), msg = $('#drill-msg'), btn = $('#drill-start');
  const intro = msg.textContent;
  let round = 0, at = 0, times = [], timer = 0, lastLight = null, done = false;
  const d = { playing: false, light: null, hit, stop, tick };

  // sound is off until someone asks for it
  let audio = null, sound = false;
  const sb = document.createElement('button');
  sb.type = 'button'; sb.className = 'sound'; sb.textContent = 'Sound off'; sb.setAttribute('aria-pressed', 'false');
  $('#drill div').append(sb);
  const thump = () => {
    if (!sound || !audio) return;
    const t = audio.currentTime, o = audio.createOscillator(), g = audio.createGain();
    o.frequency.setValueAtTime(170, t); o.frequency.exponentialRampToValueAtTime(48, t + .16);
    g.gain.setValueAtTime(.5, t); g.gain.exponentialRampToValueAtTime(.001, t + .22);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .24);
  };
  sb.onclick = () => {
    sound = !sound;
    sb.textContent = sound ? 'Sound on' : 'Sound off'; sb.setAttribute('aria-pressed', sound);
    if (sound) { audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); thump(); }
  };
  game.onImpact(thump);

  function next() {
    if (!d.playing) return;
    d.light = null;
    if (round >= 5) {
      const avg = Math.round(times.reduce((a, b) => a + b, 0) / times.length);
      d.playing = false; done = true; root.classList.remove('drilling');
      num.textContent = avg;
      msg.textContent = `${avg} milliseconds on average. Your best was ${Math.min(...times)}. This is a small website game, not a reading from the real equipment.`;
      btn.textContent = 'Play again'; btn.focus({ preventScroll: true });
      return;
    }
    timer = setTimeout(() => {
      const pool = game.sensors.filter(s => s.onScreen && s !== lastLight);
      if (!pool.length) { stop(); return; }
      d.light = lastLight = pool[Math.floor(Math.random() * pool.length)];
      at = performance.now();
    }, 550 + Math.random() * 900);
  }
  function hit(s) {
    if (s !== d.light) { msg.textContent = 'That one is red. Wait for green.'; s.hit = 0; return; }
    const ms = Math.round(performance.now() - at);
    times.push(ms); round++; d.light = null;
    num.textContent = ms;
    msg.textContent = `${ms} milliseconds. ${round < 5 ? `${5 - round} to go.` : ''}`;
    game.kick(s, next, true);
  }
  function stop() {
    clearTimeout(timer);
    if (d.playing || done) { num.textContent = '5'; msg.textContent = intro; btn.textContent = 'Start the drill'; }
    d.playing = done = false; d.light = null; root.classList.remove('drilling');
  }
  function tick(T) { if ((d.playing || done) && !inScene(T)) stop(); }
  btn.onclick = () => {
    clearTimeout(timer);
    d.playing = true; done = false; d.light = lastLight = null; round = 0; times = [];
    num.textContent = '0'; msg.textContent = 'Wait for green.';
    root.classList.add('drilling');
    next();
  };
  return d;
}
