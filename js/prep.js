// Bàn sơ chế: phần hình của ghép 3. Luật nằm ở board.js.
import * as T from 'three';
import { ball, box, cyl, ring, lathe, mesh, matte, gloss, raw } from './models.js';
import { NX, NY, newBoard, findMoves, swap, chop, won, free } from './board.js';
import { G, X, AT, tw, wait, back, ticks, calm, game, snd, pop, aim, touch, screenOf } from './core.js';

export const board = new T.Group();
const px = x => x - (NX - 1) / 2, py = y => y - (NY - 1) / 2, g = new T.Group(), SIZE = .86; G[2].add(board); board.add(g);
{ const p = [[box(7, 8, .5, .4), '#e0a05c', [0, 0, -.75]], [box(6.5, 7.5, .3, .3), '#c97f42', [0, 0, -.6]], [cyl(.22, .22, .7, 20), '#8f5229', [2.9, 4.35, -.7], [1.57, 0, 0]], [box(1.5, 1.1, .5, .35), '#e0a05c', [2.9, 4.2, -.75]]]; for (let x = 0; x < NX; x++) for (let y = 0; y < NY; y++) p.push([box(.95, .95, .14, .06), (x + y) % 2 ? '#fff0d2' : '#ffe2b3', [px(x), py(y), -.46]]); g.add(mesh(p));
  G[2].add(mesh([[box(50, 40, .4, .1), '#5cc3b8', [0, 0, -1.25]], ...Array.from({ length: 60 }, (_, i) => [ball(.17, 12), i % 2 ? '#fff' : '#ffd84d', [(i % 10 - 4.5) * 3.4 + (i / 10 & 1) * 1.6, ((i / 10 | 0) - 2.5) * 2.7, -1.05], [0, 0, 0], [1, 1, .3]])], matte, false)) }
const goldG = mesh([[ring(.47, .055), '#ffc21a'], ...[0, 1, 2, 3].map(i => [ball(.09, 10), '#ffe27a', [Math.cos(i * 1.571) * .47, Math.sin(i * 1.571) * .47, .03]])], gloss).geometry;
const jarG = mesh([[lathe([[0, -.46], [.36, -.46], [.42, -.36], [.42, .14], [.3, .26], [.3, .3]]), '#fff'], [cyl(.35, .35, .17, 24), '#f0452f', [0, .36, 0]], ...Array.from({ length: 12 }, (_, i) => [ball(.1, 10), ['#f0452f', '#ffc93c', '#58b947', '#3f8fd0'][i % 4], [-.24 + (i % 4) * .16, -.3 + (i / 4 | 0) * .18, .36 - Math.abs(i % 4 - 1.5) * .06], [0, 0, 0], [1, 1, .6]])], gloss).geometry;
const woodG = mesh([[box(.86, .86, .5, .08), '#a8683a'], ...[-.28, 0, .28].map(y => [box(.8, .22, .1, .04), '#c98a52', [0, y, .24]]), ...[-.32, .32].map(x => [box(.14, .86, .1, .03), '#8f5229', [x, 0, .3]]), ...[[-.32, .3], [.32, .3], [-.32, -.3], [.32, -.3]].map(([x, y]) => [ball(.04, 8), '#ffd9a0', [x, y, .36]])]).geometry;
const dirtG = mesh([[0, 0, .3], [.22, .12, .16], [-.2, .16, .17], [-.16, -.2, .18], [.2, -.17, .15], [.02, .29, .09], [.33, -.02, .07]].map(([x, y, r]) => [ball(r, 14), '#9a6a4a', [x, y, 0], [0, 0, 0], [1, 1, .14]]), matte, false).geometry;
const iceM = new T.MeshPhysicalMaterial({ color: '#bfeaff', transparent: true, opacity: .55, roughness: .12, clearcoat: 1, depthWrite: false }), iceG = box(.94, .94, .62, .16), pickM = new T.MeshBasicMaterial({ color: '#fff' }), pick = new T.Mesh(new T.TorusGeometry(.56, .045, 8, 36), pickM); pick.position.z = .1; pick.visible = false; g.add(pick);

