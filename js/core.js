// Sân khấu chung: máy quay, ánh sáng, chuyển động, âm thanh và trạng thái game.
import * as T from 'three';
import { RoomEnvironment } from '../lib/RoomEnvironment.js';
import { mesh, matte, box } from './models.js';
export const $ = s => document.querySelector(s), k = n => Math.round(n).toLocaleString('vi-VN') + 'k', rnd = (a, b) => a + Math.random() * (b - a);
export const game = { S: null, scene: 0, busy: 0 }; // S: trạng thái được lưu
export const say = t => { $('#say').textContent = t || '' };

/* ---------- chuyển động ---------- */
export const calm = matchMedia('(prefers-reduced-motion:reduce)').matches; const run = new Set();
export const io = t => t * t * (3 - 2 * t), back = t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;
export const tw = (d, f, e = io) => new Promise(ok => run.add({ t: 0, d, f, e, ok })), wait = d => tw(d, () => { });
export const pop = t => { const p = $('#pop'); p.textContent = t; p.className = ''; void p.offsetWidth; p.className = 'a' };

/* ---------- âm thanh ---------- */
export const snd = {
  c: null, t: 0, i: 0, init() { if (!this.c) try { this.c = new (window.AudioContext || window.webkitAudioContext)() } catch { } if (this.c?.state == 'suspended') this.c.resume(); this.music() },
  note(f, d = .15, v = .07, type = 'triangle', at = 0, to = f) { const c = this.c; if (!c) return; const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(c.destination); o.start(t); o.stop(t + d + .05) },
  hiss(d = .5, v = .05, f = 3200) { const c = this.c; if (!c || !game.S?.sfx) return; const n = c.sampleRate * d | 0, b = c.createBuffer(1, n, c.sampleRate), a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n); const s = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; q.type = 'bandpass'; q.frequency.value = f; g.gain.value = v; s.connect(q).connect(g).connect(c.destination); s.start() },
  play(n, x = 0) { if (!game.S?.sfx) return; const p = (...a) => this.note(...a); ({ tap: () => p(520, .08, .05), buy: () => p(620, .13, .07, 'triangle', 0, 930), no: () => p(200, .16, .06, 'triangle', 0, 150), match: () => { p(380 + x * 90, .16, .07, 'triangle', 0, 560 + x * 120); p(760 + x * 90, .1, .03, 'sine', .05) }, sweep: () => p(300, .4, .06, 'sawtooth', 0, 1500), coin: () => { p(988, .1, .06); p(1319, .28, .06, 'triangle', .08) }, bell: () => { p(1175, .5, .04, 'sine'); p(1568, .5, .025, 'sine', .06) }, good: () => { p(660, .14, .06); p(990, .22, .06, 'triangle', .08) }, win: () => [523, 659, 784, 1047].forEach((f, i) => p(f, .3, .06, 'triangle', i * .1)), sad: () => { p(300, .2, .06); p(220, .3, .06, 'triangle', .15) } })[n]?.() },
  music() { clearInterval(this.t); if (!game.S?.music || !this.c) return; const A = [[523, 659, 784, 880, 784, 659, 587, 523], [440, 523, 659, 784, 659, 523, 587, 659], [349, 440, 523, 659, 523, 440, 392, 440], [392, 494, 587, 698, 587, 494, 440, 392]]; this.t = setInterval(() => { if (document.hidden) return; const b = A[(this.i >> 3) % 4], n = this.i % 8; if (n % 4 == 0) this.note(b[0] / 4 * (n ? 1.5 : 1), .9, .035, 'sine'); if (n % 2 == 0 || Math.random() < .4) this.note(b[n], .5, .018); this.i++ }, 300) },
};
addEventListener('pointerdown', () => snd.init(), { passive: true }); addEventListener('keydown', () => snd.init());

