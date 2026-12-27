// Ướp đồ: giữ để rót từng thứ gia vị cho tới vạch xanh, rồi trộn cho thấm.
import * as T from 'three';
import { ball, box, cyl, cap, lathe, mesh, matte, gloss, piece } from './models.js';
import { MARI } from './data.js';
import { sign } from './places.js';
import { G, tw, wait, rnd, ticks, game, snd, pop, aim, touch } from './core.js';
import { cutter, table } from './cut.js';

export const mix = { on: 0, left: 0, total: 0, tip: '', change: () => { } };
const g = new T.Group(); g.position.set(0, -.75, 0); g.rotation.x = -.55; g.visible = false; G[2].add(g);
const top = new T.Mesh(table.geometry, table.material); top.position.y = .35; top.receiveShadow = true; const up = new T.Group(); up.rotation.x = Math.PI / 2; g.add(top, up); // up: trục y chỉ lên khỏi mặt bàn
const two = gloss.clone(); two.side = T.DoubleSide; const bowl = mesh([[lathe([[0, 0], [1.05, 0], [1.75, .62], [2.02, 1.12], [2.1, 1.14], [2.08, 1.04], [1.85, .56], [1.1, -.02], [0, -.04]]), '#f7fbff'], [lathe([[1.9, .8], [2.0, 1.02], [2.03, 1.02], [1.93, .8]]), '#4aa3df']], two); bowl.position.z = .85; up.add(bowl);
const meat = new T.Group(), skin = gloss.clone(); bowl.add(meat);
const stick = mesh([-.09, .09].map(x => [cyl(.05, .035, 3, 10), '#a8683a', [x, 1.5, 0]]), matte); stick.visible = false; bowl.add(stick);
// Vạch đo: đổ tới khoảng xanh thì thả
const bar = new T.Group(); bar.position.set(2.95, -.85, .2); g.add(bar); const paint = c => new T.MeshBasicMaterial({ color: c, toneMapped: false }), LONG = 3; bar.add(new T.Mesh(box(.46, LONG + .16, .1, .05), paint('#4a2430'))); const zone = new T.Mesh(new T.PlaneGeometry(.32, 1), paint('#38c274')), fill = new T.Mesh(new T.PlaneGeometry(.32, 1), paint('#ffd84d')), tick = new T.Mesh(box(.62, .09, .08, .03), paint('#fff')); zone.position.z = .07; fill.position.z = .06; tick.position.z = .12; bar.add(zone, fill, tick);

const LOOK = { 'Nước mắm': ['#7a3514', 1], 'Đường': ['#fffaf0'], 'Muối': ['#f4f8ff'], 'Tiêu': ['#4b4148'], 'Tỏi băm': ['#fff0b8'], 'Nghệ': ['#f2a516'], 'Hành tím': ['#b66aa8'] };
const shape = n => { const [c, wet] = LOOK[n], o = new T.Group(); o.add(wet ? mesh([[lathe([[0, 0], [.33, 0], [.35, .06], [.35, .72], [.13, 1.02], [.12, 1.25], [0, 1.25]]), c], [cyl(.16, .16, .18, 16), '#e2342b', [0, 1.3, 0]], [cyl(.36, .36, .36, 20), '#ffd84d', [0, .4, 0]]], gloss) : mesh([[cyl(.36, .33, .72, 20), c, [0, .36, 0]], [cyl(.38, .38, .22, 20), '#e58a3a', [0, .82, 0]], [ball(.36, 16), '#e58a3a', [0, .92, 0], [0, 0, 0], [1, .3, 1]]], gloss)); const s = sign(n, 1.5, .42, '#fff', '#4a2430'); s.position.set(0, wet ? 1.85 : 1.5, 0); s.rotation.x = -.95; o.add(s); return o };
const jars = {}, dropG = ball(.055, 8), grains = Array.from({ length: 26 }, () => { const m = new T.Mesh(dropG, new T.MeshStandardMaterial({ roughness: .4 })); m.visible = false; up.add(m); return m });
let list = [], step = 0, level = 0, pour = 0, band = [.5, .7], qs = [], stir = 0, last = null, end = null, busy = 0, token = 0, spin = 0, gone = 0, taste = new T.Color('#fff'), soak = 0;
const GO = { thit: ['thitsong', 13, 1.5], bo: ['bosong', 13, 1.5], ca: ['ca', 8, 1.7], tom: ['tom', 8, .8] };
export function openMix(k, ok) {
  closeMix(); end = ok; list = MARI[k]; step = level = stir = busy = soak = gone = spin = 0; qs = []; const [pc, n, s] = GO[k]; skin.color.set('#fff'); taste.set(k == 'tom' || k == 'ca' ? '#ffc98a' : '#d99a6a');
  for (let i = 0; i < n; i++) { const r = Math.sqrt((i + .5) / n) * 1.02, a = i * 2.4, m = new T.Mesh(piece(pc), skin); m.castShadow = m.receiveShadow = true; m.position.set(Math.cos(a) * r, .42 + (i % 3) * .15 + (1 - r / 1.02) * .28, Math.sin(a) * r); m.rotation.set(rnd(-.25, .25) - (pc == 'tom' ? 1.2 : 0), a, rnd(-.25, .25)); m.scale.setScalar(s); m.userData = { y: m.position.y, r: rnd(0, 6) }; meat.add(m) }
  list.forEach((x, i) => { const j = jars[x] ||= shape(x); j.userData.home = [(i - (list.length - 1) / 2) * 1.85, 0, -2.35]; j.position.set(...j.userData.home); j.rotation.set(0, 0, 0); up.add(j) }); g.visible = true; bar.visible = true; mix.on = cutter.near = 1; document.body.classList.add('cut'); next();
}
export function closeMix() { token++; mix.on = cutter.near = pour = 0; last = null; meat.clear(); Object.values(jars).forEach(j => j.removeFromParent()); grains.forEach(m => m.visible = false); stick.visible = false; g.visible = false; document.body.classList.remove('cut') }
function next() { mix.total = list.length + 1; mix.left = mix.total - step; level = 0; busy = 0; if (step < list.length) { const a = rnd(.42, .62); band = [a, a + .17]; mix.tip = `Giữ tay để rót ${list[step].toLowerCase()}, tới vạch xanh thì thả` } else { mix.tip = 'Quay đũa vòng tròn trong tô, trộn cho thấm'; stick.visible = true; zone.visible = false } zone.visible = step < list.length; mix.change() }
async function stop() {
  pour = 0; if (level < .05 || busy) return; busy = 1; const me = token, off = level < band[0] ? band[0] - level : Math.max(0, level - band[1]), q = Math.max(.2, 1 - off * 2.6); qs.push(q); snd.play(q == 1 ? 'good' : 'tap'); pop(q == 1 ? 'Vừa miệng!' : level < band[0] ? 'Hơi nhạt' : 'Hơi đậm tay'); await wait(.55); if (me != token) return; step++; next();
}
const P = new T.Vector3(), plane = new T.Plane(), at = e => { g.updateMatrixWorld(true); plane.setFromNormalAndCoplanarPoint(new T.Vector3(0, 1, 0).transformDirection(up.matrixWorld), bowl.localToWorld(new T.Vector3(0, .8, 0))); return aim(e).ray.intersectPlane(plane, P) ? bowl.worldToLocal(P.clone()) : null }, ready = () => mix.on && !busy && !cutter.pause(), old = { ...touch };
touch.down = e => { if (!mix.on) return old.down?.(e); if (!ready()) return; if (step < list.length) pour = 1; else last = at(e) };
touch.move = (x, y, e) => { if (!mix.on) return old.move?.(x, y, e); if (!last || !ready()) return; const p = at(e); if (!p) return; const d = Math.min(1, p.distanceTo(last)); last = p; stir = Math.min(1, stir + d / 17); spin = Math.min(5, spin + d * 1.6); if ((gone += d) > .8) { gone = 0; snd.hiss(.12, .05, 900 + Math.random() * 500) } if (stir >= 1) finish() };
touch.up = e => { if (!mix.on) return old.up?.(e); if (pour) stop(); last = null };
async function finish() { busy = 1; last = null; mix.left = 0; mix.change(); const me = token; await wait(.5); if (me == token) end?.(qs.reduce((a, b) => a + b, 0) / qs.length) }

