// Bếp: bày tô nguyên liệu, nấu theo từng cách, bày ra đĩa cho khách.
import * as T from 'three';
import { ball, box, cyl, cap, ring, lathe, bake, mesh, matte, gloss, metal, raw, piece, pile, person } from './models.js';
import { DISH, FLOW, BASE, CHOP, GUESTS } from './data.js';
import { G, tw, wait, back, rnd, ticks, island, calm, eye, game, snd, pop } from './core.js';

const g = G[3], TAU = Math.PI * 2;

/* ---------- dụng cụ nấu ---------- */
const steel = metal.clone(); steel.side = T.DoubleSide; const ves = new T.Group(); ves.position.set(0, 1.7, 2.4); g.add(ves);
const discG = new T.CylinderGeometry(1, 1, .03, 44), soupM = new T.MeshPhysicalMaterial({ color: '#d99a4e', transparent: true, opacity: .88, roughness: .12, clearcoat: .8 }), coalM = new T.MeshBasicMaterial({ color: '#ff7a2e', toneMapped: false });
const TOOL = {
  xao() { const o = new T.Group(); o.add(mesh([[lathe([[0, 0], [.6, .04], [1.05, .3], [1.32, .68], [1.38, .7], [1.28, .74], [1, .4], [.58, .14], [0, .1]]), '#4b4a55', [0, .15, 0]], [cap(.12, .9), '#4b4a55', [1.9, .9, 0], [0, 0, -1.4]]], steel), mesh([[cap(.16, .7), '#8f5229', [2.25, .97, 0], [0, 0, -1.4]]])); o.rotation.y = -1.15; return o },
  nuong() { const o = new T.Group(); o.add(mesh([[box(3, .16, 1.9, .08), '#3d3a44', [0, .1, 0]], ...[-1, 1].flatMap(s => [[box(3, .55, .14, .06), '#d8432f', [0, .34, s * .9]], [box(.14, .55, 1.9, .06), '#d8432f', [s * 1.45, .34, 0]], [cap(.07, .7), '#8f5229', [s * 1.72, .42, 0], [1.57, 0, 0]]])]), mesh([...Array.from({ length: 11 }, (_, i) => [cyl(.035, .035, 1.75, 8), '#b9bac4', [-1.3 + i * .26, .62, 0], [1.57, 0, 0]]), ...[-.6, .6].map(z => [cyl(.035, .035, 2.8, 8), '#b9bac4', [0, .59, z], [0, 0, 1.57]])], metal)); const c = new T.Mesh(pile(ball(.17, 8), Array.from({ length: 34 }, (_, i) => [[-1.25 + (i % 9) * .31, .26, -.65 + (i / 9 | 0) * .43]])), coalM); o.add(c); return o },
  nau() { const o = new T.Group(); o.add(mesh([[lathe([[0, .03], [1.12, .03], [1.25, .14], [1.27, .92], [1.34, .97], [1.33, 1.02], [1.2, 1], [1.17, .16], [0, .1]]), '#e8573f'], ...[-1, 1].map(s => [ring(.24, .07, Math.PI), '#ffc93c', [s * 1.3, .72, 0], [0, 0, -s * 1.57]])], steel)); const s = new T.Mesh(discG, soupM); s.scale.set(1.17, 1, 1.17); s.position.y = .7; o.add(s); o.userData.soup = s; return o },
  chien() { const o = new T.Group(); o.add(mesh([[lathe([[0, .1], [1.25, .1], [1.52, .32], [1.57, .34], [1.46, .36], [1.2, .17], [0, .16]]), '#4b4a55'], [cap(.11, .8), '#4b4a55', [2, .46, 0], [0, 0, -1.45]]], steel), mesh([[cap(.15, .8), '#8f5229', [2.45, .5, 0], [0, 0, -1.45]]])); o.rotation.y = -1.15; return o },
};
const tools = {}, FLOOR = { xao: .4, nuong: .74, nau: .74, chien: .24 };
const fire = new T.Group(), fg = bake([[lathe([[0, -.1], [.12, 0], [.13, .1], [.05, .28], [0, .36]]), '#ff8a1f'], [lathe([[0, 0], [.07, .04], [.03, .2], [0, .24]]), '#ffe066', [0, 0, .07]]]), fm = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false }); for (let i = 0; i < 12; i++) { const m = new T.Mesh(fg, fm), a = i / 12 * TAU; m.position.set(Math.cos(a) * .95, 1.8, 2.4 + Math.sin(a) * .95); fire.add(m) } fire.visible = false; g.add(fire);
const steam = Array.from({ length: 9 }, (_, i) => { const m = new T.Mesh(ball(.22, 12), new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0, depthWrite: false })); m.userData.o = i / 9; g.add(m); return m });

