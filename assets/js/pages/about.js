/* About. 0 people and purpose, 1 Juan, 2 his words, 3 Felipe,
   4 the film and the philosophy, 5 come and meet us */
import { lerp, smooth, band, cameraPath, along, boardShot, still, chase, R } from '../path.js';

const SHOTS = {
  intro: {
    wide: { pos: [-3.6, .42, 5.6], look: [-.7, 2.25, -7], fov: 50, rect: [-.86, .88, -.02, .76], align: 'top' },
    tall: { pos: [-.9, .5, 7.4], look: [-.6, 1.9, -7], fov: 64, rect: [-.84, .86, .22, .74], align: 'top' }
  },
  juan: {
    wide: { pos: [15, 1.9, 4.4], look: [15, 2.75, -7.4], fov: 42, rect: [-.34, .9, -.06, .72], align: 'top', poster: [-.9, -.42, -.62, .7] },
    tall: { pos: [15, 1.9, 5.4], look: [15, 2.2, -7.4], fov: 62, rect: [-.88, .88, .42, .74], align: 'top', poster: [-.6, .6, -.26, .4] }
  },
  felipe: {
    wide: { pos: [31, 1.9, 4.4], look: [31, 3.1, -7.4], fov: 42, rect: [-.9, .34, -.12, .72], align: 'top', poster: [.44, .9, -.5, .74] },
    tall: { pos: [31, 1.9, 5.4], look: [31, 2.5, -7.4], fov: 62, rect: [-.88, .88, .42, .74], align: 'top', poster: [-.6, .6, -.22, .4] }
  },
  meet: {
    wide: { pos: [-2.4, 2.5, 8.2], look: [-.5, 2.05, -3.6], fov: 47, rect: [-.84, .84, 0, .74], align: 'top' },
    tall: { pos: [0, 4.2, 10.6], look: [0, 1.5, -3.6], fov: 60, rect: [-.88, .88, .28, .74], align: 'top' }
  }
};
const YEAR = still([10.8, 4.3, 3], [21.5, -.4, 3], 46, { pos: [8.4, 6.4, 3], look: [21, -2.6, 3], fov: 52 });
const YEAR_ON = still([12.4, 5.2, 3], [22, -.4, 3], 46, { pos: [9.2, 7, 3], look: [21.4, -2.6, 3], fov: 52 });
const SEVEN = still([3.1, 18.2, -.28], [3.1, 0, -.3], 35, { pos: [0, 25, 3.4], look: [0, 0, 3.38], fov: 46 });

const cameraAt = cameraPath([
  [0, SHOTS.intro], [.6, still([-2.9, .5, 5.2], [-.5, 2.2, -7], 50, 64)],
  [1.04, SHOTS.juan], [1.32, SHOTS.juan],
  [1.44, YEAR], [1.64, YEAR_ON], [1.74, SHOTS.juan], [1.94, SHOTS.juan],
  [2, still([.5, .95, 2.75], [-.2, 1.25, -3], 48, { pos: [.2, 1.1, 2.8], look: [0, 1.3, -3], fov: 68 }), 'cut'],
  [2.9, still([-.5, .85, 2.7], [.2, 1.2, -3], 48, { pos: [-.2, 1.0, 2.75], look: [0, 1.3, -3], fov: 68 })],
  [3, SHOTS.felipe, 'cut'], [3.3, SHOTS.felipe],
  [3.5, SEVEN], [3.92, SEVEN],
  [4.06, boardShot(180)], [4.24, boardShot(180)], [4.33, boardShot(90)], [4.46, boardShot(90)],
  [4.55, boardShot(0)], [4.68, boardShot(0)], [4.77, boardShot(-90)], [4.9, boardShot(-90)],
  [5.07, SHOTS.meet], [6, SHOTS.meet]
]);

const ballAt = (T, tall) => {
  if (T < 2) return along([[0, tall ? [-.6, R, 4.4] : [-1.25, R, 3.95]], [.6, tall ? [-.6, R, 4.4] : [-1.25, R, 3.95]], [1.02, [12.4, R, 1.4], 1.2], [1.34, [12.4, R, 1.4]], [1.64, [16.2, R, 3]], [1.76, [12.4, R, 1.4]], [2, [12.4, R, 1.4]]], T);
  if (T < 3) return [0, R, .35];
  return along([[3, [33.4, R, 1.4]], [3.3, [33.4, R, 1.4]], [3.48, [0, R, 0], 2], [5, [0, R, 0]], [5.07, [-.4, R, .4], .4], [6, [-.4, R, .4]]], T);
};

function moodAt(T) {
  return {
    night: band(T, 1.985, 1.999, 2.985, 2.999),
    black: Math.max(band(T, 1.955, 1.992, 2.008, 2.06), band(T, 2.955, 2.992, 3.008, 3.06)),
    fieldPaint: band(T, 1.1, 1.3, 1.9, 1.97),
    ringPaint: band(T, 3.28, 3.42, 3.93, 4.02),
    light: T > 1.39 && T < 1.69,
    cubeY: lerp(10.5, 4.15, band(T, 3.97, 4.1, 4.91, 5.05)),
    allGreen: T > 4.97 ? 1 : 0,
    murals: {
      intro: 1 - smooth(.86, .98, T), juan: band(T, .9, 1, 1.94, 1.98),
      felipe: band(T, 2.99, 3.01, 3.4, 3.48), meet: smooth(4.9, 4.99, T)
    }
  };
}

export default {
  shots: SHOTS, cameraAt, ballAt, moodAt,
  land: [0, .08, .1, .06, .08, .12],
  follow: T => T > .9 && T < 2 || T >= 3 && T < 3.4,
  world: {
    bare: true, // no cones or mannequins: this field only carries the year
    ringText: 'FELIPE RODRÍGUEZ. SEVEN COUNTRIES. ',
    field: [['2003', 17.6, 6]],
    board: ['video', ['LASTING', 'PROGRESS'], ['INDIVIDUAL', 'DEVELOPMENT'], ['BUILT', 'ON TRUST']],
    murals: {
      intro: { wide: ['The people', 'and purpose behind', 'Fútbol Premier.'], tall: ['The people', 'and purpose', 'behind Fútbol', 'Premier.'], lead: .96 },
      juan: { wide: ['Juan B.', 'Villacreces'] },
      felipe: { wide: ['Felipe', 'Rodríguez'], lead: 1.02 },
      meet: { wide: ['Get to know us', 'in person.'], tall: ['Get to', 'know us', 'in person.'] }
    },
    posters: { juan: 'juan', felipe: 'felipe' }
  },
  setup() {
    // the film plays on the scoreboard itself
    const video = document.getElementById('board-video'), btn = document.getElementById('board-play');
    video.controls = false; video.tabIndex = -1;
    const label = () => { btn.textContent = video.paused ? 'Play video' : 'Pause video'; };
    btn.onclick = () => { if (video.paused) video.play().catch(() => { video.controls = true; video.classList.add('shown'); }); else video.pause(); };
    for (const e of ['play', 'pause', 'ended']) video.addEventListener(e, label);
    return {
      stop: () => video.pause(),
      tick(T) { if (!video.paused && (T < 4 || T > 4.3)) video.pause(); },
      green(s, T, clock) {
        if (T > 2 && T < 3) return s.i === 0;
        if (T > 3.35 && T < 4) return s.i < 7; // seven countries, seven green lights
        return chase(s, clock);
      }
    };
  }
};
