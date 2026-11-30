/* Programs. 0 two experiences, 1 FR Training, 2 the three classes,
   3 Game Ready, 4 ICON Q and FAST FEET, 5 four skills, 6 which one fits */
import { clamp, lerp, smooth, band, around, cameraPath, along, dribble, lampShot, still, chase, R } from '../path.js';

const side = (x, rect) => ({
  wide: { pos: [x, 2.1, 10.4], look: [x, 2.5, -4], fov: 42, rect, align: 'top' },
  tall: { pos: [x, 2.6, 11.4], look: [x, 1.9, -4], fov: 52, rect: [-.88, .88, .3, .56], align: 'top' }
});
const SHOTS = {
  intro: {
    wide: { pos: [8.2, 4.2, 13], look: [8.2, 2.1, -4], fov: 50, rect: [-.9, .9, .12, .78], align: 'top' },
    tall: { pos: [4.5, 4.4, 13.1], look: [4.5, 1.2, -4], fov: 62, rect: [-.88, .88, .28, .76], align: 'top' }
  },
  fr: {
    wide: { pos: [15.6, 1.9, 4.4], look: [15.6, 2.75, -7.4], fov: 42, rect: [-.9, .34, -.1, .74], align: 'top', poster: [.44, .9, -.62, .72] },
    tall: { pos: [15.6, 1.9, 5.4], look: [15.6, 2.2, -7.4], fov: 62, rect: [-.88, .88, .4, .74], align: 'top', poster: [-.62, .62, -.3, .36] }
  },
  dev: side(20.5, [-.9, .9, .06, .6]),
  adv: side(30, [-.9, .9, .06, .6]),
  str: side(38.6, [-.9, .56, .06, .6]),
  ready: {
    wide: { pos: [-1.5, 2.5, 7.7], look: [-1.5, 1.75, -4], fov: 46, rect: [-.9, .9, .12, .7], align: 'top' },
    tall: { pos: [0, 1.7, 8.8], look: [0, 1.2, -4], fov: 58, rect: [-.88, .88, .3, .74], align: 'top' }
  },
  help: {
    wide: { pos: [1.5, 2.8, 8.6], look: [.9, 1.8, -3.6], fov: 46, rect: [-.9, .86, -.02, .74], align: 'top' },
    tall: { pos: [0, 4.2, 10.6], look: [0, 1.5, -3.6], fov: 60, rect: [-.88, .88, .26, .74], align: 'top' }
  }
};
const IQ_WIDE = still([-5.4, 1.75, 4.9], [-5.9, .55, -2.6], 48, { pos: [-7.9, 2.0, 7.2], look: [-7.9, .6, -2.6], fov: 60 });
const IQ_NEAR = still([-9.2, 1.3, 3.9], [-5.7, .45, -2.4], 46, { pos: [-8.8, 1.5, 5.4], look: [-7.9, .4, -2.6], fov: 60 });
const FEET = still([2.7, 3.3, 5.1], [.6, .25, 0], 44, { pos: [1.2, 5.2, 7.6], look: [0, -.5, 0], fov: 54 });

const cameraAt = cameraPath([
  [0, SHOTS.intro], [.72, still([9.4, 3.5, 12], [9.8, 1.9, -4], 48)],
  [1.05, SHOTS.fr], [1.86, SHOTS.fr],
  [2.06, side(17.5), 'line'], [2.34, side(26), 'line'], [2.62, side(34), 'line'], [2.8, side(38.6)], [2.97, side(38.6)],
  [3, SHOTS.ready, 'cut'], [3.84, still([-2.1, 2.3, 7.2], [-1.6, 1.7, -4], 46, { pos: [-.5, 1.7, 8.5], look: [0, 1.2, -4], fov: 58 })],
  [4.06, IQ_WIDE], [4.3, IQ_WIDE], [4.4, IQ_NEAR], [4.6, IQ_NEAR], [4.74, FEET], [4.93, FEET],
  [5.06, lampShot(0)], [5.2, lampShot(0)], [5.28, lampShot(90)], [5.42, lampShot(90)],
  [5.5, lampShot(180)], [5.64, lampShot(180)], [5.72, lampShot(270)], [5.9, lampShot(270)],
  [6.08, SHOTS.help], [7, SHOTS.help]
]);

/* Machines that play by themselves */
const ORDER = [1, 4, 2, 0, 3];
const iqLoop = clock => { const n = clock / 1.35, k = Math.floor(n); return { panel: ORDER[k % 5], u: n - k, k }; };
const STEPS = [0, 150, 270, 60, 210, 330, 120];
const feetLoop = clock => { const n = clock / .62, k = Math.floor(n); return { from: STEPS[k % 7], to: STEPS[(k + 1) % 7], u: n - k }; };