/* ---------- công thức bày: [nơi thả: v nồi / d đĩa, miếng, số lượng, cỡ, tâm đĩa x z, bán kính, độ cao, độ vồng] ---------- */
const PUT = {
  comchien: { gao: ['v', 'com', 130, 1.12, 0, 0, .78, .13, .62], trung: ['v', 'trung', 13, 1, 0, 0, .74, .2, .6], tom: ['v', 'tom', 7, .5, 0, 0, .62, .3, .55], hanh: ['v', 'hanh', 24, 1, 0, 0, .76, .24, .6] },
  comtam: { gao: ['d', 'com', 170, 1.1, -.36, -.12, .56, .12, .5], thit: ['v', 'suon', 2, .92, .5, .1, .2, .24, .12], trung: ['d', 'opla', 1, .85, -.4, .12, 0, .6, 0], cachua: ['d', 'lat', 4, .85, .12, .78, .42, .2, 0] },
  buncha: { bun: ['d', 'soi', 14, 1, -.22, 0, .52, .5, .2], thit: ['v', 'cha', 6, .95, .4, .22, .4, .7, .08], rau: ['d', 'la', 6, .95, .22, -.55, .45, .66, 0], hanh: ['d', 'hanh', 14, .95, -.2, .15, .5, .76, .1] },
  pho: { bun: ['v', 'soi', 13, 1.1, 0, 0, .58, .46, .1], bo: ['v', 'bo', 7, .95, -.12, .1, .52, .66, .06], hanh: ['d', 'hanh', 22, .95, 0, 0, .78, .68, .05], gia: ['d', 'gia', 10, .9, .42, -.3, .36, .66, .08] },
  banhxeo: { gao: ['v', 'bot', 1, 1, 0, 0, 0, .2, 0], tom: ['v', 'tom', 5, .48, 0, .16, 0, .34, 0], gia: ['v', 'gia', 12, .95, 0, .1, 0, .3, 0], rau: ['d', 'la', 7, .95, 0, .72, .5, .16, .06] },
  canhchua: { ca: ['v', 'ca', 4, .95, 0, 0, .52, .6, .04], thom: ['v', 'thom', 6, .95, 0, 0, .74, .64, .02], cachua: ['v', 'mui', 6, .9, 0, 0, .66, .64, .02], gia: ['d', 'gia', 12, .95, 0, 0, .72, .7, .04] },
};
const SOUP = { pho: '#c98a45', canhchua: '#e8853a' }, BOWL = { buncha: 1, pho: 1, canhchua: 1 }, HUE = ['#4aa3df', '#ffc93c', '#ff7fa5', '#58b947'], SPOT = [[-2.6, 1.75], [-2.6, 3.4], [2.6, 1.75], [2.6, 3.4]];
const spiral = (i, n, r, off = 0) => { const q = n < 2 ? 0 : Math.sqrt((i + .5) / n) * r, a = i * 2.4 + off; return [Math.cos(a) * q, Math.sin(a) * q, r ? q / r : 0] };
const bowlG = lathe([[0, 0], [.42, 0], [.75, .42], [.8, .46], [.7, .47], [.38, .1], [0, .1]]);
const plateG = bake([[lathe([[0, 0], [.7, .02], [1.2, .22], [1.24, .25], [1.16, .27], [.66, .08], [0, .08]]), '#fff'], [ring(1.1, .035, 7, 40), '#4aa3df', [0, .245, 0], [1.57, 0, 0]]]), toG = bake([[lathe([[0, 0], [.5, 0], [.62, .1], [1.14, .68], [1.19, .72], [1.1, .74], [.6, .2], [0, .16]]), '#fff'], [ring(1.02, .03, 7, 44), '#3f7fc9', [0, .54, 0], [1.57, 0, 0]], [ring(.9, .02, 7, 44), '#3f7fc9', [0, .42, 0], [1.57, 0, 0]]]);
const batterG = bake([[new T.CylinderGeometry(1.2, 1.22, .06, 48), '#ffcf3f'], ...Array.from({ length: 26 }, (_, i) => { const [x, z] = spiral(i, 26, 1.1); return [ball(.05, 8), '#ffe48a', [x, .03, z], [0, 0, 0], [1, .4, 1]] })]);
const foldG = bake([[new T.CylinderGeometry(1.02, 1.06, .1, 40, 1, false, Math.PI / 2, Math.PI), '#f7b52c', [0, .06, 0]], [new T.CylinderGeometry(.98, 1.04, .1, 40, 1, false, Math.PI / 2, Math.PI), '#ffc93c', [0, .3, .02], [.1, 0, 0]], [ring(1, .06, Math.PI, 30), '#e8962a', [0, .18, 0], [-1.57, 0, 0]], ...Array.from({ length: 12 }, (_, i) => [ball(.05, 8), '#e08a24', [Math.cos(.3 + i * .23) * .75, .37 - (i % 3) * .01, -.12 - Math.sin(.3 + i * .23) * .6], [0, 0, 0], [1.4, .3, 1]])]);