export const prep = { on: 0, moves: 0, goal: {}, b: null, knife: 0, cut: 0, change: () => { }, end: () => { } };
let P = new Map(), dirt = {}, sel = null, busy = 0, idle = 0, hint = null;
function spawn(c, x, y, from = y) { const m = new T.Mesh(c.wood ? woodG : c.s == 'rain' ? jarG : raw(c.k), c.wood ? matte : gloss); m.castShadow = m.receiveShadow = true; m.scale.setScalar(SIZE); m.position.set(px(x), py(from), .05); m.rotation.set(c.wood ? 0 : .22, 0, 0); m.userData = { x, y, wood: c.wood, ph: x * .9 + y }; if (c.ice) { const i = new T.Mesh(iceG, iceM); i.scale.setScalar(1.12); m.add(i); m.userData.ice = i } g.add(m); P.set(c.id, m); return m }
const slide = (m, x, y, d) => { const a = m.position.clone(); m.userData.x = x; m.userData.y = y; m.userData.ph = x * .9 + y; return tw(d, t => { m.position.x = a.x + (px(x) - a.x) * t; m.position.y = a.y + (py(y) - a.y) * t }) };
const melt = m => { const i = m?.userData.ice; if (!i) return; m.userData.ice = null; tw(.3, t => i.scale.setScalar(1.12 + t * .5)).then(() => m.remove(i)); snd.note(1700, .12, .04) };

export function openPrep(plan, knife) {
  P.forEach(m => g.remove(m)); P = new Map(); Object.values(dirt).forEach(m => g.remove(m)); dirt = {}; sel = hint = null; busy = 0; idle = 0; const b = newBoard(plan); Object.assign(prep, { on: 1, b, moves: plan.moves, max: plan.moves, goal: plan.goal, knife, cut: 0 });
  for (let x = 0; x < NX; x++) for (let y = 0; y < NY; y++) spawn(b.c[x][y], x, y); for (const s in b.dirt) { const [x, y] = s.split(','), m = new T.Mesh(dirtG, matte); m.position.set(px(+x), py(+y), -.36); m.rotation.z = x * 2 + y; m.scale.setScalar(1.15); g.add(m); dirt[s] = m }
}
async function show(steps) {
  let n = 0; for (const s of steps) {
    if (s.mix) { pop('Trộn lại!'); snd.play('sweep'); await Promise.all(s.mix.map(c => { const m = P.get(c.id); if (!c.ice) melt(m); if (c.k && m.geometry != raw(c.k)) m.geometry = raw(c.k); return slide(m, c.x, c.y, .45) })); continue }
    n++; snd.play('match', Math.min(7, n - 1)); if (s.sweep.length) { pop('Quét sạch!'); snd.play('sweep') } else if (n > 1) pop('Liên hoàn ×' + n);
    for (const d of s.dirt) { const m = dirt[d]; delete dirt[d]; if (m) tw(.3, t => m.scale.setScalar(1.15 * (1 - t) + .001)).then(() => g.remove(m)) } s.thaw.forEach(i => melt(P.get(i)));
    for (const c of s.made) { const m = P.get(c.id); if (c.s == 'rain') { m.geometry = jarG; snd.play('good') } else { const r = new T.Mesh(goldG, gloss); m.add(r) } tw(.35, t => m.scale.setScalar(SIZE * (1 + Math.sin(t * Math.PI) * .4))) }
    const out = s.gone.map(c => P.get(c.id)); s.gone.forEach(c => P.delete(c.id)); prep.change(); await tw(.22, t => out.forEach(m => { m.scale.setScalar(SIZE * (t < .3 ? 1 + t : 1.3 * (1 - t) / .7 + .001)); m.rotation.z += .12 })); out.forEach(m => g.remove(m));
    await Promise.all([...s.falls.map(c => slide(P.get(c.id), c.x, c.y, .26)), ...s.fresh.map(c => slide(spawn(c, c.x, c.y, c.from), c.x, c.y, .32))]);
  }
}
async function after(steps, used) { busy = 1; idle = 0; sel = hint = null; if (used) prep.moves--; prep.change(); await show(steps); busy = 0; prep.change(); if (won(prep.b, prep.goal)) { prep.on = 0; prep.end(1) } else if (prep.moves < 1) { prep.on = 0; prep.end(0) } }
export async function trySwap(p, q) {
  const b = prep.b; if (busy || !prep.on || !free(b.c[p[0]]?.[p[1]]) || !free(b.c[q[0]]?.[q[1]])) { if (prep.on && !busy) snd.play('no'); return } busy = 1; sel = hint = null; const A = P.get(b.c[p[0]][p[1]].id), C = P.get(b.c[q[0]][q[1]].id), st = swap(b, p, q);
  await Promise.all([slide(A, ...q, .16), slide(C, ...p, .16)]); if (!st) { snd.play('no'); await Promise.all([slide(A, ...p, .16), slide(C, ...q, .16)]); busy = 0; return } return after(st, 1);
}
async function cutAt(p) { const st = chop(prep.b, p); if (!st) return; prep.cut = 0; prep.knife--; snd.hiss(.15, .12, 1800); return after(st, 0) }
export const addMoves = n => { prep.moves += n; prep.on = 1; idle = 0; prep.change() };

