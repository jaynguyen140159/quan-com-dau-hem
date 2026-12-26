// Xe phường tới: chạm bàn, ghế, xe đẩy, dù, bảng hiệu để dọn vào hẻm trước khi xe tới nơi.
import * as T from 'three';
import { ball, box, cyl, cap, ring, lathe, mesh, gloss, tree } from './models.js';
import { plasticTable, plasticStool, COLORS, umbrella, sign, oldHouse, pole } from './places.js';
import { G, tw, wait, rnd, ticks, tags, calm, game, snd, pop } from './core.js';

const g = G[4], p = [[box(13, 1, 6.2, .1), '#c9c4bb', [0, -.5, -1.4]], [box(13, .3, .3, .05), '#efe9dc', [0, -.1, 1.75]], [box(13, .8, 4.2, .1), '#5d5a66', [0, -.65, 3.9]], [box(12.7, 1.2, 10, .3), '#8f8a82', [0, -1.6, 1]]];
for (let x = 0; x < 9; x++) for (let z = 0; z < 4; z++) p.push([box(1.38, .06, 1.38, .03), (x + z) % 2 ? '#d8d2c6' : '#c8a79a', [-5.8 + x * 1.45, .01, -3.6 + z * 1.45]]); for (let i = 0; i < 6; i++) p.push([box(1.2, .04, .16, .02), '#fff4d8', [-5 + i * 2.1, -.24, 4.1]]);
p.push(...oldHouse(-6, -5, 2.6, 6.4, '#f2a98a'), ...oldHouse(-.2, -5, 4.2, 7, '#f6cf6a'), ...oldHouse(4.6, -5, 4.6, 6, '#8fd0c0', '#c98a6a'), [box(2, 5.4, .3, .05), '#4b4456', [-3.5, 2.7, -5.4]], [box(2.2, .5, .8, .08), '#d98b56', [-3.5, 4.6, -4.7]], [box(1.7, .04, 1.6, .02), '#6a6374', [-3.5, .03, -4.4]], ...pole(5.7, -3.7)); g.add(mesh(p));
const alley = sign('HẺM 12', 1.5, .42, '#2456a6', '#fff'); alley.position.set(-3.5, 4.62, -4.25); g.add(alley);

const truck = new T.Group(); { // xe tải nhỏ có loa và đèn
  truck.add(mesh([[box(3.1, .3, 1.7, .08), '#3b3f4c', [.3, .55, 0]], [box(1.35, 1.35, 1.65, .25), '#2f6fb8', [-1.5, 1.25, 0]], [box(.1, .6, 1.3, .04), '#bfe6f5', [-2.17, 1.5, 0]], [box(.7, .5, 1.7, .05), '#bfe6f5', [-1.55, 1.55, 0]], [box(1.36, .22, 1.67, .05), '#fff', [-1.5, .95, 0]], ...[-1, 1].map(s => [box(2.7, .7, .1, .04), '#2f6fb8', [.6, 1, s * .8]]), [box(.1, .7, 1.7, .04), '#2f6fb8', [1.95, 1, 0]], ...[-1.4, 1.2].flatMap(x => [-1, 1].flatMap(s => [[cyl(.42, .42, .28, 22), '#25222b', [x, .32, s * .72], [1.57, 0, 0]], [cyl(.2, .2, .3, 14), '#cfd8dd', [x, .32, s * .72], [1.57, 0, 0]]])), ...[-1, 1].map(s => [ball(.13, 12), '#fff3b0', [-2.17, .95, s * .55]]), [new T.ConeGeometry(.3, .5, 18, 1, true), '#e9edf0', [-1.75, 2.35, .35], [0, 0, 1.57]], [cyl(.05, .05, .3, 8), '#8d979e', [-1.6, 2.1, .35]]]));
}
const bulbs = ['#ff3b30', '#3b8bff'].map((c, i) => { const m = new T.Mesh(ball(.17, 14), new T.MeshBasicMaterial({ color: c, toneMapped: false })); m.position.set(-1.3, 2.05, i ? -.45 : -.1); truck.add(m); return m }); g.add(truck);