export const cook = { d: null, base: null, how: '', flow: [], i: -1, busy: 0, miss: 0, pour: 0, level: 1, full: () => { }, cutDone: () => { }, queue: 0, free: 0, bowls: [], step: -1, pos: 0, dir: 1, zone: [0, 0], run: 0, score: [], easy: 0, slow: 1, change: () => { }, hold: 0 };
let stuff = [], plate = null, plateSoup = null, tool = null, batter = null, done = 0, bump = 0, swirl = 0, spin = 0; const hot = gloss.clone();
const FOODS = ['rau', 'tom', 'gao', 'hanh', 'ca', 'bun', 'thit', 'gia', 'trung', 'thom', 'bo', 'cachua'], heaps = {}, mine = m => { m.castShadow = m.receiveShadow = true; return m };

function reset(how, flow) {
  cook.bowls.forEach(b => g.remove(b)); cook.bowls = []; stuff.forEach(m => m.removeFromParent()); if (plate) { g.remove(plate); plate.children.forEach(m => m.userData.tmp && m.geometry.dispose()); plate = null } batter?.removeFromParent(); pot?.removeFromParent(); batter = plateSoup = pot = null; stuff = []; fire.visible = false; done = 0; hot.color.set('#fff'); lid.visible = pan.visible = chopper.visible = false; egg?.removeFromParent(); egg = null;
  Object.assign(cook, { how, flow, i: -1, step: -1, pos: 0, run: 0, busy: 0, miss: 0, free: 0, pour: 0, level: 1, score: [], base: null, d: null }); if (tool) ves.remove(tool); tool = tools[how] ||= TOOL[how](); tool.position.set(0, 0, 0); ves.add(tool);
}
/* ---------- nồi nấu sẵn đầu buổi ---------- */
let pot = null; const POT = {
  com: () => pile(piece('com'), Array.from({ length: 190 }, (_, i) => { const [x, z, q] = spiral(i, 190, 1.05); return [[x, .16 + (1 - q) * .14 + (i % 3) * .03, z], [i, i * 2, i * 3], 1] })),
  leo: () => bake([...[0, 1, 2, 3].flatMap(i => { const a = i * 1.57 + .4, x = Math.cos(a) * .5, z = Math.sin(a) * .5; return [[cap(.11, .6), '#fff3df', [x, .34, z], [1.57, 0, a]], ...[-1, 1].map(s => [ball(.16, 12), '#fff3df', [x - Math.sin(a) * s * .38, .36, z + Math.cos(a) * s * .38]])] }), [ball(.24, 16), '#e9b56a', [0, .5, 0]], [ball(.2, 14), '#f7e2b8', [.55, .5, -.5]]]),
  cham: () => bake(Array.from({ length: 34 }, (_, i) => { const [x, z] = spiral(i, 34, .95); return [ball(.05, 8), i % 2 ? '#f0452f' : '#fff6e0', [x, .3, z], [0, i, 0], [1.4, .5, 1]] })),
  bot: () => bake(Array.from({ length: 30 }, (_, i) => { const [x, z] = spiral(i, 30, .9); return [ball(.15, 10), i % 3 ? '#fff6dc' : '#ffe9a8', [x, .28, z], [0, 0, 0], [1, .6, 1]] })),
  me: () => bake(Array.from({ length: 16 }, (_, i) => { const [x, z] = spiral(i, 16, .85); return [ball(.17, 12), i % 2 ? '#7a3f22' : '#96532c', [x, .32, z], [0, i, 0], [1.3, .7, .9]] })),
};
// Chảo rán trứng và thớt thái, kê tạm phía trên bếp khi cần
let egg = null; const eggM = gloss.clone(), pan = new T.Group(); pan.add(TOOL.chien()); pan.scale.setScalar(.72); pan.position.set(0, 2.62, 2.75); pan.visible = false; g.add(pan);
const chopper = new T.Group(), slab = mesh([[box(2.9, .22, 1.9, .1), '#e0a05c'], [box(2.6, .05, 1.6, .02), '#f0bd7c', [0, .1, 0]]]), blade = mesh([[box(.06, .62, 1.15, .03), '#dfe5ea', [0, .3, 0]], [cap(.09, .5), '#8f5229', [0, .5, .9], [1.57, 0, 0]]]); chopper.position.set(0, 2.62, 2.75); chopper.rotation.x = .22; chopper.add(slab, blade); chopper.visible = false; g.add(chopper); let whole = null, bits = [], hack = 0;
const CUTS = { hanh: ['hanh', 24, 1.15], cachua: ['lat', 9, 1], thom: ['thom', 8, .95], bo: ['bo', 9, .95], ca: ['ca', 6, .85] };
const sliced = id => heaps['cut' + id] ||= (([pc, n, sc]) => pile(piece(pc), Array.from({ length: n }, (_, i) => { const [x, z, q] = spiral(i, n, .5); return [[x, .4 + (1 - q) * .34, z], [rnd(-.5, .5), i * 2, rnd(-.5, .5)], sc] })))(CUTS[id]);
function layBoard(id) {
  [whole, ...bits].forEach(m => m?.removeFromParent()); const [pc, n, sc] = CUTS[id]; whole = mine(new T.Mesh(raw(id), gloss)); whole.scale.setScalar(1.25); whole.position.set(.55, .5, 0); whole.rotation.set(-.9, 0, id == 'hanh' || id == 'thom' ? -1.57 : 0); bits = Array.from({ length: n }, (_, i) => { const m = mine(new T.Mesh(piece(pc), gloss)), [x, z] = spiral(i, n, .5); m.position.set(-.7 + x * .9, .2 + i % 3 * .05, z); m.rotation.y = i; m.scale.setScalar(sc * .9); m.visible = false; return m }); chopper.add(whole, ...bits); chopper.visible = true;
}
const lid = mesh([[lathe([[0, .3], [.5, .26], [1.05, .1], [1.3, 0], [1.3, -.04], [1, .04], [0, .22]]), '#e9b9a0'], [ball(.15, 14), '#8f5229', [0, .38, 0]]], steel); lid.visible = false; g.add(lid);
const stream = new T.Mesh(new T.CylinderGeometry(.07, .1, 2.4, 14), new T.MeshBasicMaterial({ color: '#dff3fb', transparent: true, opacity: .85 })); stream.visible = false; g.add(stream);
export function setBase(id) {
  const B = BASE[id]; reset('nau', B.s); Object.assign(cook, { base: id, level: B.l }); soupM.color.set(B.c); stream.material.color.set(id == 'cham' ? '#c9722e' : id == 'bot' ? '#fffaf0' : '#dff3fb'); pot = mine(new T.Mesh(POT[id](), gloss)); tool.add(pot); advance();
}
export function setDish(d, uncut = []) {
  const D = DISH[d]; reset(D.how, FLOW[d].flatMap(x => uncut.includes(x) ? [CHOP[x], x] : [x])); cook.d = d; if (SOUP[d]) soupM.color.set(SOUP[d]); cook.i = -1;
  plate = new T.Group(); plate.position.set(0, 1.78, -.38); plate.add(mine(new T.Mesh(BOWL[d] ? toG : plateG, gloss))); g.add(plate);
  cook.bowls = [...D.need].sort((a, b) => FOODS.indexOf(a) - FOODS.indexOf(b)).map((id, i) => { const b = new T.Group(), f = mine(new T.Mesh(id == 'gao' ? heaps[D.base] ||= D.base == 'bot' ? bake([[cyl(.66, .5, .2), '#ffd76a', [0, .36, 0]], [ball(.09, 10), '#fff3c4', [.2, .46, .1], [0, 0, 0], [1.6, .3, 1]]]) : pile(piece('com'), Array.from({ length: 90 }, (_, i) => { const [x, z, q] = spiral(i, 90, .62); return [[x, .36 + (1 - q * q) * .34, z], [i, i * 2, i * 3], 1] })) : CUTS[id] && !uncut.includes(id) ? sliced(id) : heaps[id] ||= pile(raw(id), [0, 1, 2, 3].map(i => [[i == 3 ? 0 : Math.cos(i * 2.1) * .3, i == 3 ? .74 : .5, i == 3 ? 0 : Math.sin(i * 2.1) * .3], [id == 'hanh' || id == 'gia' ? -1.1 : -.5, i, .3], .56])), gloss)); b.position.set(SPOT[i][0], 1.46, SPOT[i][1]); b.add(mesh([[bowlG, HUE[i]]], gloss), f); b.userData = { id, f }; g.add(b); return b });
  cook.queue = 1;
}
export const begin = () => { if (cook.queue) { cook.queue = 0; advance() } }; // khách ngồi xuống rồi mới bắt đầu bước đầu tiên
export async function drop(b) {
  const { id, f } = b.userData; if (b.userData.used || !want()) return; if (id != want()) { cook.miss++; snd.play('no'); const x = b.position.x; tw(.35, t => b.position.x = x + Math.sin(t * Math.PI * 4) * .14 * (1 - t)); return 'sai' }
  b.userData.used = 1; cook.busy = 1;  f.visible = false; snd.play('tap'); const [where, pc, n, sc, cx, cz, R, y, dome] = PUT[cook.d][id], how = cook.how; cook.change();
  if (pc == 'bot') { batter = mine(new T.Mesh(batterG, hot)); batter.position.y = .2; tool.add(batter); snd.hiss(.7, .08); await tw(.6, t => batter.scale.set(.1 + t * .9, 1, .1 + t * .9)); return advance() }
  const spots = Array.from({ length: n }, (_, i) => { const [x, z, q] = spiral(i, n, R, cx * 3 + y * 5); return [[cx + x, y + (1 - q * q) * dome + rnd(0, .02), cz + z], pc == 'tom' ? [-1.2, 0, i * 1.7] : pc == 'com' ? [rnd(0, 6), rnd(0, 6), rnd(0, 6)] : pc == 'suon' ? [.12, .5 + i * .5, .1] : pc == 'opla' ? [.18, 0, .1] : pc == 'lat' ? [.5, i, 0] : [rnd(-.2, .2), rnd(0, 6), rnd(-.2, .2)], sc] });
  if (cook.d == 'banhxeo' && where == 'v') spots.forEach((s, i) => { s[0] = [-.72 + 1.44 * (i + .5) / n, y + (i % 2) * .04, cz + (i % 3) * .04] });
  const from = b.getWorldPosition(new T.Vector3()).add(new T.Vector3(0, .5, 0));
  if (cook.d == 'comtam' && id == 'trung') { pan.visible = true; snd.hiss(.6, .1); egg = mine(new T.Mesh(piece('opla'), eggM)); eggM.color.set('#fff'); g.add(egg); const p = pan.position; await tw(.55, t => { egg.position.set(from.x - 140 + (p.x - from.x + 140) * t, from.y + (p.y + .22 - from.y) * t + Math.sin(t * Math.PI) * 1.1, from.z + (p.z - from.z) * t); egg.scale.setScalar(.4 + .6 * t) }); return advance() }
  if (where == 'd') { const m = mine(new T.Mesh(pile(piece(pc), spots), gloss)); m.userData.tmp = 1; plate.add(m); const o = plate.worldToLocal(from.clone()); await tw(.55, t => { m.position.set(o.x * (1 - t), o.y * (1 - t) + Math.sin(t * Math.PI) * 1.6, o.z * (1 - t)); m.scale.setScalar(.35 + .65 * t) }); snd.note(420, .09, .05); return advance() }
  const o = tool.worldToLocal(from.clone()), fl = FLOOR[how]; snd.hiss(.5, .07);
  await Promise.all(spots.map((s, i) => {
    const m = mine(new T.Mesh(piece(pc), hot)); if (pc == 'com') m.castShadow = false; let p; if (how == 'xao') { const [x, z, q] = spiral(i, n, .86, y * 7); p = [x, fl + (1 - q) * .3 + q * q * .2 + (pc == 'com' ? rnd(-.05, .05) : .12), z] } else if (how == 'nuong') p = n == 2 ? [i ? .62 : -.62, fl, 0] : [(i % 3 - 1) * .8, fl, (i / 3 | 0) * .75 - .37]; else { const [x, z] = spiral(i, n, how == 'nau' ? .9 : .85, y * 9); p = [x, fl + (how == 'nau' ? 0 : .06), z] }
    m.scale.setScalar(sc * (how == 'nuong' ? 1.12 : 1)); m.rotation.set(...(how == 'nuong' ? [0, n == 2 ? .2 : i, 0] : s[1])); m.userData = { h: p, f: s, r: rnd(0, 6), sp: rnd(.7, 1.3), rot: m.rotation.clone() }; m.visible = false; tool.add(m); stuff.push(m); const e = rnd(0, .25), H = rnd(.9, 1.8);
    return tw(.7, t => { t = Math.max(0, (t - e) / (1 - e)); m.visible = t > 0; m.position.set(o.x + (p[0] - o.x) * t, o.y + (p[1] - o.y) * t + Math.sin(t * Math.PI) * H, o.z + (p[2] - o.z) * t) });
  })); return advance();
}
export const want = () => !cook.busy && !cook.run && typeof cook.flow[cook.i] == 'string' ? cook.flow[cook.i] : null; // nguyên liệu tới lượt
export const stepOf = () => Array.isArray(cook.flow[cook.i]) ? cook.flow[cook.i] : null;
const heat = a => a.filter(x => Array.isArray(x) && !x[5]).length, timers = () => heat(cook.flow);
function advance() {
  cook.i++; cook.busy = 0; const s = stepOf(); if (s) { cook.step++; cook.pos = 0; cook.dir = 1; cook.zone = [s[3][0] - cook.easy, s[3][1] + (s[1] == 'cham' ? 0 : cook.easy * .6)]; cook.run = 1; if (s[5] == 'cut') layBoard(s[6]); else fire.visible = !cook.base || s[1] == 'len' || cook.step > 1 && cook.base != 'cham' && cook.base != 'bot'; lid.visible = s[0] == 'Đậy nắp' } cook.change();
}
export function tap() { const s = stepOf(); if (!cook.run || s?.[1] != 'cham') return 0; cook.pos = Math.min(100, cook.pos + s[2]); spin += 1.1; if (s[5] == 'cut') { hack = 1; snd.note(170, .06, .09, 'square', 0, 90) } else snd.hiss(.16, .06, 2200 + Math.random() * 900); return cook.pos >= 100 }
// Bấm nút: chấm điểm bước này rồi sang bước sau. Trả về điểm khi nấu xong.
export async function act() {
  if (!cook.run) return null; const [a, z] = cook.zone, p = cook.pos, off = p < a ? a - p : p > z ? p - z : 0, q = Math.max(0, 1 - off / 34), how = cook.how, last = cook.i == cook.flow.length - 1; cook.run = 0; cook.busy = 1; cook.pour = 0; lid.visible = false; const kind = stepOf()[5]; cook.score.push(q); if (kind == 'cut') cook.free++; pop(kind == 'cut' ? 'Đều tay!' : q == 1 ? 'Chuẩn vị!' : q > .7 ? 'Tạm được' : p < a ? 'Hơi vội' : 'Quá tay'); snd.play(q == 1 ? 'good' : q > .7 ? 'tap' : 'no'); if (kind != 'cut') snd.hiss(.4, .08); cook.change();
  if (cook.base) { await wait(.45); if (!last) { advance(); return null } fire.visible = false; snd.play('bell'); cook.busy = 0; return mean() }
  if (kind == 'cut') { const id = stepOf()[6], b = cook.bowls.find(b => b.userData.id == id); cook.cutDone(id); await wait(.35); b.userData.f.geometry = sliced(id); await tw(.3, t => { chopper.position.y = 2.62 + t * .5; chopper.scale.setScalar(1 - t * .98) }); chopper.visible = false; chopper.position.y = 2.62; chopper.scale.setScalar(1); advance(); return null }
  if (kind == 'pan') { const [, , , sc, x, z, , y] = PUT[cook.d].trung; plate.attach(egg); const o = egg.position.clone(); await tw(.55, t => { egg.position.set(o.x + (x - o.x) * t, o.y + (y - o.y) * t + Math.sin(t * Math.PI) * 1.1, o.z + (z - o.z) * t); egg.scale.setScalar(1 + (sc - 1) * t); egg.rotation.x = .18 * t }); pan.visible = false; advance(); return null }
  if (!last) {
    if (how == 'nuong') await tw(.6, t => stuff.forEach(m => { m.position.y = m.userData.h[1] + Math.sin(t * Math.PI) * .9; m.rotation.z = t * TAU })); else if (how == 'xao') { bump = 1; await wait(.7) } else if (how == 'chien') { swirl = 1; await wait(.8) } else if (stepOf()[1] == 'lac') { const c = new T.Mesh(ball(.12, 10), new T.MeshStandardMaterial({ color: cook.step ? '#fff' : '#8a4a22', roughness: .3 })); tool.add(c); await tw(.5, t => c.position.set(0, 2.2 - t * 1.5, 0)); tool.remove(c); snd.note(500, .1, .05) }
    advance(); return null;
  }
  fire.visible = false; await serve(); return mean();
}
const mean = () => { const n = cook.score.length - cook.free; return n ? (cook.score.reduce((a, b) => a + b, 0) - cook.free) / n : 1 }; // thái đồ không tính điểm
async function serve() {
  const d = cook.d; tool.updateWorldMatrix(true, false); if (batter) { snd.hiss(.4, .1, 2400); const fold = mine(new T.Mesh(foldG, hot)); plate.add(fold); fold.visible = false; const b = batter; await tw(.35, t => b.scale.set(1, 1 + t * 3, 1 - t * .5)); tool.remove(b); batter = null; fold.visible = true; const o = plate.worldToLocal(ves.getWorldPosition(new T.Vector3()).add(new T.Vector3(0, .5, 0))); stuff.push(fold); fold.userData = { h: [o.x, o.y, o.z], f: [[0, .12, -.05], [0, 0, 0], .98], own: 1 }; fold.position.copy(o) }
  if (SOUP[d]) { plateSoup = new T.Mesh(discG, soupM); plateSoup.scale.set(.3, 1, .3); plateSoup.position.y = .3; plate.add(plateSoup); snd.hiss(.8, .08, 900); tw(.8, t => { plateSoup.position.y = .3 + t * .31; plateSoup.scale.set(.6 + t * .46, 1, .6 + t * .46) }) }
  await Promise.all(stuff.map(m => { const w = m.getWorldPosition(new T.Vector3()); if (!m.userData.own) plate.attach(m); const a = m.position.clone(), r = m.rotation.clone(), s = m.scale.x, [p, q, e] = m.userData.f, b = new T.Vector3(...p); return tw(rnd(.5, .8), t => { m.position.lerpVectors(a, b, t); m.position.y += Math.sin(t * Math.PI) * 1.5; m.rotation.set(r.x + (q[0] - r.x) * t, r.y + (q[1] - r.y) * t, r.z + (q[2] - r.z) * t); m.scale.setScalar(s + (e - s) * t) }) }));
  if (!BOWL[d]) { const x = mesh([[ball(.16, 10), '#58b947', [.86, .3, .5], [0, .5, 0], [1.3, .3, .8]], [ball(.16, 10), '#2f8f3e', [1, .3, .2], [0, 1.4, 0], [1.3, .3, .8]], [ball(.15, 12), '#f0452f', [.95, .33, .36], [0, 0, 0], [1, .7, 1]]], gloss); plate.add(x); tw(.35, t => x.scale.setScalar(t + .01), back) } done = 1; snd.play('bell');
}

