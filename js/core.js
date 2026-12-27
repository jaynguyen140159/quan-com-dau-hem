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
const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.7, 1318.5], BASS = [130.81, 196, 220, 196, 130.81, 174.61, 196, 130.81];
const TUNE = ['2-343-2-', '1-232---', '0-123-4-', '3-2-1---', '2-345-43', '4-323---', '4-321-2-', '0---0-1-', '5-434-5-', '3-213---', '4-456-5-', '4-3-1-2-', '5-767-5-', '4-534---', '3-421-2-', '0-------'];
export const snd = {
  c: null, t: 0, i: 0, next: 0, sfx: null, bgm: null, noise: null,
  // iPhone chỉ cho mở tiếng khi nhấc ngón tay, nên gọi hàm này ở pointerup/touchend/click
  init() {
    if (!this.c) try {
      const c = this.c = new (window.AudioContext || window.webkitAudioContext)(), out = c.createDynamicsCompressor(), bus = v => { const g = c.createGain(); g.gain.value = v; g.connect(out); return g };
      out.threshold.value = -14; out.ratio.value = 5; out.connect(c.destination); this.sfx = bus(7); this.bgm = bus(1.8);
      const b = this.noise = c.createBuffer(1, c.sampleRate, c.sampleRate), a = b.getChannelData(0); for (let n = 0; n < a.length; n++) a[n] = Math.random() * 2 - 1;
    } catch { return }
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback' } catch { } // vẫn nghe được khi iPhone gạt im lặng
    if (this.c.state != 'running') this.c.resume().catch(() => { }); if (!this.t) this.music();
  },
  note(f, d = .2, v = .05, type = 'triangle', at = 0, to = 0, bus = this.sfx) { const c = this.c; if (!c || c.state != 'running' || bus == this.sfx && !game.S?.sfx) return; const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(bus); o.start(t); o.stop(t + d + .03) },
  hiss(d = .5, v = .05, f = 3200, at = 0, bus = this.sfx) { const c = this.c; if (!c || c.state != 'running' || bus == this.sfx && !game.S?.sfx) return; const t = c.currentTime + at, s = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; s.loop = true; q.type = 'bandpass'; q.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(q).connect(g).connect(bus); s.start(t, Math.random() * .5); s.stop(t + d) },
  play(n, x = 0) { if (!game.S?.sfx) return; const p = (...a) => this.note(...a); ({ tap: () => p(520, .08, .05), buy: () => p(620, .13, .07, 'triangle', 0, 930), no: () => p(200, .16, .06, 'triangle', 0, 150), match: () => { p(380 + x * 90, .16, .07, 'triangle', 0, 560 + x * 120); p(760 + x * 90, .1, .03, 'sine', .05) }, sweep: () => p(300, .4, .06, 'sawtooth', 0, 1500), coin: () => { p(988, .1, .06); p(1319, .28, .06, 'triangle', .08) }, bell: () => { p(1175, .5, .04, 'sine'); p(1568, .5, .025, 'sine', .06) }, good: () => { p(660, .14, .06); p(990, .22, .06, 'triangle', .08) }, win: () => [523, 659, 784, 1047].forEach((f, i) => p(f, .3, .06, 'triangle', i * .1)), sad: () => { p(300, .2, .06); p(220, .3, .06, 'triangle', .15) } })[n]?.() },
  // Nhạc nền ngũ cung: gảy giai điệu, đệm và lắc nhẹ. Ban ngày rộn ràng, tối chậm lại, xe phường tới thì dồn dập
  music() { clearInterval(this.t); this.t = 0; if (!game.S?.music || !this.c) return; this.next = 0; this.t = setInterval(() => this.beat(), 90) },
  beat() {
    const c = this.c; if (document.hidden || c.state != 'running') return; if (this.next < c.currentTime) this.next = c.currentTime + .06;
    while (this.next < c.currentTime + .4) {
      const S = game.S || {}, run = game.scene == 4, eve = S.phase == 'toi', n = this.i % 8, bar = (this.i >> 3) % 16, at = this.next - c.currentTime, up = run ? 1.189 : eve ? .749 : 1, p = (f, d, v, type, w = 0) => this.note(f * up, d, v, type, at + w, 0, this.bgm);
      const m = TUNE[bar][n], root = BASS[bar % 8]; if (m != '-') { const f = SCALE[+m]; p(f, .55, .17); p(f * 2, .22, .05, 'sine') }
      if (n % 4 == 0) { const f = root * (n ? 1.5 : 1); p(f, .5, .15); p(f * 2, .3, .06) } if (n % 4 == 2) { p(root * 4, .22, .045); p(root * 6, .22, .04, 'triangle', .015) }
      if (!eve && (n % 2 || run)) this.hiss(.05, .05, 7000, at, this.bgm); this.i++; this.next += (run ? .15 : eve ? .34 : .25) * (n % 2 ? .92 : 1.08);
    }
  },
};
for (const e of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, () => snd.init(), { passive: true, capture: true });
document.addEventListener('visibilitychange', () => { const c = snd.c; if (c) (document.hidden ? c.suspend() : c.resume()).catch(() => { }) });

/* ---------- cảnh ---------- */
export let R; try { R = new T.WebGLRenderer({ canvas: $('#c'), antialias: true, alpha: true, stencil: true, powerPreference: 'high-performance' }) } catch { $('#load').innerHTML = '<p>Máy này chưa mở được hình 3D. Bạn thử trình duyệt khác nhé.</p>'; throw Error('khong co WebGL') }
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
cv.onpointermove = e => { if (!dn || !e.isPrimary) return; const x = e.clientX - dn.x, y = e.clientY - dn.y; if (game.scene == 2) touch.move?.(x, y, e); else { eye.yaw = Math.max(-.7, Math.min(.7, dn.yaw - x * .006)); eye.pitch = Math.max(-.3, Math.min(.45, dn.pitch + y * .004)) } };
cv.onpointerup = e => { if (dn && game.scene != 2 && Math.hypot(e.clientX - dn.x, e.clientY - dn.y) < 8) { aim(e); for (const m of marks) if (ray.intersectObject(m.o, true).length) { m.f(); break } } dn = null; touch.up?.(e) }; cv.onpointercancel = () => { dn = null; touch.up?.() };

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
