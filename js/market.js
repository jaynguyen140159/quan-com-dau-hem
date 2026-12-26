// Chợ: hai sạp, chạm thùng hàng để mua.
import * as T from 'three';
import { ball, box, cyl, ring, lathe, mesh, gloss, raw, pile, person, cat, tree, house, kit } from './models.js';
import { FOOD, STALLS } from './data.js';
import { G, tw, rnd, ticks, island, calm, eye, game, snd } from './core.js';

function build(g, kinds, awning, homes, who) {
  island(g, 9.6, 11.5, '#a9dd76', '#c98f5f');
  g.add(mesh([[box(9.2, .1, 4.6, .05), '#f6cf98', [0, .02, 3.1]], ...homes.flatMap(a => house(...a)), ...tree(-4.1, -1.9, .9), ...tree(4.1, -1.7, 1, '#45ad63'), ...[-3.6, -2.4, 2.7, 3.7].map((x, i) => [ball(.28, 14), i % 2 ? '#ff8fb0' : '#ffd84d', [x, .2, 5]])]));
  const s = [[box(6.6, .9, 3.1, .2), '#e0854a', [0, .5, .9]], [box(6.8, .22, 3.3, .1), '#ffc77d', [0, .98, .9]]];
  for (let i = 0; i < 7; i++) s.push([box(.86, .72, .1, .05), i % 2 ? '#fff4e2' : awning, [-2.79 + i * .93, .5, 2.48]]); for (const x of [-3.2, 3.2]) s.push([cyl(.1, .1, 5.8, 16), '#fff4e2', [x, 2.8, -.7]]);
  for (let i = 0; i < 8; i++) { const c = i % 2 ? '#fff4e2' : awning, x = -3.15 + i * .9; s.push([box(.9, .16, 2.4, .06), c, [x, 5.75, .05], [.32, 0, 0]], [cyl(.45, .45, .15, 24), c, [x, 5.38, 1.22], [1.57, 0, 0]]) } g.add(mesh(s));
  const seller = person(who); seller.position.set(0, 1.92, -.95); seller.scale.setScalar(1.05); g.add(seller);
  const crates = kinds.map((id, i) => {
    const c = new T.Group(), row = i / 3 | 0; c.position.set((i % 3 - 1) * 2.15, row ? 1.02 : 1.75, row ? 1.95 : .1); c.rotation.x = .16; c.userData.id = id;
    c.add(mesh([[box(1.95, .5, 1.5, .1), '#b9713f', [0, .16, 0]], [box(1.75, .12, 1.3, .05), '#8f5229', [0, .4, 0]], [box(1.95, .12, .1, .04), '#e8a565', [0, .36, .76]]]));
    c.add(mesh(pile(raw(id), Array.from({ length: 8 }, (_, n) => [[(n % 3 - 1) * .55 + (n > 5 ? .28 : 0), n > 5 ? .98 : .66, n > 5 ? 0 : ((n / 3 | 0) - .5) * .6], [rnd(-.4, .2), rnd(-.5, .5), rnd(-.3, .3)], .62])), gloss)); g.add(c); return c;
  });
  const basket = mesh([[lathe([[0, 0], [.95, 0], [1.15, .75], [1.22, .8], [1.1, .82], [.9, .1], [0, .1]]), '#dca25c'], [ring(1.16, .08), '#b9713f', [0, .78, 0], [1.57, 0, 0]], [ring(1.05, .07, Math.PI), '#b9713f', [0, .8, 0]]]); basket.position.set(-1.2, .06, 4.2); g.add(basket);
  return { g, seller, crates, inBag: [], off: rnd(0, 3) };
}
export const stalls = [
  build(G[0], STALLS[0], '#f0452f', [[-3, -4.3, 2.7, 5.2, '#ffb3a1', '#e8573f'], [0, -4.6, 2.8, 6.4, '#ffe08a', '#2f9e94'], [3, -4.3, 2.7, 4.7, '#9fd8ef', '#e8573f']], { vrm: 'vivi', pic: 'a4', non: 1 }),
  build(G[1], STALLS[1], '#2f8fd0', [[-3, -4.3, 2.7, 4.7, '#c9e8a0', '#2f9e94'], [0, -4.6, 2.8, 6.1, '#ffc9d8', '#c94f7c'], [3, -4.3, 2.7, 5.3, '#ffe08a', '#e8573f']], { vrm: 'shibu', pic: 'b3' }),
];
const kitty = cat(); kitty.position.set(3.5, 0, 3.6); kitty.rotation.y = -.5; kitty.scale.setScalar(.95); G[1].add(kitty);
kit().then(put => {
  G[0].add(put('crate_carrots', [-3.7, .06, 2.7], .95, .3), put('crate_potatoes', [3.75, .06, 1.9], .95, -.25), put('crate_onions', [-3.8, .06, 1.2], .95, .1)); G[1].add(put('crate_lettuce', [-3.75, .06, 2.4], .95, .25));
}).catch(() => { });

export function clearBaskets() { for (const s of stalls) { s.inBag.forEach(m => s.g.remove(m)); s.inBag = [] } }
export async function toBasket(i, crate) {
  const s = stalls[i], p = crate.position, m = new T.Mesh(raw(crate.userData.id), gloss); m.castShadow = true; m.scale.setScalar(.7); s.g.add(m); s.inBag.push(m); s.seller.userData.mood(1); clearTimeout(s.t); s.t = setTimeout(() => s.seller.userData.mood(0), 1400);
  const n = s.inBag.length, a = n * 2.4, A = new T.Vector3(p.x, p.y + 1, p.z), Z = new T.Vector3(-1.2 + Math.cos(a) * .55, .55 + Math.min(n, 11) * .06, 4.2 + Math.sin(a) * .5); m.userData.id = crate.userData.id; await tw(.65, t => { m.position.lerpVectors(A, Z, t); m.position.y += Math.sin(t * Math.PI) * 2.5; m.rotation.y = t * 6.3 });
}
export function fromBasket(id) { for (const s of stalls) { const i = s.inBag.findLastIndex(m => m.userData.id == id); if (i >= 0) { const m = s.inBag.splice(i, 1)[0]; tw(.25, t => m.scale.setScalar(.7 * (1 - t) + .001)).then(() => s.g.remove(m)); return } } }
ticks.push((dt, t) => { if (game.scene > 1) return; const b = calm ? 0 : Math.sin(t * 2.4); stalls.forEach((s, i) => { if (!s.g.visible) return; s.seller.userData.tick(t + s.off, b * .04, eye.yaw); s.seller.scale.y = 1.05 + b * .012 }); kitty.scale.y = .95 + b * .02 });
