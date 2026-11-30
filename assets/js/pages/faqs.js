/* FAQs. Eleven questions and one invitation to ask: twelve lamps, one each. */
import { around, still, R } from '../path.js';

const VIEW = still([5.15, 17.9, .02], [5.15, 0, 0], 37, { pos: [0, 27.5, 5.6], look: [0, 0, 5.58], fov: 46 });
const spot = { x: 0, z: 0 };
let chosen = 0;

export default {
  shots: {},
  fromAbove: true,
  sway: .5,
  cameraAt: (T, tall) => (tall ? VIEW.tall : VIEW.wide),
  ballAt() {
    const p = around(chosen * 30, 2.15);
    spot.x += (p.x - spot.x) * .12; spot.z += (p.z - spot.z) * .12;
    return [spot.x, R, spot.z];
  },
  moodAt: () => ({ ringPaint: 1 }),
  world: { ringText: 'YOUTH SOCCER TRAINING QUESTIONS, ANSWERED. ', ringTurn: .8 },
  setup(game) {
    const items = [...document.querySelectorAll('[data-lamp]')];
    const names = items.map(el => (el.querySelector('h3, h2')).textContent.trim());
    items.forEach((el, i) => {
      el.addEventListener('toggle', () => { if (el.open) chosen = i; });
      el.addEventListener('pointerenter', () => { if (!items.some(x => x.open && x !== el)) chosen = i; });
    });
    chosen = Math.max(0, items.findIndex(el => el.open));
    return {
      strike(s) {
        const el = items[s.i];
        chosen = s.i;
        if (el.tagName === 'DETAILS') el.open = true;
        game.kick(s);
        (el.querySelector('summary, a') || el).focus({ preventScroll: true });
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      },
      green: s => s.i === chosen,
      playable: () => true,
      usable: () => true,
      name: s => names[s.i]
    };
  }
};
