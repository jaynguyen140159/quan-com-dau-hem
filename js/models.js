// Mô hình 3D: đồ ăn dựng bằng khối tròn (màu nằm trong đỉnh), nhân vật VRoid và đồ bếp KayKit.
import * as T from 'three';
import { mergeGeometries } from '../lib/BufferGeometryUtils.js';
import { GLTFLoader } from '../lib/GLTFLoader.js';
import { RoundedBoxGeometry } from '../lib/RoundedBoxGeometry.js';
export const ball = (r = .5, n = 24) => new T.SphereGeometry(r, n, n * .7 | 0), box = (x, y, z, r = .1) => new RoundedBoxGeometry(x, y, z, 4, Math.min(r, x / 2.01, y / 2.01, z / 2.01));
export const cyl = (a, b, h, n = 28) => new T.CylinderGeometry(a, b, h, n), cap = (r, l) => new T.CapsuleGeometry(r, l, 6, 14), ring = (r, t, arc = 7, n = 28) => new T.TorusGeometry(r, t, 10, n, Math.min(arc, Math.PI * 2)), lathe = p => new T.LatheGeometry(p.map(a => new T.Vector2(...a)), 28);
const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), V = new T.Vector3(), W = new T.Vector3();
// bake([[hình, màu, vị trí, xoay, tỉ lệ], ...])
export function bake(parts) {
  return mergeGeometries(parts.map(([g, c, p = [0, 0, 0], r = [0, 0, 0], s = 1]) => {
    g = g.index ? g.toNonIndexed() : g.clone(); for (const k in g.attributes) if (k != 'position' && k != 'normal') g.deleteAttribute(k); g.clearGroups();
    g.applyMatrix4(M.compose(V.set(...p), Q.setFromEuler(E.set(...r)), Array.isArray(s) ? W.set(...s) : W.set(s, s, s)));
    const n = g.attributes.position.count, k = new T.Color(c), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); return g;
  }));
}
export const matte = new T.MeshStandardMaterial({ vertexColors: true, roughness: .62 }), gloss = new T.MeshPhysicalMaterial({ vertexColors: true, roughness: .34, clearcoat: .5, clearcoatRoughness: .25 }), metal = new T.MeshStandardMaterial({ vertexColors: true, roughness: .3, metalness: .75 });
export function mesh(parts, mat = matte, cast = true) { const m = new T.Mesh(Array.isArray(parts) ? bake(parts) : parts, mat); m.castShadow = cast; m.receiveShadow = true; return m }

