// Luật ghép 3, không dính tới hình ảnh. swap() trả về danh sách bước để phần 3D diễn lại.
export const NX = 6, NY = 7;
const near = [[1, 0], [-1, 0], [0, 1], [0, -1]], id0 = (x, y) => x + ',' + y;
export const free = c => !!c && !c.wood && !c.ice; // viên có thể cầm đổi chỗ
const kindAt = (b, x, y) => { const c = b.c[x]?.[y]; return c && !c.wood && c.s != 'rain' ? c.k : null };
const piece = (b, k) => ({ id: ++b.n, k }), any = (b, a) => a[Math.floor(b.rnd() * a.length)];

export function newBoard({ kinds, dirt = 0, wood = 0, ice = 0 }, rnd = Math.random) {
  const b = { kinds, rnd, n: 0, c: [], dirt: {}, got: {} };
  const spots = Array.from({ length: NX * NY }, (_, i) => [i % NX, i / NX | 0]).map(p => [rnd(), p]).sort((a, c) => a[0] - c[0]).map(a => a[1]);
  do {
    b.c = Array.from({ length: NX }, () => []);
    for (let x = 0; x < NX; x++) for (let y = 0; y < NY; y++) { let k; do k = any(b, kinds); while (kindAt(b, x - 1, y) == k && kindAt(b, x - 2, y) == k || kindAt(b, x, y - 1) == k && kindAt(b, x, y - 2) == k); b.c[x][y] = piece(b, k) }
    spots.filter(p => p[1] < 5).slice(0, wood).forEach(([x, y]) => b.c[x][y] = { id: ++b.n, wood: 1 }); spots.filter(([x, y]) => !b.c[x][y].wood).slice(-ice || NX * NY).forEach(([x, y]) => b.c[x][y].ice = 1);
  } while (!findMoves(b).length);
  spots.slice(5, 5 + dirt).forEach(([x, y]) => b.dirt[id0(x, y)] = 1); return b;
}
export function runs(b) {
  const out = []; for (const [dx, dy] of [[1, 0], [0, 1]]) for (let x = 0; x < NX; x++) for (let y = 0; y < NY; y++) { const k = kindAt(b, x, y); if (!k || kindAt(b, x - dx, y - dy) == k) continue; const r = [[x, y]]; while (kindAt(b, x + dx * r.length, y + dy * r.length) == k) r.push([x + dx * r.length, y + dy * r.length]); if (r.length > 2) out.push(r) } return out;
}
const flip = (b, p, q) => { const t = b.c[p[0]][p[1]]; b.c[p[0]][p[1]] = b.c[q[0]][q[1]]; b.c[q[0]][q[1]] = t };
export function findMoves(b) {
  const out = []; for (let x = 0; x < NX; x++) for (let y = 0; y < NY; y++) for (const [dx, dy] of [[1, 0], [0, 1]]) {
    const p = [x, y], q = [x + dx, y + dy], A = b.c[x][y], C = b.c[q[0]]?.[q[1]]; if (!free(A) || !free(C)) continue;
    if (A.s == 'rain' || C.s == 'rain') { out.push({ p, q, r: null }); continue } flip(b, p, q); const r = runs(b); flip(b, p, q); if (r.length) out.push({ p, q, r });
  } return out;
}
const add = (b, k) => { if (k) b.got[k] = (b.got[k] || 0) + 1 };
// Xóa một nhóm ô, tính lan (viên vàng quét hàng và cột, thùng gỗ vỡ khi ghép sát bên)
function clear(b, start, make, touch) {
  const kill = new Map(), queue = [...start], step = { gone: [], made: [], thaw: [], dirt: [], sweep: [], falls: [], fresh: [] };
  for (const [x, y] of touch) for (const [dx, dy] of near) if (b.c[x + dx]?.[y + dy]?.wood) queue.push([x + dx, y + dy]);
  while (queue.length) { const [x, y] = queue.pop(), c = b.c[x]?.[y], s = id0(x, y); if (!c || kill.has(s)) continue; kill.set(s, [x, y]); if (c.s == 'gold' && !c.ice) { step.sweep.push([x, y]); for (let i = 0; i < NX; i++) queue.push([i, y]); for (let i = 0; i < NY; i++) queue.push([x, i]) } }
  for (const [s, [x, y]] of kill) {
    const c = b.c[x][y]; if (b.dirt[s]) { delete b.dirt[s]; add(b, 'dirt'); step.dirt.push(s) }
    if (c.ice) { c.ice = 0; step.thaw.push(c.id); continue } add(b, c.wood ? 'wood' : c.k); const m = make.get(s);
    if (m && !c.s && !c.wood) { c.s = m; if (m == 'rain') c.k = null; step.made.push({ id: c.id, s: m }); continue } step.gone.push({ id: c.id, k: c.k, x, y, wood: c.wood }); b.c[x][y] = null;
  }
  for (let x = 0; x < NX; x++) { let w = 0; for (let y = 0; y < NY; y++) { const c = b.c[x][y]; if (!c) continue; if (w != y) { b.c[x][w] = c; b.c[x][y] = null; step.falls.push({ id: c.id, x, y: w }) } w++ } for (let n = 0; w < NY; w++, n++) { const c = b.c[x][w] = piece(b, any(b, b.kinds)); step.fresh.push({ ...c, x, y: w, from: NY + n }) } }
  return step;
}
function settle(b, steps, p, q) {
  for (let i = 0; i < 40; i++) { const rs = runs(b); if (!rs.length) break; const make = new Map(), seen = new Set(), all = rs.flat(); for (const r of rs) { const c = r.find(c => p && (c + '' == p + '' || c + '' == q + '')) || r[1]; if (r.length > 4) make.set(id0(...c), 'rain'); else if (r.length == 4 && !make.has(id0(...c))) make.set(id0(...c), 'gold'); for (const e of r) { const s = id0(...e); if (seen.has(s) && !make.has(s)) make.set(s, 'gold'); seen.add(s) } } steps.push(clear(b, all, make, all)); p = q = null }
  if (!findMoves(b).length) { // bí nước đi thì trộn lại tới khi có nước mới mà không có hàng ghép sẵn
    const spot = []; for (let x = 0; x < NX; x++) for (let y = 0; y < NY; y++) if (!b.c[x][y].wood) spot.push([x, y]); const cs = spot.map(([x, y]) => b.c[x][y]);
    for (let t = 0; t < 4000; t++) {
      if (t == 100) cs.forEach(c => c.ice = 0); if (t > 300) cs.forEach(c => { if (c.s != 'rain') c.k = any(b, b.kinds) });
      for (let i = cs.length - 1; i > 0; i--) { const j = Math.floor(b.rnd() * (i + 1));[cs[i], cs[j]] = [cs[j], cs[i]] } spot.forEach(([x, y], i) => b.c[x][y] = cs[i]); if (!runs(b).length && findMoves(b).length) break;
    }
    steps.push({ mix: spot.map(([x, y]) => { const c = b.c[x][y]; return { id: c.id, k: c.k, x, y, ice: c.ice } }) });
  } return steps;
}
export function swap(b, p, q) {
  const A = b.c[p[0]]?.[p[1]], C = b.c[q[0]]?.[q[1]]; if (!free(A) || !free(C) || Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) != 1) return null; flip(b, p, q);
  if (A.s == 'rain' || C.s == 'rain') { const both = A.s == C.s, k = A.s == 'rain' ? C.k : A.k, hit = [p, q]; for (let x = 0; x < NX; x++) for (let y = 0; y < NY; y++) if (both || kindAt(b, x, y) == k) hit.push([x, y]); return settle(b, [clear(b, hit, new Map(), [])]) }
  if (!runs(b).length) { flip(b, p, q); return null } return settle(b, [], p, q);
}
// Dao bén: bổ bỏ một ô bất kỳ
export function chop(b, p) { const c = b.c[p[0]]?.[p[1]]; if (!c) return null; const twice = c.ice; const st = [clear(b, [p], new Map(), [])]; if (twice) st.push(clear(b, [p], new Map(), [])); return settle(b, st) }
export const won = (b, goal) => Object.keys(goal).every(k => (b.got[k] || 0) >= goal[k]);