ticks.push((dt, t) => {
  if (!mix.on || game.scene != 2) return; if (pour && cutter.pause()) pour = 0; const k = Math.min(1, dt * 9), n = list[step];
  if (pour && !busy) { level = Math.min(1, level + dt * .42); soak = Math.min(1, soak + dt * .12); if (level >= 1) stop(); if (Math.random() < dt * 9) LOOK[n][1] ? snd.note(300 + level * 400, .09, .035, 'sine', 0, 420 + level * 500) : snd.hiss(.05, .05, 5200) }
  list.forEach((x, i) => { const j = jars[x], h = j.userData.home, on = i == step, p = pour && on ? [.95, 2.2, .35] : [h[0], on ? Math.abs(Math.sin(t * 4)) * .22 : 0, h[2]]; ['x', 'y', 'z'].forEach((c, q) => j.position[c] += (p[q] - j.position[c]) * k); j.rotation.z += ((pour && on ? 2.1 : 0) - j.rotation.z) * k; j.children[1].visible = !(pour && on) });
  grains.forEach((m, i) => { m.visible = !!pour && !!n; if (!m.visible) return; const o = (t * 1.9 + i / grains.length) % 1, wet = LOOK[n][1]; m.material.color.set(LOOK[n][0]); m.position.set(-.15 + (wet ? Math.sin(i) * .04 : Math.sin(i * 9) * .5 * o), 1.95 - o * 1.2, .6 + (wet ? 0 : Math.cos(i * 7) * .5 * o)); m.scale.set(1, wet ? 2.2 : .8, 1) });
  const v = step < list.length ? level : stir; fill.scale.y = Math.max(.001, v * LONG); fill.position.y = -LONG / 2 + v * LONG / 2; tick.position.y = -LONG / 2 + v * LONG; zone.scale.y = (band[1] - band[0]) * LONG; zone.position.y = -LONG / 2 + (band[0] + band[1]) / 2 * LONG;
  spin = Math.max(0, spin - dt * 5); meat.rotation.y += spin * dt * 1.5; meat.children.forEach(m => m.position.y = m.userData.y + Math.max(0, Math.sin(t * 9 + m.userData.r)) * .05 * spin); skin.color.set('#fff').lerp(taste, soak * .35 + stir * .65);
  if (step >= list.length) { const p = last || { x: Math.cos(t * 2) * .8, z: Math.sin(t * 2) * .8 }; stick.position.x += (Math.max(-1.3, Math.min(1.3, p.x)) - stick.position.x) * k * 1.5; stick.position.z += (Math.max(-1.3, Math.min(1.3, p.z)) - stick.position.z) * k * 1.5; stick.position.y = .3; stick.rotation.set(.35, 0, -.35) }
});
export const mixAt = () => ({ step, n: list.length, level, band, busy });