const CELL = [[-1.1, -1.9], [1.3, -1.9], [3.7, -1.9], [.1, .35], [2.5, .35]];
export const raid = { on: 0, left: 0, max: 1, change: () => { } }; let items = [], cb = null, beepAt = 0, freed = 0;
const HOME = [-3.5, 0, -4.4];
function item(type, need, parts, x, z, y, n) { const o = parts.isObject3D ? parts : mesh(parts); o.position.set(x, 0, z); g.add(o); items.push({ o, type, need, y, n, out: 0 }) }
export function setupRaid(sets) {
  items.forEach(i => g.remove(i.o)); items = []; for (let i = 0; i < sets; i++) { const [a, b] = COLORS[i], [x, z] = CELL[i]; const o = new T.Group(), c = mesh([...plasticStool(b, -.42, .85), ...plasticStool(b, .42, .85)]); o.add(mesh(plasticTable(a)), c); o.userData.chairs = c; item('set' + i, 2, o, x, z, .7, 'Bàn ghế') }
  item('cart', 3, [[box(2, .9, 1.1, .1), '#cfd8dd', [0, .85, 0]], [box(2.1, .12, 1.2, .04), '#f3f7f9', [0, 1.34, 0]], [box(2.02, .3, 1.12, .04), '#e23a2e', [0, .75, 0]], ...[-.7, .7].flatMap(x => [-1, 1].map(s => [cyl(.27, .27, .12, 18), '#25222b', [x, .27, s * .5], [1.57, 0, 0]])), [lathe([[0, 0], [.35, .02], [.62, .3], [.66, .32], [.58, .32], [.3, .08], [0, .06]]), '#4b4a55', [-.35, 1.4, 0]], [cyl(.24, .22, .4, 18), '#e8573f', [.6, 1.58, 0]], [cap(.05, .5), '#8f5229', [1.2, 1.1, .4], [1.57, 0, 0]], [cap(.05, .5), '#8f5229', [1.2, 1.1, -.4], [1.57, 0, 0]]], -3.6, -1.2, 1.2, 'Xe đẩy');
  item('du', 2, umbrella(0, 0, 3.1, 1.35), 4.75, .55, 1.6, 'Dù'); const b = new T.Group(); b.add(mesh([[box(1.35, 1.15, .1, .05), '#d92a1c', [0, .85, 0]], ...[-.5, .5].map(x => [box(.1, .6, .4, .03), '#8f5229', [x, .28, -.05]])])); const s = sign('CƠM\n25K', 1.2, 1); s.position.set(0, .85, .06); b.add(s); item('bang', 1, b, -2.2, .9, .9, 'Bảng hiệu'); truck.position.set(12, -.22, 3.5); draw();
}
const draw = () => tags(raid.on ? items.filter(i => i.need > 0).map(i => ({ o: i.o, p: [0, i.y, .2], cls: 'grab', html: `<span>${i.need > 1 ? i.need : ''}</span>`, label: 'Dọn ' + i.n.toLowerCase(), f: () => grab(i) })) : []);
async function grab(i) {
  if (!raid.on || i.need < 1) return; i.need--; snd.play('tap'); const ch = i.o.userData.chairs; if (i.need && ch) { draw(); raid.change(); const a = i.o.position; return tw(.4, t => { ch.position.set((HOME[0] - a.x) * t, Math.sin(t * Math.PI) * 1.5, (HOME[2] - a.z) * t); ch.scale.setScalar(1 - t * .5) }).then(() => ch.visible = false) } if (i.need) { draw(); raid.change(); return tw(.15, t => { i.o.rotation.z = Math.sin(t * Math.PI * 2) * .08 }) }
  draw(); raid.change(); const a = i.o.position.clone(), n = freed++; snd.note(300, .2, .05, 'triangle', 0, 700); const win = items.every(x => x.need < 1); if (win) raid.on = 0;
  await tw(.45, t => { i.o.position.set(a.x + (HOME[0] + (n % 3 - 1) * .4 - a.x) * t, Math.sin(t * Math.PI) * 1.7, a.z + (HOME[2] - a.z) * t); i.o.scale.setScalar(1 - t * .55); i.o.rotation.y = t * 3 }); i.o.visible = false; if (win) finish();
}
// Trả về {sets: số bộ bị mất, tools: đồ nghề bị giữ}
export const startRaid = time => new Promise(ok => { cb = ok; freed = 0; beepAt = 0; Object.assign(raid, { on: 1, left: time, max: time }); draw(); raid.change() });
async function finish() {
  raid.on = 0; draw(); raid.change(); const lost = items.filter(i => i.need > 0); await tw(lost.length ? .7 : 1.1, t => truck.position.x += ((lost.length ? 1.5 : 2.5) - truck.position.x) * t * .3);
  if (lost.length) { snd.play('sad'); pop('Không kịp rồi!'); await Promise.all(lost.map((i, n) => { const a = i.o.position.clone(), b = truck.position; return wait(n * .12).then(() => tw(.5, t => { i.o.position.set(a.x + (b.x + .6 + (n % 4 - 1.5) * .45 - a.x) * t, a.y + .8 * t + Math.sin(t * Math.PI) * 2, a.z + (b.z - a.z) * t); i.o.scale.setScalar(1 - t * .5) })) })); lost.forEach(i => truck.attach(i.o)) } else { snd.play('win'); pop('Dọn kịp!') } await wait(.5);
  await tw(1.3, t => truck.position.x -= t * .35 * (calm ? .5 : 1)); lost.forEach(i => { i.o.removeFromParent(); i.o.visible = false }); cb?.({ sets: new Set(lost.filter(i => i.type.startsWith('set')).map(i => i.type)).size, tools: lost.filter(i => !i.type.startsWith('set')).map(i => i.type) });
}
ticks.push((dt, t) => {
  if (game.scene != 4) return; const f = Math.sin(t * 14) > 0; bulbs[0].material.color.set(f ? '#ff3b30' : '#6b1a16'); bulbs[1].material.color.set(f ? '#1a3560' : '#4b9bff'); truck.position.y = -.22 + (calm ? 0 : Math.sin(t * 22) * .012); if (!raid.on) return;
  raid.left -= dt; truck.position.x = 2.8 + 9.2 * Math.max(0, raid.left / raid.max) ** 1.2; if ((beepAt -= dt) < 0) { beepAt = .55; if (game.S.sfx) { snd.note(740, .26, .035, 'square', 0, 760); snd.note(560, .26, .035, 'square', .27, 550) } } $('#pat i').style.width = Math.max(0, raid.left / raid.max) * 100 + '%'; if (raid.left <= 0) finish();
});
const $ = s => document.querySelector(s);
