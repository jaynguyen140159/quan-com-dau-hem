// node test/can.mjs 90 1-20 : cho máy chơi thử để cân độ khó 20 màn và tiền nong
import * as D from '../js/data.js'; import * as B from '../js/board.js';
const N = +process.argv[2] || 120, bags = [['gao', 'trung', 'tom', 'hanh'], ['bun', 'bo', 'hanh', 'gia'], ['gao', 'tom', 'gia', 'rau']];
function play(level, bag, smart) {
  const s = { level, bag: Object.fromEntries(bag.map(k => [k, 6])) }, p = D.prepPlan(s), b = B.newBoard(p); let m = p.moves, mix = 0;
  while (m > 0 && !B.won(b, p.goal)) { const mv = B.findMoves(b); if (!mv.length) throw Error('ket'); const val = o => { if (!o.r) return 9; let v = Math.random() * smart; for (const r of o.r) { if (r.length > 3) v += 3; for (const [x, y] of r) { const c = b.c[x][y], at = o.p + '' == [x, y] + '' ? b.c[o.q[0]][o.q[1]] : o.q + '' == [x, y] + '' ? b.c[o.p[0]][o.p[1]] : c; if ((b.got[at.k] || 0) < (p.goal[at.k] || 0)) v += 1; if (b.dirt[x + ',' + y]) v += 1; if (at.ice) v += .5; if (p.goal.wood) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (b.c[x + dx]?.[y + dy]?.wood) v += 1 } } return v }; const o = mv.map(o => [val(o), o]).sort((a, c) => c[0] - a[0])[0][1]; const st = B.swap(b, o.p, o.q); if (!st) throw Error('nuoc di hong'); m--;
    if (B.runs(b).length) throw Error('con hang chua xoa'); for (let x = 0; x < B.NX; x++) for (let y = 0; y < B.NY; y++) if (!b.c[x][y]) throw Error('o trong'); mix += st.filter(z => z.mix).length }
  return [B.won(b, p.goal), m / p.moves, mix];
}
const [a, z] = (process.argv[3] || '1-20').split('-').map(Number); const out = []; for (let l = a; l <= z; l++) { const r = smart => { let w = 0, left = 0; for (let i = 0; i < N; i++) { const a = play(l, bags[i % 3], smart); w += a[0]; left += a[1] } return Math.round(w / N * 100) + '%/' + Math.round(left / N * 100) }; out.push(`${l}: kheo ${r(.3)} vung ${r(6)}`) } console.log(out.join('\n'));
// tiền nong: tay nghề q, dọn hàng kịp với xác suất g
for (const [q, g] of a == 1 ? [[.55, .3], [.8, .6], [.97, .9]] : []) for (const lan of [1, 2]) {
  const s = D.newState(), line = [], ids = Object.keys(D.DISH); let lend = 0, raids = 0; D.rollPrices(s);
  for (let d = 1; d <= 110; d++) {
    while (!s.tier && s.sets < 3 && s.money >= D.SET + 90) { s.money -= D.SET; s.sets++ } if (!s.sets) { s.sets = 1; s.money -= D.SET }
    s.menu = s.open.slice(-D.PLACE[s.tier].menu); D.planOrders(s); const need = D.needOf(s); for (const k in need) while ((s.stock[k] || 0) < need[k] && s.money >= s.price[k]) { s.money -= s.price[k]; s.stock[k] = (s.stock[k] || 0) + 3 }
    for (s.at = 0; s.at < s.orders.length; s.at++) { if (s.at == s.raid) { raids++; const ok = Math.random() < g; D.confiscate(s, ok ? 0 : 1 + Math.floor(Math.random() * 2), ok ? [] : ['du']); if (s.at >= s.orders.length) break } const o = s.orders[s.at], x = D.has(s, o) ? o : s.menu.find(m => D.has(s, m)); if (!x) continue; D.DISH[x].need.forEach(k => s.stock[k]--); const r = D.payFor(s, x, Math.min(1, (s.staff.bc ? .95 : q + s.up.chao * .04) + Math.random() * .1 - .05), .6); s.money += r.pay + r.tip; if (r.star > 3) s.happy++; s.rate = s.rate * .88 + r.star * .12 }
    const c = D.closeDay(s); if (c.lend) lend++; const nx = ids.find(i => !s.open.includes(i)), t = s.tier + 1;
    if (s.tier < 3 && D.canMove(s, t) && s.money > D.PLACE[t].cost + 150) { s.money -= D.PLACE[t].cost; s.tier = t; if (t == 3) s.branch = 1; line.push(`[ngay ${d}: ${D.PLACE[t].n}]`); if (t == 1) s.staff = { pv: 1 }; if (t == 2) s.staff = { pv: 1, bep: 1, bc: 1 } }
    else if (s.tier == 3 && D.BRANCH[s.branch] && s.money > D.BRANCH[s.branch][1] + 200 && D.meets(s, D.BRANCH[s.branch][2])) { s.money -= D.BRANCH[s.branch++][1]; line.push(`[ngay ${d}: cn${s.branch}]`) }
    else if (nx && s.money > D.DISH[nx].cost + 130 && (s.tier || s.open.length < 2)) { s.money -= D.DISH[nx].cost; s.open.push(nx) } if (d % 2 == 0) for (const u in D.UP) if (!D.UP[u].street && (D.UP[u].t || 0) <= s.tier && s.up[u] < D.UP[u].c.length && s.money > D.UP[u].c[s.up[u]] + 250) { s.money -= D.UP[u].c[s.up[u]++]; break } if (Math.random() < q) s.level++; D.nextDay(s);
  } console.log('tay nghe', q, 'xe phuong', raids, 'muon no', lend, line.join(' '), Math.round(s.money) + 'k', 'no', s.debt, 'khen', s.happy, 'sao', s.rate.toFixed(1), 'nang cap', Object.values(s.up).join(''));
}