const G1 = '#58b947', G2 = '#2f8f3e', TAU = Math.PI * 2, many = (n, f) => Array.from({ length: n }, (_, i) => f(i));
/* ---------- nguyên liệu tươi (quay mặt về phía trước) ---------- */
export const RAW = {
  trung: () => bake([[lathe([[0, -.5], [.2, -.47], [.36, -.33], [.42, -.12], [.38, .12], [.27, .34], [.13, .47], [0, .5]]), '#ffe3bd', [0, 0, 0], [0, 0, .25]]]),
  tom: () => { const p = []; for (let i = 0; i < 7; i++) { const a = 2.5 - i * .5, r = .27 - i * .022; p.push([ball(r, 18), i % 2 ? '#ff7a3d' : '#ff9a5e', [Math.cos(a) * .32, Math.sin(a) * .32 - .02, 0], [0, 0, a], [1, .8, .9]]) } const h = [Math.cos(2.5) * .32, Math.sin(2.5) * .32]; p.push([ball(.05, 10), '#2b1520', [h[0] - .1, h[1] + .1, .19]], [ball(.05, 10), '#2b1520', [h[0] - .1, h[1] + .1, -.19]], [ball(.15, 12), '#f0452f', [.2, -.36, .07], [0, .5, .9], [1, .5, .7]], [ball(.15, 12), '#f0452f', [.13, -.41, -.06], [0, -.5, .5], [1, .5, .7]], [ring(.3, .018, 1.5), '#f0452f', [-.42, .2, .08], [0, .3, .4]], [ring(.3, .018, 1.3), '#f0452f', [-.42, .2, -.08], [0, -.3, .6]]); for (let i = 0; i < 4; i++) p.push([cap(.03, .1), '#ffb184', [-.06 + i * .07, .04 - i * .05, .06], [0, 0, .5 - i * .3]]); return bake(p) },
  hanh: () => bake([...[-.2, 0, .2].flatMap((x, i) => [[ball(.13, 14), '#fff7ea', [x * .8, -.42, i % 2 * .08]], [cap(.085, .24), '#f4f8d8', [x * .75, -.25, i % 2 * .08]], [cap(.085, .42), G1, [x * 1.15, .1, i % 2 * .08], [0, 0, -x * .9]], [cap(.06, .3), G2, [x * 1.9 + .05, .36, 0], [0, 0, -x * 2 - .15]], [cap(.055, .26), G1, [x * 1.4 - .07, .38, .06], [0, 0, -x + .3]]]), [ring(.2, .045), '#f0452f', [0, -.1, .03], [1.57, 0, 0], [1.1, .8, 1]]]),
  cachua: () => bake([[ball(.5, 28), '#ef3b2d', [0, -.04, 0], [0, 0, 0], [1, .84, 1]], ...[0, 1, 2, 3, 4].map(i => { const a = i * 1.257; return [ball(.16, 12), G2, [Math.cos(a) * .17, .37, Math.sin(a) * .17], [0, -a, -.35], [1.2, .28, .55]] }), [cap(.04, .12), G1, [0, .46, 0], [0, 0, .25]]]),
  thit: () => bake([['#c98a5c', .1, .36], ['#fff1ea', .13, .25], ['#f2737d', .17, .1], ['#fff1ea', .11, -.04], ['#f2737d', .2, -.19], ['#ffd9d6', .1, -.33]].map(([c, h, y]) => [box(.82, h + .04, .5, .06), c, [0, y, 0], [0, 0, 0]])).rotateZ(.12),
  gao: () => bake([[lathe([[0, -.5], [.34, -.49], [.45, -.32], [.43, .05], [.27, .24], [.34, .4], [.3, .43], [0, .36]]), '#f4e3c2'], [ring(.28, .05), '#3f8fd0', [0, .24, 0], [1.57, 0, 0]], [ball(.27, 20), '#3f8fd0', [0, -.13, .27], [0, 0, 0], [1, 1, .72]], [ball(.19, 18), '#fff', [0, -.13, .39], [0, 0, 0], [1, 1, .5]], ...many(9, i => [cap(.035, .05), '#fffdf4', [Math.cos(i * 2.4) * .16, .4, Math.sin(i * 2.4) * .16], [i, 0, i * 2]])]),
  bun: () => bake([[cyl(.44, .32, .26, 24), '#c98a4b', [0, -.33, 0]], [ring(.43, .045), '#a86a34', [0, -.21, 0], [1.57, 0, 0]], ...many(13, i => [ring(.17 + (i % 4) * .055, .042, 7, 18), i % 3 ? '#fffaf0' : '#f3e6cf', [Math.cos(i * 2.4) * .1, -.12 + i * .028, Math.sin(i * 2.4) * .1], [1.57 + Math.sin(i) * .3, Math.cos(i) * .3, 0]]), [ball(.1, 12), G1, [.12, .32, .12], [0, 0, .4], [1.5, .35, .8]]]),
  bo: () => bake([[ball(.48, 26), '#ffe9e2', [0, 0, 0], [0, 0, .3], [1, .82, .36]], [ball(.42, 26), '#c62a3d', [.02, 0, .06], [0, 0, .3], [1, .8, .36]], [ball(.09, 14), '#fff6ee', [-.16, .07, .19], [0, 0, 0], [1, 1, .4]], ...[[.1, .1, .5], [.18, -.08, -.4], [-.05, -.18, .2], [.02, .2, -.2]].map(([x, y, r]) => [cap(.018, .16), '#ff9da0', [x, y, .2], [0, 0, r + 1.2]])]),
  rau: () => bake([[ball(.24, 18), '#dff2a0', [0, -.06, .1]], ...many(7, i => { const t = i / 7 * TAU; return [ball(.27, 16), i % 2 ? '#8fd552' : '#74c247', [Math.cos(t) * .24, Math.sin(t) * .22, -.02], [0, 0, t], [1, .82, .5]] }), ...many(5, i => { const t = i / 5 * TAU + .3; return [ball(.19, 14), '#b9e66c', [Math.cos(t) * .15, Math.sin(t) * .14, .16], [0, 0, t], [1, .8, .5]] })]),
  gia: () => bake([...many(11, i => { const x = (i - 5) * .062; return [cap(.036, .56), i % 2 ? '#fffdf2' : '#f1ecd2', [x, -.04, (i % 3) * .07 - .05], [0, 0, -x * .9]] }), ...many(11, i => { const x = (i - 5) * .062; return [ball(.075, 10), '#ffcf33', [x * 1.55, .32 + (i % 2) * .06, (i % 3) * .07 - .05], [0, 0, 0], [1.1, .8, .9]] }), [ring(.3, .05), '#3f8fd0', [0, -.12, .02], [1.57, 0, 0], [1.05, .62, 1]]]),
  ca: () => bake([[ball(.42, 26), '#4b93cf', [.06, 0, 0], [0, 0, 0], [1.12, .68, .46]], [ball(.38, 24), '#e9f5fb', [.08, -.08, .03], [0, 0, 0], [1.05, .55, .46]], [ball(.2, 16), '#2f6fa8', [-.46, .13, 0], [0, 0, -.7], [1, .5, .3]], [ball(.2, 16), '#2f6fa8', [-.46, -.13, 0], [0, 0, .7], [1, .5, .3]], [ball(.17, 14), '#2f6fa8', [.02, .27, 0], [0, 0, -.3], [1.2, .5, .3]], [ball(.1, 12), '#7fc0ea', [.04, -.04, .19], [0, 0, -.5], [1.2, .6, .3]], [ball(.085, 14), '#fff', [.33, .05, .15]], [ball(.05, 12), '#2b1520', [.35, .055, .21]]]),
  thom: () => { const p = [[ball(.38, 24), '#ffb21c', [0, -.13, 0], [0, 0, 0], [.92, 1.03, .92]]]; for (let r = 0; r < 5; r++) for (let i = 0; i < 10; i++) { const y = -.38 + r * .13, q = Math.sqrt(Math.max(0, 1 - ((y + .13) / .39) ** 2)) * .355, t = (i + r % 2 / 2) / 10 * TAU; p.push([ball(.052, 8), '#e28a10', [Math.cos(t) * q, y, Math.sin(t) * q]]) } for (let i = 0; i < 9; i++) { const t = i * 2.4, l = i < 5 ? .45 : .2; p.push([new T.ConeGeometry(.075, .36, 8), i % 2 ? G1 : G2, [Math.cos(t) * l * .3, .37 + (.45 - l) * .25, Math.sin(t) * l * .3], [Math.sin(t) * l, 0, -Math.cos(t) * l], [1, 1, .6]]) } return bake(p) },
};
const memo = {}; export const raw = k => memo[k] ||= RAW[k]();
/* ---------- miếng đồ ăn khi nấu ---------- */
const PIECE = {
  thitsong: () => bake([['#c98a5c', .07, -.27], ['#fff1ea', .1, -.19], ['#f2737d', .16, -.06], ['#fff1ea', .08, .06], ['#f2737d', .18, .19]].map(([c, w, z]) => [box(.5, .1, w + .02, .02), c, [0, 0, z]])), bosong: () => bake([[ball(.3, 18), '#ffe9e2', [0, 0, 0], [0, 0, 0], [1.1, .16, .8]], [ball(.27, 18), '#c62a3d', [0, .012, 0], [0, 0, 0], [1.08, .16, .78]], [cap(.014, .2), '#ff9da0', [.04, .054, .05], [0, .5, 1.57]], [cap(.014, .14), '#ff9da0', [-.1, .054, -.05], [0, -.6, 1.57]]]),
  com: () => bake([[new T.CapsuleGeometry(.055, .11, 2, 6), '#fff8e6']]), trung: () => bake([[ball(.16, 12), '#ffcf33', [0, 0, 0], [0, 0, 0], [1.2, .5, 1]], [ball(.1, 10), '#fff6dc', [.12, .02, .06], [0, 0, 0], [1, .5, 1]]]), hanh: () => bake([[ring(.075, .035, 7, 14), G1]]), tom: () => raw('tom'),
  opla: () => bake([[ball(.42, 22), '#fffaf0', [0, 0, 0], [0, 0, 0], [1, .16, .9]], [ball(.25, 16), '#fffaf0', [.26, 0, .16], [0, 0, 0], [1, .22, 1]], [ball(.18, 18), '#ffb31f', [0, .07, 0], [0, 0, 0], [1, .6, 1]]]),
  suon: () => bake([[ball(.44, 22), '#f08a78', [0, 0, 0], [0, 0, 0], [1.05, .24, .74]], [cap(.075, .42), '#fff2df', [.5, .02, .1], [0, .25, 1.57]], ...many(4, i => [box(.05, .03, .62 - Math.abs(i - 1.5) * .12, .012), '#8a3f2c', [-.27 + i * .17, .1, 0], [0, .5, 0]])]),
  cha: () => bake([[ball(.24, 18), '#ef8d76', [0, 0, 0], [0, 0, 0], [1, .42, 1]], ...many(3, i => [box(.035, .025, .34, .01), '#8a3f2c', [-.1 + i * .1, .098, 0], [0, .4, 0]])]),
  lat: () => bake([[cyl(.24, .24, .07, 24), '#e8392b'], [cyl(.2, .2, .076, 22), '#ff7a62'], ...many(5, i => [ball(.035, 8), '#ffe08a', [Math.cos(i * 1.257) * .12, .036, Math.sin(i * 1.257) * .12], [0, 0, 0], [1, .5, 1]])]),
  mui: () => bake([[ball(.24, 18), '#ef4030', [0, 0, 0], [0, 0, 0], [1, .55, .5]], [ball(.17, 14), '#ff8a70', [0, .06, .04], [0, 0, 0], [1, .5, .5]]]),
  soi: () => bake(many(5, i => [new T.TorusGeometry(.2 + (i % 3) * .07, .028, 6, 20, 4.6), i % 2 ? '#fffaf0' : '#f6ecd8', [(i - 2) * .05, i * .03, (i % 2) * .08], [1.57 + (i - 2) * .12, 0, i * 1.3]])),
  la: () => bake([[ball(.27, 16), '#7ccc48', [0, 0, 0], [0, 0, 0], [1, .16, .72]], [ball(.17, 14), '#b5e66a', [.06, .035, 0], [0, 0, 0], [1.1, .16, .5]], [cap(.02, .32), '#e6f5b8', [0, .05, 0], [0, 0, 1.57]]]),
  bo: () => bake([[ball(.29, 18), '#d9776c', [0, 0, 0], [0, 0, 0], [1.1, .13, .74]], [ball(.25, 16), '#c65f57', [0, .015, 0], [0, 0, 0], [1, .13, .66]], [cap(.014, .2), '#f7cdbf', [.04, .045, .04], [0, .5, 1.57]]]),
  gia: () => bake([[new T.TorusGeometry(.2, .026, 6, 12, 1.9), '#fffdf2', [0, 0, 0], [1.57, 0, 0]], [ball(.05, 8), '#ffd43b', [.2, 0, 0], [0, 0, 0], [1.2, .8, .9]]]),
  ca: () => bake([[cyl(.3, .3, .2, 24), '#fff3e4', [0, 0, 0], [0, 0, 0], [1.15, 1, .8]], [ring(.3, .035, 7, 26), '#5b8fb0', [0, 0, 0], [1.57, 0, 0], [1.15, .8, 2.6]], [cyl(.05, .05, .215, 12), '#ffd9b8']]),
  thom: () => bake([[new T.CylinderGeometry(.3, .3, .11, 16, 1, false, 0, 1.25), '#ffc42e', [0, 0, -.14]], [new T.CylinderGeometry(.31, .31, .06, 16, 1, false, .1, 1.05), '#ffe27a', [0, .03, -.14]]]),
  rot: () => bake([[box(.13, .13, .13, .03), '#ff8a1f']]),
};
const pm = {}; export const piece = k => pm[k] ||= PIECE[k]();
// Gộp nhiều bản của một hình thành một mesh: list = [[vị trí, xoay, tỉ lệ], ...]
export function pile(geo, list) { return mergeGeometries(list.map(([p, r = [0, 0, 0], s = 1]) => { const g = geo.index ? geo.toNonIndexed() : geo.clone(); g.applyMatrix4(M.compose(V.set(...p), Q.setFromEuler(E.set(...r)), W.set(s, s, s))); return g })) }