/* ---------- khách: chỉ giữ người đang ăn và người đợi kế ---------- */
export const seat = { now: null, next: null, party: 0 }; const WAIT = [1.85, 1.5, -2.9], SIT = [0, 1.85, -2.05];
const invite = i => { const p = person(GUESTS[i % GUESTS.length]); p.userData.i = i; p.userData.off = rnd(0, 4); p.scale.setScalar(.01); g.add(p); return p };
const leave = p => { if (!p) return; tw(.35, t => p.scale.setScalar(1.02 * (1 - t) + .001)).then(() => { g.remove(p); p.userData.free() }) };
export async function callGuest(i, more) {
  seat.party = 0; leave(seat.now); let p = seat.next; if (p?.userData.i != i) { leave(p); p = invite(i); p.position.set(...WAIT) } seat.now = p; seat.next = null; const a = p.position.clone(), s = p.scale.x, b = new T.Vector3(...SIT); snd.play('bell');
  if (more) { const n = seat.next = invite(i + 1); n.position.set(...WAIT); tw(.6, t => n.scale.setScalar(.8 * t + .001)) } await tw(.7, t => { p.position.lerpVectors(a, b, t); p.position.y += Math.abs(Math.sin(t * Math.PI * 2)) * .25; p.scale.setScalar(s + (1.02 - s) * t) });
}
// Nhân viên đứng phụ trong quán
let crew = null; export function setCrew(on) { if (on && !crew) { crew = person({ vrm: 'nu', dye: '#fff3d6', pic: 'b3' }); crew.position.set(-1.6, 1.62, -2.75); crew.scale.setScalar(.82); g.add(crew) } if (crew) crew.visible = !!on }
export const clearGuests = () => { leave(seat.now); leave(seat.next); seat.now = seat.next = null };

