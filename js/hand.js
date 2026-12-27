// Tự tay sơ chế: cắt theo vạch, rửa, nhặt sạn, bóc vỏ, đập trứng. Không có thua, làm khéo thì đồ tươi hơn.
import * as T from 'three';
import { ball, box, cyl, cap, ring, lathe, bake, mesh, matte, gloss, raw, piece, pile } from './models.js';
import { HAND } from './data.js';
import './prep.js'; // nạp trước để phần chạm ở đây đè lên phần ghép 3
import { G, AT, R, tw, wait, back, rnd, ticks, calm, game, snd, pop, aim, touch, screenOf } from './core.js';

R.localClippingEnabled = true; const g = new T.Group(); G[2].add(g); g.visible = false; const FLAT = .4;
const wood = mesh([[box(6.6, 6.2, .5, .5), '#e0a05c', [0, 0, -.75]], [box(6, 5.6, .2, .3), '#f0bd7c', [0, 0, -.5]], ...[-2, -.7, .7, 2].map(y => [box(5.4, .03, .03, .01), '#d99a58', [0, y, -.4]]), [cyl(.26, .26, .3, 20), '#8f5229', [2.6, 2.4, -.45], [1.57, 0, 0]]]);
const basin = mesh([[cyl(3.15, 2.9, .5, 48), '#3f8fd0', [0, 0, -.8], [1.57, 0, 0]], [ring(3.05, .2, 7, 60), '#5fb0ea', [0, 0, -.5]], [cyl(2.95, 2.95, .1, 48), '#bfeaf7', [0, 0, -.55], [1.57, 0, 0]], ...Array.from({ length: 14 }, (_, i) => [ball(.1 + i % 3 * .05, 10), '#eefaff', [Math.cos(i * 2.4) * (2.1 + i % 3 * .3), Math.sin(i * 2.4) * (2.1 + i % 3 * .3), -.48], [0, 0, 0], [1, 1, .4]])]);
g.add(wood, basin); const top = new T.MeshBasicMaterial({ color: '#fff', depthTest: false, transparent: true, toneMapped: false }), gold = new T.MeshBasicMaterial({ color: '#ffc21a', depthTest: false, transparent: true, toneMapped: false }), dark = new T.MeshBasicMaterial({ color: '#4a2430', depthTest: false, transparent: true });
const knife = mesh([[box(.09, 2.7, .5, .04), '#dfe5ea', [0, 1.1, 0]], [cap(.15, .9), '#8f5229', [0, -.95, 0]]]); knife.position.z = 2.2; knife.visible = false; g.add(knife);
const cuts = Array.from({ length: 8 }, () => { const m = gloss.clone(); m.side = T.DoubleSide; m.clippingPlanes = [new T.Plane(new T.Vector3(1, 0, 0), 0), new T.Plane(new T.Vector3(-1, 0, 0), 0)]; return m });
const blobG = { rua: mesh([[ball(.3, 14), '#8a5a38', [0, 0, 0], [0, 0, 0], [1.1, .85, .4]], [ball(.16, 10), '#a87449', [.22, .15, .04], [0, 0, 0], [1, 1, .4]]]).geometry, san: mesh([[ball(.2, 9), '#6e6a75', [0, 0, 0], [0, 0, .5], [1.2, .9, .6]], [ball(.06, 8), '#a9a5b0', [-.06, .07, .1]]]).geometry, boc: mesh([[ball(.46, 16), '#e2512b', [0, 0, 0], [0, 0, 0], [1.05, .72, .35]], [ring(.36, .04, 3.1), '#ffb08a', [0, -.08, .1], [0, 0, 0]]]).geometry };