/* ---------- kiểu anime 3D: nhân vật mẫu VRoid (CC0), thu thành dáng chibi ---------- */
const glb = new GLTFLoader(), cache = {}, get = u => cache[u] ||= glb.loadAsync(u);
const junk = o => o.traverse(q => { if (q.isMesh) { q.geometry.dispose(); for (const m of [].concat(q.material)) { m.map?.dispose(); m.dispose() } q.skeleton?.dispose() } });
export function person(o) {
  const g = new T.Group(), h = new T.Group(); g.add(h); let head, spine, arms, morph = [], want = 0, joy = 0, mad = 0, dead = 0; const off = Math.random() * 4;
  glb.loadAsync(`nguoi/${o.vrm}.glb`).then(f => {
    const m = f.scene, B = {}; if (dead) return junk(m); m.traverse(q => { if (q.name.startsWith('B_')) B[q.name.slice(2)] = q; if (q.isMesh) { q.frustumCulled = false; q.castShadow = true; q.material.toneMapped = false; if (q.material.name.includes('Tops') && o.dye) q.material.color.set(o.dye); if (q.morphTargetInfluences) morph.push(q.morphTargetInfluences) } });
    m.rotation.y = Math.PI; head = B.head; spine = B.spine; arms = [B.leftUpperArm, B.rightUpperArm]; m.updateMatrixWorld(true); const y = head.getWorldPosition(new T.Vector3()).y, k = 4.7 * (1.32 / Math.max(1.2, y)) ** .5; head.scale.setScalar(1.75); B.neck.scale.y = .8;
    m.scale.setScalar(k); m.position.y = 1.32 - y * k; arms.forEach((a, i) => a.rotation.z = (i ? -1 : 1) * 1.22); [B.leftLowerArm, B.rightLowerArm].forEach((a, i) => { a.rotation.y = (i ? 1 : -1) * -1.0 });
    if (o.non) { const c = [[lathe([[0, .86], [.08, .82], [1.5, 0], [1.53, -.02], [1.46, -.02], [0, .72]]), '#f8e2ad']]; for (let i = 0; i < 9; i++) { const t = (i + 1) / 9.6; c.push([ring(1.47 * t, .013, 7, 44), '#dcb96f', [0, .005 + .836 * (1 - t), 0], [Math.PI / 2, 0, 0]]) } const n = mesh(c); n.scale.set(.125, .135, .125); n.position.set(0, .155, .01); n.rotation.x = .1; head.add(n) }
    h.add(m); g.userData.mood(want);
  }).catch(() => { const d = drawnOne(o); h.add(d); g.userData.alt = d; d.userData.mood(want) });
  g.userData = { h, mood: v => { want = v; g.userData.alt?.userData.mood(v) }, tick(t, a, yaw) { if (g.userData.alt) { g.rotation.y = yaw; h.rotation.z = a } if (!head) return; joy += ((want == 1) - joy) * .14; mad += ((want == 2) - mad) * .14; const b = (t + off) % 3.6 < .13 && !want ? 1 : 0; morph.forEach(m => { m[0] = joy; m[1] = mad; m[2] = b }); head.rotation.set(want == 1 ? .06 * Math.sin(t * 6) : want ? .12 : .03, Math.sin(t * .7 + off) * .1, a * 1.6); spine.rotation.z = a * .5 }, free() { dead = 1; junk(g) } }; return g;
}
let kitP; const kitM = new T.MeshStandardMaterial({ roughness: .6 });
// Bộ bếp KayKit (CC0): trả về hàm đặt đồ vào cảnh
export const kit = () => kitP ||= Promise.all([get('kit/kit.glb'), new T.TextureLoader().loadAsync('kit/kit.webp')]).then(([f, t]) => { t.flipY = false; t.colorSpace = T.SRGBColorSpace; kitM.map = t; return (n, p, s = 1, r = 0) => { const o = f.scene.getObjectByName('K_' + n).clone(); o.traverse(q => { if (q.isMesh) { q.material = kitM; q.castShadow = q.receiveShadow = true } }); o.position.set(...p); o.scale.setScalar(s); o.rotation.y = r; return o } });
/* ---------- dự phòng: nếu không tải được file 3D thì dựng tranh vẽ ---------- */
const loader = new T.TextureLoader(), tex = u => { const t = loader.load(u); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t };
function drawnOne({ pic }) {
  const g = new T.Group(), h = new T.Group(); g.add(h); const geo = new T.PlaneGeometry(3.3, 3.4).translate(0, 1.62, 0), F = ['n', 'h'].map(m => { const q = new T.Mesh(geo, new T.MeshBasicMaterial({ map: tex(`img/${pic}${m}.webp`), alphaTest: .45, toneMapped: false, side: T.DoubleSide })); q.castShadow = true; q.visible = m == 'n'; h.add(q); return q });
  g.userData = { h, face: 1, mood: v => { F[0].visible = v != 1; F[1].visible = v == 1 } }; return g;
}
export function cat() {
  const o = '#ffab52', w = '#fff6e8', d = '#e07f2c', g = new T.Group();
  g.add(mesh([[lathe([[0, 0], [.5, .02], [.56, .2], [.5, .5], [.36, .8], [.2, .95], [0, 1]]), o, [0, 0, -.05]], [ball(.33, 20), w, [0, .42, .27], [0, 0, 0], [.9, 1.1, .6]], [ball(.6, 36), o, [0, 1.18, .12], [0, 0, 0], [1.12, .88, .92]], [ball(.27, 22), w, [0, 1.0, .5], [0, 0, 0], [1.3, .72, .62]], ...[-1, 1].flatMap(s => [[new T.ConeGeometry(.21, .36, 22), o, [s * .4, 1.68, .08], [0, 0, -s * .38]], [new T.ConeGeometry(.12, .22, 18), '#ff9aa2', [s * .39, 1.65, .17], [.12, 0, -s * .38]], [ball(.15, 16), w, [s * .2, .1, .46], [0, 0, 0], [1, .8, 1.15]], [cap(.022, .2), d, [s * .13, 1.67, .28], [1.0, 0, s * -.1]], [ball(.08, 12), '#ff9d8c', [s * .44, 1.05, .52], [0, s * .6, 0], [1, .7, .3]]]), [cap(.025, .24), d, [0, 1.68, .28], [1.0, 0, 0]], [ball(.04, 12), '#f2647a', [0, 1.1, .69], [0, 0, 0], [1.3, .8, .7]], [ring(.38, .055, 7, 30), '#f0452f', [0, .82, .06], [1.45, 0, 0]], [ball(.085, 14), '#ffc93c', [0, .72, .43]], [ring(.4, .1, 3.6), o, [.42, .34, -.38], [0, .5, .1]], [ball(.1, 14), w, [.1, .55, -.52]]], matte));
  const I = '#3b1f24'; g.add(mesh([-1, 1].flatMap(s => [[ball(.1, 18), I, [s * .27, 1.2, .62], [0, s * .4, 0], [.85, 1.1, .4]], [ball(.036, 10), '#fff', [s * .27 + .03, 1.245, .665]], [ring(.055, .014, Math.PI), I, [s * .052, 1.04, .675], [0, 0, Math.PI]]]), gloss, false)); return g;
}
export const tree = (x, z, s = 1, c = '#5cc06a') => [[cyl(.16 * s, .22 * s, 1.4 * s, 14), '#b0744a', [x, .7 * s, z]], [ball(.85 * s, 20), c, [x, 1.9 * s, z]], [ball(.6 * s, 18), '#74d17c', [x + .5 * s, 1.6 * s, z + .3 * s]], [ball(.55 * s, 18), c, [x - .55 * s, 1.55 * s, z + .15 * s]]];
export function house(x, z, w, h, c, roof) {
  const p = [[box(w, h, 1.6, .18), c, [x, h / 2, z]], [box(w + .35, .32, 2, .15), roof, [x, h + .1, z]], [box(.62, 1.15, .12, .1), '#8a4f3a', [x - w * .22, .58, z + .8]], [ball(.05, 8), '#ffd84d', [x - w * .22 + .2, .55, z + .88]]];
  for (let y = 1.9; y < h - .4; y += 1.25) for (const k of [-.24, .24]) p.push([box(.62, .72, .1, .08), '#fff', [x + w * k, y, z + .8]], [box(.48, .58, .1, .06), '#7cc9ea', [x + w * k, y, z + .84]], [box(.74, .16, .3, .06), '#fff', [x + w * k, y - .44, z + .9]], [ball(.12, 10), '#ff5d8f', [x + w * k - .16, y - .3, z + .98]], [ball(.12, 10), '#ffc93c', [x + w * k + .12, y - .3, z + .98]]);
  return p;
}