function ballAt(T, tall, clock, game) {
  if (T < 2) return along([[0, tall ? [4.5, R, 5.4] : [8.2, R, 5.6]], [.6, tall ? [4.5, R, 5.4] : [8.2, R, 5.6]], [1, [12.2, R, 1.2]], [1.8, [12.2, R, 1.2]], [2, [13, R, 3]]], T);
  if (T < 2.34) { const x = lerp(13, 24.4, (T - 2) / .34); return [x, R, dribble(x)]; }
  if (T < 2.64) { const x = lerp(24.4, 34.8, (T - 2.34) / .3); return [x, R, dribble(x)]; }
  if (T < 2.74) return [lerp(34.8, 35.6, smooth(2.64, 2.74, T)), R, 3];
  if (T < 3) {
    const u = clamp((T - 2.74) / .08);
    if (u < 1) return [lerp(35.6, 43.85, u), lerp(R, 1.6, u) + 2 * u * (1 - u), lerp(3, 4.5, u)];
    const d = smooth(2.85, 2.95, T);
    return [lerp(43.85, 43.1, d), lerp(1.6, R, d * d), 4.5];
  }
  if (T < 3.9) return [0, R, 0];
  if (T < 5) {
    const a = iqLoop(clock), p = game.world.IQ.panels[a.panel]?.pos, home = [-7.9, R, 1.5];
    let one = home;
    if (p) {
      const out = a.u < .34 ? (a.u / .34) ** 1.2 : 1 - smooth(.34, .95, a.u), reach = .9;
      one = [lerp(home[0], p.x, out * reach), R + (a.u < .34 ? 0 : .12 * Math.sin(Math.PI * (a.u - .34) / .66)), lerp(home[2], p.z, out * reach)];
    }
    const f = feetLoop(clock), A = around(f.from, 1.75), B = around(f.to, 1.75), e = smooth(.05, .8, f.u);
    const two = [lerp(A.x, B.x, e), R, lerp(A.z, B.z, e)];
    const start = smooth(3.9, 4.04, T), move = smooth(4.62, 4.73, T);
    const q = [0, 1, 2].map(i => lerp(lerp([0, R, 0][i], one[i], start), two[i], move));
    q[1] += 1.6 * 4 * start * (1 - start) + 1.8 * 4 * move * (1 - move);
    return q;
  }
  return along([[5, [0, R, 0]], [5.92, [0, R, 0]], [6.08, [.5, R, .6], .5], [7, [.5, R, .6]]], T);
}

function moodAt(T, clock) {
  return {
    night: T < 5.88 ? Math.max(band(T, 2.985, 2.999, 3.92, 4.06), .8 * band(T, 3.92, 4.06, 5.88, 6.05)) : .8 * (1 - smooth(5.88, 6.05, T)),
    black: band(T, 2.955, 2.992, 3.008, 3.06),
    netPush: T < 2.81 || T > 3 ? 0 : smooth(2.812, 2.825, T) * lerp(1, .12, smooth(2.84, 2.93, T)) * 1.05,
    lamps: lerp(1, .5, band(T, 4.95, 5.05, 5.9, 6)),
    iq: T > 3.95 && T < 4.68 ? iqLoop(clock).panel : -1,
    murals: {
      intro: 1 - smooth(.86, .98, T), fr: band(T, .9, 1.02, 1.9, 1.98),
      dev: band(T, 1.97, 2.03, 2.3, 2.35), adv: band(T, 2.34, 2.39, 2.6, 2.65), str: band(T, 2.64, 2.7, 2.97, 2.99),
      ready: band(T, 2.99, 3.02, 3.9, 4), help: smooth(5.95, 6.06, T)
    }
  };
}

export default {
  shots: SHOTS, cameraAt, ballAt, moodAt,
  land: [0, .08, .08, .08, .08, .08, .12],
  follow: T => T > 1.95 && T < 3 || T > 3.97 && T < 4.65,
  world: {
    iconq: true,
    prints: [[180, 'Fast', 'feet'], [120, 'Fast', 'feet'], [240, 'Fast', 'feet']],
    murals: {
      intro: { wide: ['Two training experiences.', 'One commitment', 'to development.'], tall: ['Two training', 'experiences.', 'One commitment', 'to development.'] },
      fr: { wide: ['The Felipe', 'Rodríguez', 'Experience.'], lead: 1 },
      dev: { wide: ['Development'] }, adv: { wide: ['Advanced'] }, str: { wide: ['Striker'] },
      ready: { wide: ['Prepare with purpose.', 'Perform with confidence.'], tall: ['Prepare', 'with purpose.', 'Perform with', 'confidence.'], neon: true },
      help: { wide: ['Not sure which', 'program is right', 'for your player?'], tall: ['Not sure', 'which program', 'is right for', 'your player?'] }
    },
    posters: { fr: 'felipe' }
  },
  setup(game) {
    let lastPass = -1;
    return {
      tick(T, dt, clock) {
        const a = iqLoop(clock);
        if (T > 4 && T < 4.65 && a.u > .34 && a.k !== lastPass) { lastPass = a.k; game.world.IQ.panels[a.panel].hit = 0; }
      },
      green(s, T, clock) {
        if (T > 4.66 && T < 5) return s.deg === feetLoop(clock).to;
        if (T > 5 && T < 5.95) return s.deg === (T < 5.24 ? 0 : T < 5.46 ? 90 : T < 5.68 ? 180 : 270);
        if (T > 6) return s.deg === 30 || s.deg === 330; // two lights for two programs
        return chase(s, clock);
      }
    };
  }
};