export const hand = { on: 0, items: [], i: 0, left: 0, total: 0, change: () => { }, end: () => { } };
let ob = null, how = '', box3 = null, segs = [], guides = [], blobs = [], rings = null, scores = [], time = 0, busy = 0, tol = .5, path = null, phase = 0, cracks = 0; const pool = [];
const clean = () => { pool.splice(0).forEach(o => o.removeFromParent()); segs = []; guides = []; blobs = []; rings = null; ob = null; knife.visible = false }, put = o => { g.add(o); pool.push(o); return o };
export const id = () => hand.items[hand.i];
export function openHand(items, sharp) { hand.on = 1; hand.items = items; hand.i = 0; scores = []; tol = .5 + sharp * .12; g.visible = true; load() }
export function closeHand() { hand.on = 0; clean(); g.visible = false }
export const showBoard = () => { clean(); g.visible = true; wood.visible = true; basin.visible = false };

function load() {
  clean(); const k = id(), H = HAND[k], geo = k == 'gao' ? pile(piece('com'), Array.from({ length: 330 }, (_, i) => { const r = Math.sqrt((i + .5) / 330), a = i * 2.4; return [[Math.cos(a) * r, Math.sin(a) * r, (1 - r * r) * .35], [i, i * 2, i * 3], .95] })) : raw(k).clone(); how = H[0]; time = phase = cracks = busy = 0; path = null; if (H[4]) geo.rotateZ(-Math.PI / 2); geo.center(); geo.computeBoundingBox(); let b = geo.boundingBox; const s = Math.min(4.7 / (b.max.x - b.min.x), 4 / (b.max.y - b.min.y)) * (how == 'dap' ? .72 : 1); geo.scale(s, s, s * FLAT); geo.computeBoundingBox(); box3 = geo.boundingBox; hand.left = hand.total = H[1];
  wood.visible = how == 'cat' || how == 'boc' || how == 'dap'; basin.visible = !wood.visible; const z = box3.max.z;
  if (how == 'cat') { ob = geo; segs = [{ a: -9, b: 9, o: 0, x: 0 }]; for (let i = 1; i <= H[1]; i++) { const x = box3.min.x + (box3.max.x - box3.min.x) * i / (H[1] + 1), m = put(new T.Mesh(pile(box(.07, .26, .02, .01), Array.from({ length: 13 }, (_, j) => [[0, (j - 6) * .42, 0]])), top)); m.renderOrder = 5; m.position.set(x, 0, z + .1); guides.push({ x, m }) } draw() }
  else { ob = put(new T.Mesh(geo, gloss)); ob.castShadow = ob.receiveShadow = true }
  if (blobG[how]) for (let i = 0; i < H[1]; i++) { const m = put(new T.Mesh(blobG[how], how == 'boc' ? gloss : matte)); let x, y; if (how == 'boc') { const a = 2.6 - i * .5; x = Math.cos(a) * 1.35; y = Math.sin(a) * 1.35 } else { const r = Math.sqrt((i + .6) / H[1]) * .8, a = i * 2.4 + rnd(0, .5); x = Math.cos(a) * box3.max.x * r; y = Math.sin(a) * box3.max.y * r } m.position.set(x, y, z + (how == 'boc' ? -.1 : .02)); m.rotation.z = how == 'boc' ? 2.6 - i * .5 + 1.57 : rnd(0, 6); blobs.push(m) }
  if (how == 'dap') { const t = new T.TorusGeometry(1, .045, 8, 56), a = put(new T.Mesh(t, top)), b = put(new T.Mesh(t, gold)); a.renderOrder = 5; b.renderOrder = 6; a.position.z = b.position.z = z + .2; a.scale.setScalar(2.1); rings = [a, b] }
  hand.change();
}
// Mỗi khúc là cùng một hình, bị hai mặt phẳng cắt bớt hai đầu
function draw() { const n = segs.length; segs.forEach((s, i) => { s.o = (i - (n - 1) / 2) * .17; if (!s.m) { const m = s.m = put(new T.Mesh(ob, null)); m.receiveShadow = true; m.position.x = s.x } s.m.material = cuts[i] }); shift() }
const shift = () => segs.forEach((s, i) => { s.m.position.x = s.x; const [p, q] = cuts[i].clippingPlanes; p.constant = -(AT[2] + s.a + s.x); q.constant = AT[2] + s.b + s.x });
const segAt = x => segs.findIndex(s => x >= s.a && x <= s.b);
function chopAt(wx) {
  let best = null; for (const u of guides) { const d = Math.abs(u.x + segs[segAt(u.x)].x - wx); if (!best || d < best.d) best = { u, d } } if (!best || best.d > 1.3) { snd.play('no'); return } const u = best.u, i = segAt(u.x), s = segs[i], x = Math.max(s.a + .12, box3.min.x + .12, Math.min(s.b - .12, box3.max.x - .12, wx - s.x)), q = Math.max(.15, Math.min(1, 1 - (best.d - .13) / tol));
  segs.splice(i, 1, { a: s.a, b: x, o: 0, x: s.x, m: s.m }, { a: x, b: s.b, o: 0, x: s.x }); draw(); u.m.removeFromParent(); guides.splice(guides.indexOf(u), 1); hand.part.push(q); hand.left = guides.length; snd.note(180, .07, .09, 'square', 0, 90); snd.hiss(.08, .12, 1900); if (q < .5) pop('Hơi lệch'); hand.change(); if (!guides.length) done();
}
hand.part = [];
function wipe(x, y) { for (const m of [...blobs]) if (Math.hypot(m.position.x - x, m.position.y - y) < .55) { blobs.splice(blobs.indexOf(m), 1); hand.left = blobs.length; const s = m.position.clone(), d = how == 'rua' ? 0 : 3; tw(.35, t => { m.scale.setScalar(1 - t + .001); m.position.set(s.x + d * t * Math.sign(s.x || 1), s.y + d * t * .4, s.z + t) }).then(() => m.removeFromParent()); how == 'boc' ? snd.note(520, .08, .05, 'triangle', 0, 260) : snd.hiss(.2, .07, how == 'san' ? 5200 : 1500); hand.change() } if (!blobs.length && !busy) done() }
function crack() { const r = rings[1].scale.x, q = Math.max(.2, Math.min(1, 1 - (Math.abs(r - 2.1) - .16) / (tol * 1.6))); hand.part.push(q); cracks++; hand.left = hand.total - cracks; snd.note(240, .06, .09, 'square', 0, 120); snd.hiss(.1, .09, 3800); pop(q > .9 ? 'Chuẩn!' : q > .6 ? 'Được đó' : r > 2.1 ? 'Hơi sớm' : 'Hơi trễ'); phase = 0; const z = box3.max.z + .05; for (let i = 0; i < 4; i++) { const m = put(new T.Mesh(box(.5, .07, .02, .01), dark)); m.renderOrder = 4; m.position.set(-.55 + i * .36, .5 - cracks * .55 + (i % 2) * .2, z); m.rotation.z = i % 2 ? .7 : -.7 } hand.change(); if (cracks == hand.total) done() }
async function done(part) {
  if (busy) return; busy = 1; const slow = Math.max(.4, Math.min(1, 1.1 - Math.max(0, time - 6) / 22)), n = hand.part.length, q = part ?? (blobG[how] ? slow : hand.part.reduce((a, b) => a + b, 0) / n * (.85 + .15 * slow)); scores.push(q); hand.part = []; hand.change(); await wait(.35); const k = id(), name = HAND[k][2]; clean();
  const many = { com: 70, hanh: 26, gia: 16, tom: 5, opla: 3 }[name] || 9, S = { com: 2.6, hanh: 2.4, tom: 1.5, opla: 1.9 }[name] || 2, o = put(new T.Mesh(pile(piece(name), Array.from({ length: many }, (_, i) => { const r = Math.sqrt((i + .5) / many) * (many < 6 ? 1.3 : 1.9), a = i * 2.4; return [[Math.cos(a) * r, i % 3 * .08, Math.sin(a) * r], name == 'tom' ? [-1.1, 0, i] : [0, i, 0], S] })), gloss)); o.castShadow = o.receiveShadow = true; o.rotation.x = 1.15;
  snd.play(q > .6 ? 'good' : 'tap'); pop(q > .88 ? 'Khéo quá!' : q > .62 ? 'Được đó' : 'Cũng xong'); await tw(.4, t => o.scale.setScalar(t + .001), back); await wait(.75); if (!hand.on || o.parent != g) return; if (++hand.i < hand.items.length) load(); else { hand.on = 0; hand.end(scores.reduce((a, b) => a + b, 0) / scores.length) }
}
// Bỏ dở món này: tính theo phần đã làm
export const skip = () => { if (hand.on && !busy) done(.3 + .4 * (1 - hand.left / hand.total)) };

