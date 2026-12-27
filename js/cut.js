// Dao thớt: cắt tới đâu quả tách ra tới đó, lộ ruột thật.
import * as T from 'three';
import { ball, box, cyl, cap, mesh, matte, gloss, metal, raw } from './models.js';
import { HAND } from './data.js';
import { G, R, cam, tw, wait, rnd, ticks, game, eye, snd, pop, aim, touch, screenOf } from './core.js';
import { board } from './prep.js'; // nạp trước để phần chạm ở đây đè lên phần ghép 3

R.localClippingEnabled = true;
export const cutter = { on: 0, near: 0, left: 0, total: 0, change: () => { }, pause: () => 0 };
const g = new T.Group(); g.position.set(0, -.75, 0); g.rotation.x = -.55; g.visible = false; G[2].add(g);
export const table = mesh([[box(13, 8.4, .6, .2), '#fff3df', [0, -.2, -.86]], [box(13, .5, .7, .2), '#e2512b', [0, -4.3, -.9]], [box(6.7, 5.3, .5, .3), '#d9944f', [0, 0, -.27]], [box(6.2, 4.8, .1, .04), '#eeb877', [0, 0, -.05]], ...[-1.7, -.6, .6, 1.7].map(y => [box(5.6, .03, .02, .005), '#dba260', [0, y, .005]]), [cyl(.2, .2, .06, 20), '#8f5229', [2.75, 2.15, 0], [1.57, 0, 0]]]); table.position.y = .35; g.add(table);
const knife = new T.Group(); knife.add(mesh([[box(.07, 3.3, 1.05, .03), '#e6ebef', [0, .55, .56]], [box(.1, .3, .5, .04), '#aab2ba', [0, -1.1, .75]]], metal), mesh([[cap(.19, 1.1), '#8f5229', [0, -1.95, .78]], ...[-.35, .1].map(y => [ball(.06, 8), '#ffd98a', [.17, -1.95 + y, .78]])])); knife.traverse(m => m.castShadow = true); knife.rotation.y = .3; g.add(knife);
const dash = new T.MeshBasicMaterial({ color: '#fff', depthTest: false, transparent: true, toneMapped: false });