/* ---------- cảnh ---------- */
export let R; try { R = new T.WebGLRenderer({ canvas: $('#c'), antialias: true, alpha: true, powerPreference: 'high-performance' }) } catch { $('#load').innerHTML = '<p>Máy này chưa mở được hình 3D. Bạn thử trình duyệt khác nhé.</p>'; throw Error('khong co WebGL') }
let dpr = Math.min(devicePixelRatio, 2); R.setPixelRatio(dpr); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 1.02;
export const X = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .5, 140); X.environment = new T.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture; X.environmentIntensity = .55;
const sky = new T.HemisphereLight('#fff6e0', '#ffb8a0', .9), sun = new T.DirectionalLight('#fff0d0', 2.3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 6; sun.shadow.normalBias = .04; Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 11, bottom: -9, near: 1, far: 50 }); X.add(sky, sun, sun.target);
// 0 sạp rau, 1 sạp thịt cá, 2 bàn sơ chế, 3 bếp, 4 vỉa hè lúc xe phường tới
export const AT = [0, 22, 60, 140, 180], G = AT.map(x => { const g = new T.Group(); g.position.x = x; g.visible = false; X.add(g); return g });
export const island = (g, w, d, top, side) => g.add(mesh([[box(w, 1, d, .5), top, [0, -.5, 0]], [box(w - .3, 1.3, d - .3, .6), side, [0, -1.2, 0]]], matte, false));
const shop = x => ({ x, y: 2.5, z: .8, e: .42, w: 7.9, h: 8.8, c: [120, 214, 226] });
const VIEW = [shop(0), shop(22), { x: 60, y: .15, z: 0, e: -.16, w: 7.1, h: 9.4, c: [92, 195, 184] }, { x: 140, y: 2.7, z: .6, e: .46, w: 7.7, h: 7.4, c: [255, 176, 134] }, { x: 180, y: 1.5, z: .3, e: .62, w: 11.8, h: 9, c: [150, 212, 228] }];
export const setSky = c => VIEW[3].c = c;
let from = 0, W, H, dim = 0; export const eye = { ...VIEW[0], yaw: 0, pitch: 0, moving: 0 };
export function fly(i, quick) { from = game.scene; game.scene = i; eye.yaw = eye.pitch = 0; const a = { ...eye }, b = VIEW[i]; eye.moving = 1; return tw(calm || quick ? .01 : 1, t => { for (const n of ['x', 'y', 'z', 'e', 'w', 'h']) eye[n] = a[n] + (b[n] - a[n]) * t; eye.c = a.c.map((v, j) => v + (b.c[j] - v) * t) }).then(() => { eye.moving = 0 }) }
export const night = v => tw(.8, t => { dim = v ? t : dim * (1 - t) }); // tối trời khi đóng quán
const fit = () => { W = innerWidth; H = innerHeight; R.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix() }; addEventListener('resize', fit); fit();
function look() {
  const ease = (a, b) => Math.abs(b - a) < 1 || calm ? b : a + (b - a) * .15; look.a = ease(look.a ?? 90, $('.top').offsetHeight + 20); look.b = ease(look.b ?? 160, $('.foot').offsetHeight + 24); const top = look.a, bot = look.b, use = Math.max(.4, (H - top - bot) / H), t = Math.tan(15 * Math.PI / 180), d = Math.max(eye.h / 2 / t / use, eye.w / 2 / (t * cam.aspect)), e = Math.max(-.3, Math.min(1.1, eye.e + eye.pitch));
  cam.position.set(eye.x + Math.sin(eye.yaw) * Math.cos(e) * d, eye.y + Math.sin(e) * d, eye.z + Math.cos(eye.yaw) * Math.cos(e) * d); cam.lookAt(eye.x, eye.y, eye.z); cam.setViewOffset(W, H, 0, (bot - top) / 2, W, H);
  sun.target.position.set(eye.x, 0, game.scene == 2 ? 0 : eye.z); sun.position.copy(sun.target.position).add(game.scene == 2 ? V.set(-4, 7, 14) : V.set(-7, 14, 9)); sun.intensity = 2.3 - dim * 1.6; sky.intensity = .9 - dim * .45; X.environmentIntensity = .55 - dim * .25;
  const c = `rgb(${eye.c.map((v, i) => Math.round(v + ([52, 48, 92][i] - v) * dim))})`; if (c != look.c) document.body.style.background = document.documentElement.style.background = look.c = c;
}
const V = new T.Vector3();