/* chạm, kéo và bàn phím */
const plane = new T.Plane(new T.Vector3(0, 0, 1), 0), hit = new T.Vector3(); let hold = null;
const cell = e => { if (!aim(e).ray.intersectPlane(plane, hit)) return null; const x = Math.round(hit.x - AT[2] + (NX - 1) / 2), y = Math.round(hit.y + (NY - 1) / 2); return x >= 0 && x < NX && y >= 0 && y < NY ? [x, y] : null };
touch.down = e => { hold = null; if (!prep.on || busy) return; const c = cell(e); if (!c) return; idle = 0; if (prep.cut) return cutAt(c); if (sel && Math.abs(sel[0] - c[0]) + Math.abs(sel[1] - c[1]) == 1) { const s = sel; sel = null; trySwap(s, c) } else { sel = hold = c; snd.play('tap') } };
touch.move = (x, y) => { if (!hold || Math.hypot(x, y) < 16) return; const c = hold; hold = null; trySwap(c, Math.abs(x) > Math.abs(y) ? [c[0] + Math.sign(x), c[1]] : [c[0], c[1] - Math.sign(y)]) }; touch.up = () => hold = null;
let cur = null; addEventListener('keydown', e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (game.scene != 2 || !prep.on || busy || !d) return; e.preventDefault(); cur ||= sel || [2, 3]; const q = [Math.max(0, Math.min(NX - 1, cur[0] + d[0])), Math.max(0, Math.min(NY - 1, cur[1] + d[1]))]; if (e.shiftKey) trySwap(cur, q); cur = q; sel = q; idle = 0 }); // mũi tên để chọn, Shift + mũi tên để đổi chỗ
ticks.push((dt, t) => {
  if (game.scene != 2) return; if (prep.on && !busy) { idle += dt; if (idle > 6 && !hint) { const m = findMoves(prep.b); hint = m.sort((a, b) => (b.r?.flat().length || 9) - (a.r?.flat().length || 9))[0]; } }
  pick.visible = !!sel && !busy; if (sel) pick.position.set(px(sel[0]), py(sel[1]), .1); if (busy) return;
  P.forEach(m => { const u = m.userData, on = sel && sel[0] == u.x && sel[1] == u.y, h = hint && [hint.p, hint.q].some(c => c[0] == u.x && c[1] == u.y); if (!u.wood) m.rotation.y = calm ? 0 : Math.sin(t * 1.6 + u.ph) * .2; m.scale.setScalar(on ? 1 : h ? SIZE + Math.sin(t * 7) * .08 : SIZE) });
});
export const cellPx = (x, y) => screenOf(new T.Vector3(AT[2] + px(x), py(y), 0)), idling = () => !busy;
