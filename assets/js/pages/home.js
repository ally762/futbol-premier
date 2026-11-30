/* Home. Time runs in scenes: 2.5 is halfway through the third scene.
   0 start, 1 around your player, 2 approach, 3 principles,
   4 FR Training, 5 Game Ready, 6 why families, 7 contact */
import { clamp, lerp, smooth, band, around, cameraPath, along, dribble, boardShot, still, chase, xyz, R } from '../path.js';
import { heroLights, makeDrill } from '../play.js';

/** Every shot has a wide-screen and a phone framing. rect = where its wall words sit, in screen space. */
const SHOTS = {
  hero: {
    wide: { pos: [0, .98, 2.75], look: [0, 1.5, -4], fov: 44, rect: [-.9, .62, -.02, .8], align: 'bottom' },
    tall: { pos: [0, 1.0, 2.85], look: [0, .2, -4], fov: 66, rect: [-.88, .88, .33, .78], align: 'bottom' }
  },
  over: {
    wide: { pos: [3.1, 18.6, -.48], look: [3.1, 0, -.5], fov: 35 },
    tall: { pos: [0, 25, 3.4], look: [0, 0, 3.38], fov: 46 }
  },
  overIn: {
    wide: { pos: [2.9, 17.6, -.48], look: [2.9, 0, -.5], fov: 35 },
    tall: { pos: [0, 24.4, 3.3], look: [0, 0, 3.28], fov: 46 }
  },
  focus: {
    wide: { pos: [-.15, .5, 2.2], look: [-.05, .92, -1], fov: 46, rect: [-.9, .2, .06, .78], align: 'bottom' },
    tall: { pos: [0, .55, 2.5], look: [0, 1.05, -1], fov: 64, rect: [-.88, .88, .3, .72], align: 'bottom' }
  },
  practice: {
    wide: { pos: [0, 2.35, 5.6], look: [0, 1.2, -3], fov: 44, rect: [-.62, .62, .25, .8], align: 'top' },
    tall: { pos: [0, 3.6, 7.6], look: [0, 1.5, -3], fov: 60, rect: [-.88, .88, .34, .72], align: 'top' }
  },
  refine: {
    wide: { pos: [2.6, 2.0, 4.9], look: [-.1, 1.15, -3], fov: 44, rect: [-.5, .75, .25, .8], align: 'top' },
    tall: { pos: [1.2, 3.0, 7], look: [0, 1.5, -3], fov: 60, rect: [-.85, .85, .34, .72], align: 'top' }
  },
  felipe: {
    wide: { pos: [15.6, 1.9, 4.4], look: [15.6, 2.75, -7.4], fov: 42, rect: [-.9, .34, -.12, .74], align: 'top', poster: [.44, .9, -.62, .72] },
    tall: { pos: [15.6, 1.9, 5.4], look: [15.6, 2.2, -7.4], fov: 62, rect: [-.88, .88, .42, .72], align: 'top', poster: [-.62, .62, -.28, .4] }
  },
  ready: {
    wide: { pos: [0, 1.02, 2.8], look: [0, .62, -4], fov: 48, rect: [-.9, .9, .34, .8], align: 'bottom' },
    tall: { pos: [0, 1.35, 3.3], look: [0, .35, -4], fov: 68, rect: [-.88, .88, .4, .76], align: 'bottom' }
  },
  finale: {
    wide: { pos: [-.7, 3.0, 8.4], look: [-.2, 1.85, -3.6], fov: 46, rect: [-.9, .72, -.02, .74], align: 'top' },
    tall: { pos: [0, 4.2, 10.6], look: [0, 1.7, -3.6], fov: 60, rect: [-.88, .88, .24, .74], align: 'top' }
  }
};

const panel = deg => ({
  wide: { pos: xyz(around(deg + 4, 5.35, .62)), look: xyz(around(deg, 3, .5)), fov: 38 },
  tall: { pos: xyz(around(deg, 7.1, .95)), look: xyz(around(deg, 3, .42)), fov: 50 }
});