/* ---------- nhãn bám theo đồ vật, chạm và xoay ---------- */
let marks = []; // {o: vật, p: điểm trên vật, html, cls, f: bấm}
export function tags(list = []) { const box = $('#tags'); box.innerHTML = ''; marks = list.map(m => { const b = document.createElement('button'); b.innerHTML = m.html; b.className = m.cls || ''; b.onclick = m.f; if (m.label) b.setAttribute('aria-label', m.label); box.append(b); return { ...m, b, p: new T.Vector3(...m.p) } }) }
const ray = new T.Raycaster(), P2 = new T.Vector2(); export const aim = e => { P2.set(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2); ray.setFromCamera(P2, cam); return ray };
export const touch = { down: null, move: null, up: null }; let dn = null; const cv = $('#c');
cv.onpointerdown = e => { if (!e.isPrimary) return; try { cv.setPointerCapture(e.pointerId) } catch { } dn = { x: e.clientX, y: e.clientY, yaw: eye.yaw, pitch: eye.pitch }; if (game.scene == 2) touch.down?.(e) };
cv.onpointermove = e => { if (!dn || !e.isPrimary) return; const x = e.clientX - dn.x, y = e.clientY - dn.y; if (game.scene == 2) touch.move?.(x, y); else { eye.yaw = Math.max(-.7, Math.min(.7, dn.yaw - x * .006)); eye.pitch = Math.max(-.3, Math.min(.45, dn.pitch + y * .004)) } };
cv.onpointerup = e => { if (dn && game.scene != 2 && Math.hypot(e.clientX - dn.x, e.clientY - dn.y) < 8) { aim(e); for (const m of marks) if (ray.intersectObject(m.o, true).length) { m.f(); break } } dn = null; touch.up?.() }; cv.onpointercancel = () => { dn = null; touch.up?.() };

/* ---------- vòng lặp ---------- */
export const ticks = []; export const clock = { t: 0, k: 1 }; let last = 0, slow = 0, seen = 0;
function frame(now) {
  requestAnimationFrame(frame); const raw = (now - last) / 1000, dt = Math.min(.05, raw) * clock.k; last = now; clock.t += dt;
  for (const a of [...run]) { a.t = Math.min(1, a.t + dt / a.d); a.f(a.e(a.t)); if (a.t >= 1) { run.delete(a); a.ok() } }
  for (const f of ticks) f(dt, clock.t); G.forEach((g, i) => g.visible = i == game.scene || !!eye.moving && i == from); look(); X.updateMatrixWorld(); cam.updateMatrixWorld();
  for (const m of marks) { V.copy(m.p); m.o.localToWorld(V).project(cam); m.b.style.transform = `translate(${((V.x + 1) / 2 * W).toFixed(1)}px,${((1 - V.y) / 2 * H).toFixed(1)}px) translate(-50%,-50%)` }
  if (!document.hidden && raw < .5 && !eye.moving) { slow += raw; if (++seen == 60) { if (slow > 60 * .034) { if (dpr > 1.05) { dpr = Math.max(1, dpr - .5); R.setPixelRatio(dpr); fit() } else if (sun.shadow.mapSize.x > 1024) { sun.shadow.mapSize.set(1024, 1024); sun.shadow.map?.dispose(); sun.shadow.map = null } } slow = seen = 0 } } // máy yếu thì giảm nét
  R.render(X, cam);
}
export const play = () => requestAnimationFrame(frame);
export const screenOf = v => { V.copy(v).project(cam); return [(V.x + 1) / 2 * W, (1 - V.y) / 2 * H] };