/* ---------- mặt cắt: vẽ ruột từng loại ---------- */
const INK = {
  cachua(x) { x.fillStyle = '#d8281c'; x.fillRect(0, 0, 256, 256); dot(x, 128, 128, 106, '#ff6a4d'); for (let i = 0; i < 5; i++) { const a = i * 1.257 + .3; x.save(); x.translate(128 + Math.cos(a) * 58, 128 + Math.sin(a) * 58); x.rotate(a); x.fillStyle = '#d93220'; x.beginPath(); x.ellipse(0, 0, 32, 27, 0, 0, 7); x.fill(); for (let j = 0; j < 6; j++) { x.fillStyle = '#ffe3a1'; x.beginPath(); x.ellipse(Math.cos(j) * 17, Math.sin(j) * 14, 6, 3.6, j, 0, 7); x.fill() } x.restore() } dot(x, 128, 128, 20, '#ffb59b') },
  thom(x) { x.fillStyle = '#c77d12'; x.fillRect(0, 0, 256, 256); dot(x, 128, 128, 103, '#ffd23f'); x.strokeStyle = '#f0ae1c'; x.lineWidth = 3; for (let i = 0; i < 26; i++) { const a = i * .2417; x.beginPath(); x.moveTo(128 + Math.cos(a) * 40, 128 + Math.sin(a) * 40); x.lineTo(128 + Math.cos(a) * 94, 128 + Math.sin(a) * 94); x.stroke() } dot(x, 128, 128, 31, '#fff0a6') },
  hanh(x) { x.fillStyle = '#cdeb93'; x.fillRect(0, 0, 256, 256) },
  thit(x) { x.fillStyle = '#f2737d'; x.fillRect(0, 0, 256, 256);[['#c98a5c', 0, 34], ['#fff1ea', 34, 34], ['#ee6672', 68, 46], ['#fff1ea', 114, 28], ['#ee6672', 142, 54], ['#ffd9d6', 196, 60]].forEach(([c, y, h]) => { x.fillStyle = c; x.fillRect(0, y, 256, h) }); x.strokeStyle = '#ffb3b3'; x.lineWidth = 3; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(i * 30, 76 + i % 2 * 82); x.lineTo(i * 30 + 18, 98 + i % 2 * 82); x.stroke() } },
  bo(x) { x.fillStyle = '#ffe9e2'; x.fillRect(0, 0, 256, 256); dot(x, 128, 128, 98, '#c62a3d'); x.strokeStyle = '#ffa9a6'; x.lineWidth = 5; x.lineCap = 'round'; for (let i = 0; i < 13; i++) { const a = i * 2.4, r = 16 + i * 5; x.beginPath(); x.moveTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); x.lineTo(128 + Math.cos(a + .4) * (r + 14), 128 + Math.sin(a + .4) * (r + 14)); x.stroke() } },
  ca(x) { x.fillStyle = '#8fb9d3'; x.fillRect(0, 0, 256, 256); dot(x, 128, 128, 101, '#ffe3d3'); x.strokeStyle = '#f7bda3'; x.lineWidth = 5; for (const r of [82, 60, 38]) { x.beginPath(); x.arc(128, 128, r, 0, 7); x.stroke() } dot(x, 128, 128, 15, '#fff'); dot(x, 128, 128, 7, '#e58a72') },
}, dot = (x, a, b, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill() }, JUICE = { cachua: '#ff5a3c', thom: '#ffd23f', hanh: '#9ed65a', thit: '#ff9da0', bo: '#d8404f', ca: '#dff1fb' }, skin = {};
const inside = id => skin[id] ||= (() => { const c = document.createElement('canvas'); c.width = c.height = 256; INK[id](c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t })();
// Đếm mặt trước, mặt sau để biết chỗ nào nằm trong ruột, rồi chỉ tô mặt cắt ở đó
const count = (side, op) => new T.MeshBasicMaterial({ side, depthWrite: false, depthTest: false, colorWrite: false, stencilWrite: true, stencilFunc: T.AlwaysStencilFunc, stencilFail: op, stencilZFail: op, stencilZPass: op });
const quad = [1, -1].map(s => new T.PlaneGeometry(1, 1).rotateY(s * Math.PI / 2));

let id = '', geo = null, dim = null, segs = [], guides = [], later = [], marks = [], end = null, busy = 0, tol = .5, path = null, token = 0, down = 0;
const mid = s => (Math.max(s.a, -dim.x) + Math.min(s.b, dim.x)) / 2, wide = s => Math.min(s.b, dim.x) - Math.max(s.a, -dim.x), segAt = x => segs.find(s => x >= s.a && x <= s.b);
function slice(a, b, from) {
  const o = new T.Group(), m = gloss.clone(), pl = [new T.Plane(), new T.Plane()]; m.clippingPlanes = pl; m.clipShadows = true; const body = new T.Mesh(geo, m); body.castShadow = body.receiveShadow = true; const s = { a, b, o, body, pl, faces: [], x: 0, tx: 0, r: 0, tr: 0, z: 0 }; s.x = s.tx = mid(s) + (from ? from.x - mid(from) : 0); s.r = s.tr = from ? from.r : 0; body.position.x = -mid(s); o.add(body);
  for (const [k, v] of [[1, a], [0, b]]) if (Math.abs(v) < 9) {
    const f = [count(T.BackSide, T.IncrementWrapStencilOp), count(T.FrontSide, T.DecrementWrapStencilOp)].map(q => { q.clippingPlanes = [pl[k]]; const c = new T.Mesh(geo, q); body.add(c); return c }), q = new T.Mesh(quad[k], new T.MeshStandardMaterial({ map: inside(id), roughness: .42, stencilWrite: true, stencilRef: 0, stencilFunc: T.NotEqualStencilFunc, stencilFail: T.ReplaceStencilOp, stencilZFail: T.ReplaceStencilOp, stencilZPass: T.ReplaceStencilOp }));
    const e = id == 'thit' || id == 'hanh' ? 1 : Math.max(.3, Math.sqrt(Math.max(0, 1 - (v / dim.x) ** 2))) / .84; q.position.set(v, 0, dim.z / 2); q.scale.set(1, dim.y * 2 * e, dim.z * e); q.receiveShadow = true; q.onAfterRender = r => r.clearStencil(); body.add(q); s.faces.push({ k, v, f, q });
  }
  g.add(o); return s;
}
const toss = s => { s.o.removeFromParent(); s.body.material.dispose(); s.faces.forEach(x => { x.f.forEach(m => m.material.dispose()); x.q.material.dispose() }) };
const line = x => { const m = new T.Group(); for (let i = -4; i <= 4; i++) { const d = new T.Mesh(box(.075, .24, .02, .008), dash); d.renderOrder = 90; d.position.y = i / 4 * (dim.y + .3); m.add(d) } g.add(m); marks.push(m); return { x, m } };
export function openCut(k, sharp, ok) {
  closeCut(); id = k; end = ok; const H = HAND[k]; geo = raw(k).clone(); if (H[4]) geo.rotateZ(-Math.PI / 2); geo.center(); geo.computeBoundingBox(); let b = geo.boundingBox; const s = Math.min(4.5 / (b.max.x * 2), 2.9 / (b.max.y * 2)); geo.scale(s, s, s * Math.min(1, 1.9 / (b.max.z * 2 * s))); geo.computeBoundingBox(); b = geo.boundingBox; dim = { x: b.max.x, y: b.max.y, z: b.max.z * 2 }; geo.translate(0, 0, dim.z / 2);
  segs = [slice(-9, 9)]; const all = Array.from({ length: H[1] }, (_, i) => -dim.x + dim.x * 2 * (i + 1) / (H[1] + 1)); cutter.half = k == 'cachua' || k == 'thom'; if (cutter.half) { guides = [line(0)]; later = all.filter(x => Math.abs(x) > .01) } else guides = all.map(line);
  tol = .5 + sharp * .12; busy = 0; path = null; down = 0; g.visible = true; board.visible = false; document.body.classList.add('cut'); knife.visible = true; knife.position.set(guides[0].x, -1.4, dim.z + 1.2); Object.assign(cutter, { on: 1, id: k, qs: [] }); left(); place(0, 1);
}
export function closeCut() { token++; cutter.on = 0; segs.forEach(toss); marks.forEach(m => m.removeFromParent()); segs = []; guides = []; later = []; marks = []; geo?.dispose(); geo = null; g.visible = false; document.body.classList.remove('cut') }
const left = () => { cutter.left = guides.length + later.length; cutter.total = HAND[id][1]; cutter.change() };
// Xếp các miếng: đang cắt thì hở khe, bổ đôi thì lật ruột ra, xong thì ngả ra cho thấy từng lát
function lay(mode) {
  const n = segs.length; if (mode == 'fan') { const w = segs.map(s => Math.max(.6, Math.min(.8, wide(s)))), all = w.reduce((a, b) => a + b, 0); let x = -all / 2; segs.forEach((s, i) => { const l = i < n / 2; s.tx = x + w[i] / 2 + (l ? -.12 : .12); s.tr = l ? -.8 : .8; x += w[i] }); return }
  segs.forEach((s, i) => { s.tx = mid(s) + (i - (n - 1) / 2) * (mode == 'open' ? 1.5 : .2); s.tr = mode == 'open' ? i ? .95 : -.95 : 0 });
}
function place(dt, now) {
  const e = now ? 1 : Math.min(1, dt * 10); for (const s of segs) { s.x += (s.tx - s.x) * e; s.r += (s.tr - s.r) * e; s.o.position.set(s.x, 0, wide(s) / 2 * Math.abs(Math.sin(s.r)) + .01); s.o.rotation.y = s.r }
  for (const u of guides) { const s = segAt(u.x); u.m.position.set(u.x + s.x - mid(s), 0, dim.z + .08) }
}
async function chop(wx) {
  if (busy) return; let best = null; for (const u of guides) { const d = Math.abs(u.m.position.x - wx); if (!best || d < best.d) best = { u, d } } if (!best || best.d > 1.2) return snd.play('no');
  const me = token, u = best.u, s = segAt(u.x), x = Math.max(Math.max(s.a, -dim.x) + .12, Math.min(Math.min(s.b, dim.x) - .12, wx - s.x + mid(s))), q = Math.max(.15, Math.min(1, 1 - (best.d - .13) / tol)); busy = 1; down = 1;
  const z = knife.position.z, y = knife.position.y; knife.position.x = wx; await tw(.09, t => { knife.position.z = z * (1 - t) + .02; knife.position.y = y + (-.1 - y) * t }); if (me != token) return;
  segs.splice(segs.indexOf(s), 1, slice(s.a, x, s), slice(x, s.b, s)); toss(s); u.m.removeFromParent(); guides.splice(guides.indexOf(u), 1); cutter.qs.push(q); snd.note(180, .07, .1, 'square', 0, 90); snd.hiss(.09, .13, 1900); if (q < .5) pop('Hơi lệch'); drops(wx);
  const first = cutter.half && later.length; left(); lay(first ? 'open' : ''); await tw(.16, t => knife.position.z = t * (dim.z + 1)); down = 0; if (me != token) return;
  if (first) { knife.visible = false; pop('Bổ đôi!'); await wait(1.1); if (me != token) return; lay(''); await wait(.4); if (me != token) return; guides = later.splice(0).map(line); knife.visible = true }
  else if (!guides.length) { knife.visible = false; lay('fan'); await wait(1.15); if (me == token) end?.(cutter.qs.reduce((a, b) => a + b, 0) / cutter.qs.length); return }
  busy = 0;
}
const dropG = ball(.07, 8), drops = x => { for (let i = 0; i < 7; i++) { const m = new T.Mesh(dropG, new T.MeshStandardMaterial({ color: JUICE[id], roughness: .3 })), a = rnd(0, 6.28), r = rnd(.5, 1.3), y = rnd(-1, 1) * dim.y * .6; g.add(m); marks.push(m); tw(rnd(.35, .55), t => { m.position.set(x + Math.cos(a) * r * t, y + Math.sin(a) * r * t, dim.z * .6 * (1 - t) + Math.sin(t * Math.PI) * .7 + .05); m.scale.setScalar(1.2 - t * .9) }).then(() => { m.removeFromParent(); m.material.dispose() }) } };
export const cutSpots = () => busy ? [] : guides.map(u => [1, -1].map(s => { const v = new T.Vector3(u.m.position.x, s * (dim.y + .2), dim.z * .7); return screenOf(g.localToWorld(v)) }));

const inv = new T.Matrix4(), pl = new T.Plane(new T.Vector3(0, 0, 1), 0), hit = new T.Vector3(), at = e => { const r = aim(e).ray.clone().applyMatrix4(inv.copy(g.matrixWorld).invert()); pl.constant = -dim.z * .7; return r.intersectPlane(pl, hit) ? [hit.x, hit.y] : null }, ready = () => cutter.on && !busy && !cutter.pause(), old = { ...touch };
const hold = p => { if (down) return; knife.position.x = p[0]; knife.position.y = Math.max(-2.4, Math.min(1.6, p[1] - .8)); knife.position.z = dim.z * .85 }, stroke = () => { const x = path.x; path = null; chop(x.reduce((a, b) => a + b, 0) / x.length) };
touch.down = e => { if (!cutter.on) return old.down?.(e); if (!ready()) return; const p = at(e); if (!p) return; path = { x: [p[0]], lo: p[1], hi: p[1] }; hold(p) };
touch.move = (x, y, e) => { if (!cutter.on) return old.move?.(x, y, e); if (!path || !ready()) return; const p = at(e); if (!p) return; hold(p); path.x.push(p[0]); path.lo = Math.min(path.lo, p[1]); path.hi = Math.max(path.hi, p[1]); if (path.hi - path.lo > dim.y * 1.3) stroke() };
touch.up = e => { if (!cutter.on) return old.up?.(e); if (path && e && ready()) { const d = path.hi - path.lo; if (d > dim.y * .6 || d < .25 && Math.max(...path.x) - Math.min(...path.x) < .25) return stroke() } path = null };
const N = new T.Vector3(), P = new T.Vector3(), Z = new T.Matrix3();
ticks.push((dt, t) => {
  if (game.scene == 2 && !eye.moving) { const k = Math.min(1, dt * 7); eye.h += ((cutter.on || cutter.near ? 5.3 : 9.4) - eye.h) * k; eye.w += ((cutter.on || cutter.near ? 6.9 : 7.1) - eye.w) * k; eye.y += ((cutter.on || cutter.near ? -.35 : .15) - eye.y) * k } // lại gần thớt khi cắt
  if (!cutter.on || game.scene != 2) return; place(dt); dash.opacity = .75 + Math.sin(t * 5) * .25; g.updateMatrixWorld(true);
  if (!busy && !path && guides.length) { const k = Math.min(1, dt * 8), p = knife.position; p.x += (guides[0].m.position.x - p.x) * k; p.y += (-1.3 - p.y) * k; p.z += (dim.z + .9 + Math.sin(t * 3) * .15 - p.z) * k }
  for (const s of segs) { Z.getNormalMatrix(s.body.matrixWorld); for (const [k, v, d] of [[1, s.a, 1], [0, s.b, -1]]) s.pl[k].setFromNormalAndCoplanarPoint(N.set(d, 0, 0).applyMatrix3(Z).normalize(), P.set(v, 0, 0).applyMatrix4(s.body.matrixWorld)) }
  let k = 1; for (const s of segs) for (const c of s.faces) { const on = s.pl[c.k].distanceToPoint(cam.position) < 0; c.q.visible = on; c.f.forEach(m => { m.visible = on; m.renderOrder = k }); c.q.renderOrder = k + .5; k++ }
});