const cameraAt = cameraPath([
  [0, SHOTS.hero], [.42, SHOTS.hero],
  [1.04, SHOTS.over], [1.62, SHOTS.overIn],
  [2.06, SHOTS.focus], [2.26, SHOTS.focus],
  [2.38, SHOTS.practice], [2.58, SHOTS.practice],
  [2.68, SHOTS.refine], [2.86, SHOTS.refine],
  [2.97, still([1.6, 2.7, 5.8], [0, .6, 1], 44)],
  [3.06, panel(180)], [3.17, panel(180)], [3.24, panel(150)], [3.35, panel(150)], [3.42, panel(120)], [3.53, panel(120)],
  [3.60, panel(90)], [3.71, panel(90)], [3.78, panel(60)], [3.9, panel(60)],
  [3.98, still([8.4, 1.8, 2.6], [14, 2, -3], 44)],
  [4.06, SHOTS.felipe], [4.27, SHOTS.felipe],
  [4.35, still([6.2, 3.3, 4.5], [14.6, .1, 3.2], 44), 'line'],
  [4.54, still([18, 3.2, 4.8], [26.3, .1, 3.2], 44), 'line'],
  [4.74, still([28.4, 3.2, 4.9], [36.6, .2, 3.2], 44), 'line'],
  [4.8, still([31, 3.0, 4.9], [41, .9, 4.2], 46)],
  [4.88, still([37.2, 1.35, 5.6], [43, 1.5, 5.1], 50)], [4.97, still([37.7, 1.3, 5.5], [43, 1.45, 5.1], 50)],
  [5, SHOTS.ready, 'cut'], [5.82, SHOTS.ready],
  [6.06, boardShot(180)], [6.2, boardShot(180)], [6.29, boardShot(90)], [6.42, boardShot(90)],
  [6.51, boardShot(0)], [6.64, boardShot(0)], [6.73, boardShot(-90)], [6.88, boardShot(-90)],
  [7.06, SHOTS.finale], [8, SHOTS.finale]
]);

/* ---------- The ball ---------- */
const heroSpot = tall => (tall ? [.72, R, .55] : [1.36, R, .2]);

function ballAt(T, tall, time) {
  const h = heroSpot(tall);
  if (T < .5) {
    const u = (time * .95) % 1, y = R + (tall ? .5 : 1.02) * 4 * u * (1 - u);
    return [h[0], lerp(y, R, smooth(.3, .5, T)), h[2]];
  }
  const spot = tall ? [.1, R, 1.2] : [-.42, R, .82];
  const start = [0, R * .8, 2.05];
  const keys = [
    [.5, h], [1.0, [0, R, 0], .9], [1.72, [0, R, 0]], [2.04, spot, .5], [2.28, spot], [2.37, start, .2], [2.88, start],
    [3, [0, R, 0], .5], [3.88, [0, R, 0]], [4.02, [8, R, 3], 2.1], [4.28, [10, R, 3]]
  ];
  if (T <= 4.28) return along(keys, T);
  if (T < 4.54) { const x = lerp(10, 24.2, (T - 4.28) / .26); return [x, R, dribble(x)]; }
  if (T < 4.74) { const x = lerp(24.2, 34.6, (T - 4.54) / .2); return [x, R, dribble(x)]; }
  if (T < 4.8) return [lerp(34.6, 35.6, smooth(4.74, 4.8, T)), R, 3];
  if (T < 5) {
    const u = clamp((T - 4.8) / .075);
    if (u < 1) return [lerp(35.6, 43.85, u), lerp(R, 1.6, u) + .5 * 4 * u * (1 - u), lerp(3, 4.5, u)];
    const d = smooth(4.9, 4.97, T);
    return [lerp(43.85, 43.1, d), lerp(1.6, R, d * d), 4.5];
  }
  const drill = tall ? [0, R, 1.35] : [.12, R, 1.3];
  return along([[5, drill], [5.84, drill], [6.06, [0, R, 0], .4], [6.95, [0, R, 0]], [7.06, [.3, R, -.2], .3], [8, [.3, R, -.2]]], T);
}