const plane = new T.Plane(new T.Vector3(0, 0, 1), 0), hit = new T.Vector3(), at = e => (plane.constant = -box3.max.z, aim(e).ray.intersectPlane(plane, hit) ? [hit.x - AT[2], hit.y] : null), live = () => hand.on && !busy && !hand.pause(), old = { ...touch }; hand.pause = () => 0;
touch.down = e => { if (!hand.on) return old.down(e); if (!live()) return; const p = at(e); if (!p) return; if (how == 'dap') return crack(); path = { x: [p[0]], lo: p[1], hi: p[1], cut: 0, l: p }; if (how == 'cat') { knife.visible = true; knife.position.x = p[0]; knife.position.y = p[1] } else wipe(...p) };
touch.move = (x, y, e) => { if (!hand.on) return old.move(x, y, e); if (!path || !live()) return; const p = at(e); if (!p) return; if (how == 'cat') { knife.position.x = p[0]; knife.position.y = p[1]; if (path.cut) return; path.x.push(p[0]); path.lo = Math.min(path.lo, p[1]); path.hi = Math.max(path.hi, p[1]); if (path.hi - path.lo > (box3.max.y - box3.min.y) * .8) stroke() } else { const n = Math.ceil(Math.hypot(p[0] - path.l[0], p[1] - path.l[1]) / .3) || 1; for (let i = 1; i <= n && !busy; i++) wipe(path.l[0] + (p[0] - path.l[0]) * i / n, path.l[1] + (p[1] - path.l[1]) * i / n); if (path) path.l = p } };
const stroke = () => { path.cut = 1; chopAt(path.x.reduce((a, b) => a + b, 0) / path.x.length) };
touch.up = e => { if (!hand.on) return old.up?.(e); if (path && how == 'cat' && live() && !path.cut && path.hi - path.lo > (box3.max.y - box3.min.y) * .4) stroke(); path = null; knife.visible = false };
ticks.push((dt, t) => {
  if (game.scene != 2 || !hand.on) return; if (live()) { time += dt; if (rings) phase += dt }
  if (segs.length) { segs.forEach(s => s.x += (s.o - s.x) * Math.min(1, dt * 12)); shift(); guides.forEach(u => u.m.position.x = u.x + segs[segAt(u.x)].x) } top.opacity = calm ? .95 : .8 + Math.sin(t * 5) * .2;
  if (rings) { const s = 3.5 - phase % 1.5 / 1.5 * 2.4; rings[1].scale.setScalar(s); ob.rotation.z = Math.sin(t * 2) * .04 } if (blobs.length && !calm) ob.rotation.z = Math.sin(t * 2.4) * .025;
});
export const spots = () => how == 'cat' ? guides.map(u => [[u.x + segs[segAt(u.x)].x, box3.max.y + .2], [u.x + segs[segAt(u.x)].x, box3.min.y - .2]].map(p => screenOf(new T.Vector3(AT[2] + p[0], p[1], box3.max.z)))) : blobs.map(m => screenOf(new T.Vector3(AT[2] + m.position.x, m.position.y, box3.max.z))), ringAt = () => rings?.[1].scale.x;
