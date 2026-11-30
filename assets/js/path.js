/* Fútbol Premier: helpers every page uses to describe its camera and ball. */
import { clamp, lerp, smooth, band, around } from './kit.js';
export { clamp, lerp, smooth, band, around };

export const R = .42;
export const xyz = v => [v.x, v.y, v.z];
export const mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ease = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** One camera position. Pass a wider lens, or a whole second framing, for phones. */
export const still = (pos, look, fov, tall) => ({
  wide: { pos, look, fov },
  tall: typeof tall === 'object' ? tall : { pos, look, fov: tall || fov + 20 }
});

/** keys: [time, shot, mode]. 'line' moves at a steady speed, 'cut' jumps. */
export function cameraPath(keys) {
  return (T, tall) => {
    const pick = s => (tall ? s.tall : s.wide);
    let i = 0;
    while (i < keys.length - 2 && T >= keys[i + 1][0]) i++;
    const [t0, a, m0] = keys[i], [t1, b, m1] = keys[i + 1];
    let u = clamp((T - t0) / (t1 - t0));
    if (m1 === 'cut') u = 0;
    else if (!(m0 === 'line' && m1 === 'line')) u = ease(u);
    const A = pick(a), B = pick(b);
    return { pos: mix3(A.pos, B.pos, u), look: mix3(A.look, B.look, u), fov: lerp(A.fov, B.fov, u) };
  };
}

/** keys: [time, [x, y, z], height of the hop on the way there]. */
export function along(keys, T) {
  let i = 0;
  while (i < keys.length - 2 && T >= keys[i + 1][0]) i++;
  const [t0, a] = keys[i], [t1, b, arc = 0] = keys[i + 1];
  const u = smooth(t0, t1, T), p = mix3(a, b, u);
  p[1] += arc * 4 * u * (1 - u);
  return p;
}

/** Slalom through the cones (x 16 to 24) and the mannequins (x 26 to 34). */
export const dribble = x => 3
  + .95 * Math.sin(Math.PI * (x - 16) / 2) * band(x, 15.4, 16.6, 23.4, 24.4)
  + 1.15 * Math.sin(Math.PI * (x - 26.75) / 2.5) * band(x, 26.2, 27.8, 33.1, 34.2);

/** Very close to one lamp. side puts the lamp left (1) or right (-1) of the frame. */
export const lampShot = (deg, side = 1) => ({
  wide: { pos: xyz(around(deg - 4 * side, 2.08, .57)), look: xyz(around(deg + 6 * side, 3, .55)), fov: 40 },
  tall: { pos: xyz(around(deg, 1.9, .5)), look: xyz(around(deg, 3, .36)), fov: 56 }
});

/** Looking up at one face of the hanging scoreboard. */
export const boardShot = deg => ({
  wide: { pos: xyz(around(deg + 13, 6.1, 1.35)), look: [0, 4.5, 0], fov: 60 },
  tall: { pos: xyz(around(deg + 5, 6.25, 1.3)), look: [0, 3.5, 0], fov: 92 }
});

/** The wandering green light used whenever nothing else is going on. */
export const chase = (s, clock, pace = .55) => s.i === Math.floor(clock / pace) % 12;