function moodAt(T) {
  const night = band(T, 4.985, 4.999, 5.84, 6.03);
  return {
    night,
    black: band(T, 4.955, 4.992, 5.008, 5.06),
    lamps: 1,
    ringPaint: band(T, .55, .95, 1.75, 2.02),
    fieldPaint: smooth(2.95, 3.3, T),
    cubeY: lerp(10.5, 4.15, band(T, 5.86, 6.1, 6.9, 7.04)),
    ghosts: band(T, 2.36, 2.56, 2.87, 2.93),
    refine: smooth(2.6, 2.74, T),
    netPush: T < 4.86 || T > 5 ? 0 : smooth(4.862, 4.878, T) * lerp(1, .12, smooth(4.885, 4.96, T)) * 1.05,
    allGreen: T > 6.96 ? 1 : 0,
    murals: {
      hero: 1 - smooth(.95, 1.1, T),
      focus: band(T, 1.95, 2.06, 2.27, 2.33),
      practice: band(T, 2.32, 2.38, 2.59, 2.63),
      refine: band(T, 2.63, 2.69, 2.88, 2.95),
      felipe: band(T, 3.5, 3.6, 4.9, 4.95),
      ready: band(T, 4.99, 5.02, 5.9, 6.04),
      finale: smooth(6.9, 6.98, T)
    }
  };
}

export default {
  shots: SHOTS, cameraAt, ballAt, moodAt,
  land: [0, .12, .1, .1, .06, .08, .12, .12],
  follow: T => T > 3.95 && T < 5,
  world: {
    ringText: 'SUPPLEMENTAL TRAINING, BUILT AROUND YOUR PLAYER. ', ringInner: ['4', '14'],
    field: [['DEVELOPMENT', 13.8, 2.6], ['ADVANCED', 23.9, 3], ['STRIKER', 33.9, 2.7]],
    prints: [
      [180, 'Practice', 'with a clear', 'objective'], [150, 'Coaching', 'guidance and', 'meaningful', 'feedback'],
      [120, 'Repetition', 'that encourages', 'learning'], [90, 'Attention', 'to the individual', 'player'],
      [60, 'Development', 'connected to', 'the demands', 'of soccer']
    ],
    board: [['PERSONAL', 'ATTENTION'], ['PURPOSEFUL', 'TRAINING'], ['EXPERIENCED', 'LEADERSHIP'], ['INDIVIDUAL', 'DEVELOPMENT']],
    murals: {
      hero: { wide: ['More than', 'practice.'], tall: ['More', 'than', 'practice.'] },
      focus: { wide: ['Focus'] }, practice: { wide: ['Practice'] }, refine: { wide: ['Refine'] },
      felipe: { wide: ['Felipe', 'Rodríguez'], lead: 1.02 },
      ready: { wide: ['Game ready'], tall: ['Game', 'ready'], neon: true },
      finale: { wide: ['Find the right', 'training experience', 'for your player.'], tall: ['Find the', 'right training', 'experience for', 'your player.'] }
    },
    posters: { felipe: 'felipe' }
  },
  setup(game) {
    const drill = makeDrill(game, T => T > 4.98 && T < 5.86), hero = heroLights(game);
    return {
      stop: drill.stop,
      tick(T, dt) { drill.tick(T); if (T < .9) hero.tick(dt); },
      strike(s) {
        if (drill.playing) drill.hit(s);
        else game.kick(s, game.T < .5 ? () => setTimeout(() => game.goScene(1), 260) : null);
      },
      green(s, T, clock, mood) {
        if (T > 4.97 && T < 5.9) return drill.playing ? s === drill.light : chase(s, clock, 1.1);
        if (T < .9) return s.i === hero.current;
        if (T > 2.3 && T < 2.95) return s.i === 0 && mood.refine > .7;
        return chase(s, clock);
      },
      playable: T => T < .4 || (T > 5.02 && T < 5.8) || T > 7.04,
      usable: (s, T) => T > 7 || (T < .5 ? s.target === 1 : drill.playing),
      hint: T => T < .3,
      name: (s, T) => (T < .5 ? 'Hit the green light to continue' : `Light ${s.i + 1}, ${s.target ? 'green' : 'red'}`)
    };
  }
};