const C0 = new T.Color('#fff'), C1 = new T.Color('#ffcf8e'), C2 = new T.Color('#4a2c1e'), v = new T.Vector3();
// Tiếng xèo xèo khi xào, nướng, chiên và tiếng sôi khi nấu nước
let siz = 0, gurgle = 0; ticks.push(dt => { if (!cook.run || cook.hold || (siz -= dt) > 0) return; if (cook.base && stepOf()[1] != 'len' || stepOf()[5] == 'cut') return; if (cook.how == 'nau' && stepOf()[5] != 'pan') { siz = .16; snd.note(170 + Math.random() * 200, .09, .035, 'sine', 0, 520) } else { siz = .2; snd.hiss(.32, .02 + Math.random() * .025, 4200 + Math.random() * 2200) } });
ticks.push((dt, t) => {
  if (game.scene != 3) return; const b = calm ? 0 : Math.sin(t * 2.4);
  for (const p of [seat.now, seat.next]) if (p) { p.userData.tick(t + p.userData.off, b * .045, eye.yaw); if (p == seat.now && seat.party && !calm) p.position.y = SIT[1] + Math.abs(Math.sin(t * 6)) * .14 }
  if (crew?.visible) crew.userData.tick(t + 1.7, b * .04, eye.yaw); const how = cook.how, s = stepOf(); if (!how) return;
  stream.visible = !!cook.pour && !cook.hold; stream.position.set(0, 3.3, 2.4); lid.position.set(0, 2.05, 2.4);
  if (cook.run && !cook.hold && s[1] == 'rot') { if (cook.pour) { cook.pos = Math.min(100, cook.pos + dt * s[2]); if ((gurgle -= dt) < 0) { gurgle = .12; snd.note(300 + cook.pos * 5, .1, .04, 'sine', 0, 420 + cook.pos * 6) } if (cook.pos >= 100) cook.full() } }
  else if (cook.run && !cook.hold && s[1] == 'cham') cook.pos = Math.max(0, cook.pos - dt * 5);
  else if (cook.run && !cook.hold) { cook.pos += dt * s[2] * cook.dir * cook.slow; if (cook.pos >= 100) { cook.pos = 100; if (s[1] == 'lac') cook.dir = -1 } if (cook.pos <= 0) { cook.pos = 0; cook.dir = 1 } }
  if (cook.base) { const B = BASE[cook.base]; if (s?.[1] == 'rot') cook.level = B.l + (1 - B.l) * cook.pos / 100; else if (B.dry && s?.[1] == 'len') cook.level = Math.max(-.2, cook.step == 2 ? 1 - cook.pos / 100 : -.2); if (pot) { spin = Math.max(0, spin - dt * 3); pot.rotation.y += dt * spin * 4; if (B.dry && cook.step > 1) pot.scale.y = Math.min(2.6, pot.scale.y + dt * .28 * (cook.run ? 1 : 0)) } }
  else if (!done && cook.run && s[5]) { if (s[5] == 'cut') { hack = Math.max(0, hack - dt * 7); const u = cook.pos / 100; whole.visible = u < .97; whole.scale.x = 1.25 * (1 - u * .8); whole.position.x = .55 + u * .25; blade.position.set(.05 - u * .1, .45 + (1 - hack) * .5, 0); bits.forEach((m, i) => m.visible = (i + 1) / bits.length <= u + .02) } else { const e = cook.pos / ((s[3][0] + s[3][1]) / 2); eggM.color.copy(C0).lerp(C1, Math.max(0, e - .5) * .7).lerp(C2, Math.max(0, Math.min(1, (e - 1.2) / .4))); egg.rotation.z = Math.sin(t * 22) * .03 } }
  else if (!done && cook.run) { const e = s[1] == 'len' ? cook.pos / ((cook.zone[0] + cook.zone[1]) / 2) : 0, w = (heat(cook.flow.slice(0, cook.i)) + Math.min(1, e)) / timers(); if (how != 'nau') hot.color.copy(C0).lerp(C1, w).lerp(C2, Math.max(0, Math.min(1, (e - 1.2) / .4))) }
  const on = fire.visible; if (on) fire.children.forEach((m, i) => m.scale.set(1, .8 + Math.sin(t * 18 + i * 2) * .3, 1)); if (bump > 0) bump = Math.max(0, bump - dt * 1.4); if (swirl > 0) swirl = Math.max(0, swirl - dt * 1.25);
  if (tool && !done) { tool.rotation.z = how == 'xao' && on ? Math.sin(t * 5) * .05 + bump * .2 * Math.sin(t * 14) : 0; tool.rotation.x = swirl * .22 * Math.sin(t * 12); tool.position.x = swirl * .2 * Math.cos(t * 12); if (how == 'xao' && cook.run || bump) stuff.forEach(m => { const j = Math.max(0, Math.sin(t * 5 + m.userData.r * .25)) ** 2 * (.45 + bump * 1.6); m.position.y = m.userData.h[1] + j * m.userData.sp; m.rotation.x += dt * 5 * j }); if (how == 'nau' && on) { stuff.forEach(m => m.position.y = m.userData.h[1] + Math.sin(t * 6 + m.userData.r) * .04); } if (how == 'nau') { const p = tool.userData.soup; p.visible = cook.level > 0; p.position.y = .2 + .52 * cook.level + (on ? Math.sin(t * 9) * .012 : 0) } }
  coalM.color.setHSL(.055 + Math.sin(t * 3) * .012, 1, .55); steam.forEach(m => { const o = (t * .35 + m.userData.o) % 1, u = on || done && !cook.base; m.position.set(Math.sin(o * 5 + m.userData.o * 9) * .5, (done ? 2.5 : 2.6) + o * 2.2, done ? -.5 : 2.2); m.scale.setScalar(.5 + o * 1.2); m.material.opacity = u ? Math.sin(o * Math.PI) * (done ? .1 : .26) : 0 });
});
