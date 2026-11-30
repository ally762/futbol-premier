/* Contact. Eight answers, eight lamps. Each one you complete turns green. */
import { smooth, still, R } from '../path.js';

const SHOTS = {
  desk: {
    wide: { pos: [3.1, 5.4, 9.2], look: [3.1, 1.35, -2.2], fov: 46, rect: [-.9, .02, .06, .66], align: 'top' },
    tall: { pos: [0, 5.4, 11.6], look: [0, -2.9, -2.4], fov: 62, rect: [-.88, .88, .56, .8], align: 'top' }
  }
};
const LAMPS = [8, 9, 10, 11, 0, 1, 2, 3]; // the lamps you can see, left to right
let sent = false;

export default {
  shots: SHOTS,
  cameraAt: (T, tall) => (tall ? SHOTS.desk.tall : SHOTS.desk.wide),
  ballAt: () => [0, R, .5],
  moodAt: T => ({ allGreen: sent ? 1 : 0, murals: { desk: 1 - smooth(1.4, 1.8, T) } }),
  world: {
    murals: { desk: { wide: ['Let’s find', 'the right', 'training', 'experience.'], tall: ['Let’s find the', 'right training', 'experience.'] } }
  },
  setup(game) {
    const fields = [...document.querySelectorAll('[data-lamp]')];
    const done = fields.map(() => false);
    const check = (i, play) => {
      const el = fields[i], ok = el.value.trim() !== '' && el.checkValidity();
      if (ok && !done[i] && play) { const s = game.sensors[LAMPS[i]]; if (game.busy) s.hit = 0; else game.kick(s); }
      done[i] = ok;
    };
    fields.forEach((el, i) => {
      el.addEventListener('change', () => check(i, true));
      el.addEventListener('input', () => { if (done[i]) check(i, false); });
      check(i, false);
    });
    document.addEventListener('inquiry-sent', () => { sent = true; });
    return { green: s => { const i = LAMPS.indexOf(s.i); return i >= 0 && done[i]; } };
  }
};
