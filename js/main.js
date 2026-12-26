// Điều khiển ván chơi: sáng → chợ → sơ chế → bếp → tối. Trạng thái nằm trong game.S và tự lưu.
import { R, $, k, game, say, fly, night, tags, pop, snd, play, clock, ticks, wait } from './core.js';
import { FOOD, STALLS, DISH, STEPS, LEVELS, UP, NIGHT, GUESTS, newState, evOf, guestsOf, priceOf, has, needOf, rollPrices, planOrders, payFor, closeDay, nextDay, prepPlan } from './data.js';
import { stalls, toBasket, fromBasket, clearBaskets } from './market.js';
import { prep, openPrep, addMoves, trySwap, cellPx, idling } from './prep.js';
import { cook, setDish, drop, act, stepOf, seat, callGuest, clearGuests } from './kitchen.js';
import { store, load, older, stash, onWeb, toCode, fromCode } from './save.js';

const go = $('#go'), sheet = $('#sheet'), $$ = s => [...document.querySelectorAll(s)], stars = n => `<span class="st" role="img" aria-label="${n} sao">${'★'.repeat(Math.round(n))}<i>${'★'.repeat(5 - Math.round(n))}</i></span>`, low = s => s.toLowerCase();
const btn = (a, t, c = '', x = '') => `<button class="btn ${c}" data-a="${a}" ${x}>${t}</button>`; let act1 = {}, last = [], pat = 1, warned = 0, serving = 0, saved = true;
const save = () => { if (game.S) saved = store(game.S) };

/* ---------- bảng nổi ---------- */
let backTo = null; function open(html, cls = '') { sheet.innerHTML = `<div class="card ${cls}" role="dialog" aria-modal="true" tabindex="-1">${html}</div>`; sheet.hidden = false; cook.hold = 1; sheet.querySelector('.card').scrollTop = 0; if (!matchMedia('(pointer:coarse)').matches) sheet.querySelector('.card').focus({ preventScroll: true }) }
function close() { sheet.hidden = true; sheet.innerHTML = ''; cook.hold = 0; backTo = null }
sheet.onclick = e => { const b = e.target.closest('[data-a]'); if (!b || b.getAttribute('aria-disabled') == 'true') return b && snd.play('no'); snd.play('tap'); const [f, v] = b.dataset.a.split(':'); act1[f]?.(v, b) };

/* ---------- mở đầu ---------- */
function title() {
  const s = load(); fly(0, 1); say(''); hud(); open(`<div class="logo"><small>Quán cơm</small><b>Đầu Hẻm</b></div><p>Sáng đi chợ, sơ chế bằng ghép 3, trưa đứng bếp, tối đếm tiền.</p>${s ? btn('resume', `Chơi tiếp ngày ${s.day}`, 'big') + btn('fresh', 'Mở quán mới', 'soft') : btn('fresh', 'Mở quán', 'big')}${btn('saves', 'Có mã lưu từ máy khác', 'link')}`, 'title');
}
act1.resume = () => { game.S = load(); snd.music(); resume() };
act1.fresh = () => { const s = load(); if (s && s.day > 1) return open(`<h2>Mở quán mới?</h2><p>Quán ngày ${s.day} sẽ được cất lại, vào Lưu game là lấy về được.</p>${btn('fresh2', 'Mở quán mới', 'big')}${btn('title', 'Thôi', 'soft')}`); act1.fresh2() };
act1.fresh2 = () => { stash(load()); game.S = newState(); rollPrices(game.S); snd.music(); save(); resume() }; act1.title = title;
function resume() { const S = game.S; close(); clearBaskets(); clearGuests(); last = []; warned = 0; night(0); ({ sang: morning, cho: market, soche: startPrep, bep: kitchen, toi: () => { fly(3, 1); night(1); evening() } })[S.phase](); hud() }

/* ---------- sáng: chọn món ---------- */
function morning() {
  const S = game.S; S.phase = 'sang'; if (game.scene != 0) fly(0); say(''); hud(); const e = evOf(S), n = guestsOf(S), max = Math.min(3, S.open.length);
  open(`<h2>Ngày ${S.day}</h2>${e ? `<p class="ev"><b>${e.t}.</b> ${e.d}.</p>` : ''}${S.buff ? `<p class="ev calm">${{ nghi: 'Ngủ đủ giấc, hôm nay tay vững.', roi: 'Tờ rơi có tác dụng, khách rủ nhau tới.', cho: 'Người bán quen mặt, bớt cho 15%.' }[S.buff]}</p>` : ''}<p>Hôm nay khoảng <b>${n} khách</b>. ${max > 1 ? `Chọn 1 đến ${max} món để bán.` : 'Quán đang có một món.'}</p><div class="list">${S.open.map(d => `<button class="dish" data-a="pick:${d}" aria-pressed="${S.menu.includes(d)}"><b>${DISH[d].n}</b><span>${DISH[d].need.map(i => low(FOOD[i].n)).join(', ')}</span><em>${k(priceOf(S, d))}</em></button>`).join('')}</div>${btn('toMarket', 'Đi chợ', 'big')}`);
}
act1.pick = d => { const S = game.S, on = S.menu.includes(d); if (on && S.menu.length == 1) return; if (!on && S.menu.length >= 3) S.menu.shift(); S.menu = on ? S.menu.filter(x => x != d) : [...S.menu, d]; const y = sheet.querySelector('.card').scrollTop; morning(); sheet.querySelector('.card').scrollTop = y };
act1.toMarket = () => { planOrders(game.S); game.S.buff = game.S.buff == 'nghi' ? 'nghi' : ''; close(); market() };

/* ---------- chợ ---------- */
const lack = i => { const S = game.S, n = needOf(S); return STALLS[i].filter(x => n[x] > (S.stock[x] || 0) + (S.bag[x] || 0)) };
function market() { const S = game.S; S.phase = 'cho'; warned = 0; save(); if (game.scene > 1) fly(0); const m = [...lack(0), ...lack(1)]; say(S.day == 1 && !Object.keys(S.bag).length ? 'Chạm thùng có nhãn vàng để mua. Số đỏ là đã có trên số cần' : m.length ? 'Con cần mua gì, cô lựa cho!' : 'Đồ hôm qua còn đủ, vào bếp luôn cũng được'); hud() }
async function buy(c) {
  const S = game.S, i = c.userData.id, p = S.price[i]; if (S.phase != 'cho') return; if (S.money < p) { snd.play('no'); return say('Hết tiền rồi con ơi, bớt món khác nhé') } if ((S.bag[i] || 0) + (S.stock[i] || 0) >= 24) return say('Bấy nhiêu là nhiều lắm rồi con');
  S.money -= p; S.log.out += p; S.bag[i] = (S.bag[i] || 0) + 3; last.push([i, p]); warned = 0; snd.play('buy'); say(FOOD[i].say); save(); hud(); toBasket(game.scene, c);
}
function undoBuy() { const S = game.S, x = last.pop(); if (!x) return; S.money += x[1]; S.log.out -= x[1]; S.bag[x[0]] -= 3; if (!S.bag[x[0]]) delete S.bag[x[0]]; fromBasket(x[0]); snd.play('tap'); say(`Trả lại ${low(FOOD[x[0]].n)}`); save(); hud() }
function leaveMarket() {
  const S = game.S, m = [...lack(0), ...lack(1)], all = { ...S.stock }; for (const x in S.bag) all[x] = (all[x] || 0) + S.bag[x]; const can = S.menu.some(d => has({ stock: all }, d));
  if (!can) { snd.play('no'); return say('Chưa đủ nấu món nào. Còn thiếu ' + m.map(i => low(FOOD[i].n)).join(', ')) } if (m.length && !warned) { warned = 1; return say(`Còn thiếu ${m.map(i => low(FOOD[i].n)).join(', ')}. Bấm lần nữa nếu vẫn muốn về`) }
  last = []; Object.keys(S.bag).length ? startPrep() : kitchen();
}

/* ---------- sơ chế ---------- */
let plan = null; function startPrep() { const S = game.S; S.phase = 'soche'; save(); plan = prepPlan(S); openPrep(plan, S.up.dao); fly(2); say(tip(S.level)); hud() }
const tip = l => ({ 1: 'Kéo để đổi chỗ, ghép 3 món giống nhau là sơ chế xong', 2: 'Ghép 4 ra viên viền vàng: ghép nó là quét sạch cả hàng lẫn cột', 3: 'Ghép 5 ra hũ gia vị: đổi chỗ với món nào là gom hết món đó', 4: 'Ghép ngay trên vết bẩn để lau sạch', 8: 'Thùng gỗ chỉ vỡ khi ghép sát bên cạnh', 11: 'Đồ đông đá không kéo được, ghép trúng thì tan' })[l] || `Màn ${l}. Mang đồ tươi vào bếp nào`;
let cutting = 0; prep.change = () => { if (cutting && !prep.cut) say(tip(game.S.level)); cutting = prep.cut; hud() };
prep.end = async win => {
  const S = game.S; await wait(.35); if (!win) { snd.play('sad'); return open(`<h2>Hết lượt rồi</h2><p>${Object.keys(plan.goal).filter(g => (prep.b.got[g] || 0) < plan.goal[g]).map(g => `${nameOf(g)} còn ${plan.goal[g] - (prep.b.got[g] || 0)}`).join(', ')}.</p>${btn('more', 'Thêm 5 lượt, 10k', 'big', `aria-disabled="${S.money < 10}"`)}${btn('again', 'Làm lại màn này', 'soft')}${btn('help', 'Nhờ cô Sáu làm nốt', 'link')}`) }
  const r = prep.moves / prep.max, n = r >= .35 ? 3 : r >= .15 ? 2 : 1; S.fresh = n; if (S.level <= 20) S.best[S.level] = Math.max(S.best[S.level] || 0, n); S.level++; finishPrep(); snd.play('win'); open(`<h2>Sạch bong!</h2><div class="three" role="img" aria-label="${n} trên 3 sao">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}">★</i>`).join('')}</div><p>${['', 'Kịp giờ mở quán rồi.', 'Đồ còn tươi, khách sẽ thưởng thêm.', 'Đồ tươi rói, khách sẽ thưởng nhiều.'][n]}</p>${btn('toKitchen', 'Vào bếp', 'big')}`);
};
function finishPrep() { const S = game.S; for (const x in S.bag) S.stock[x] = (S.stock[x] || 0) + S.bag[x]; S.bag = {}; S.phase = 'bep'; save() }
act1.more = () => { const S = game.S; S.money -= 10; S.log.out += 10; save(); close(); addMoves(5) }; act1.again = () => { close(); openPrep(plan = prepPlan(game.S), game.S.up.dao); hud() }; act1.help = () => { game.S.fresh = 0; finishPrep(); close(); kitchen(); say('Cô Sáu làm nốt rồi, vào bếp thôi con') }; act1.toKitchen = () => { close(); kitchen() };
const nameOf = g => ({ dirt: 'Vết bẩn', wood: 'Thùng gỗ' })[g] || FOOD[g].n;

/* ---------- bếp ---------- */
let dish = null; const total = () => game.S.orders.length;
function kitchen() { const S = game.S; S.phase = 'bep'; save(); clearBaskets(); if (game.scene != 3) fly(3); cook.easy = 0; guest() }
async function guest() {
  const S = game.S; if (S.at >= total()) return shut(); serving = 0; const i = S.look, want = S.orders[S.at], d = dish = has(S, want) ? want : S.menu.find(m => has(S, m)) || null, name = GUESTS[i % GUESTS.length].n, mine = S;
  setDish(d || want); cook.hold = 1; cook.easy = S.up.chao * 3; cook.slow = S.buff == 'nghi' ? .85 : 1; pat = 1; tags(); say(`${name}: ${DISH[want].ask}`); hud(); await callGuest(i, S.at + 1 < total()); if (game.S != mine || S.phase != 'bep') return; if (sheet.hidden) cook.hold = 0;
  if (!d) { say(`${name}: Hết món rồi hả? Thôi để bữa khác`); seat.now.userData.mood(2); snd.play('sad'); S.log.star.push(2); S.rate = S.rate * .9 + .2; S.look++; S.at++; save(); await wait(1.8); if (game.S == mine && S.phase == 'bep') guest(); return }
  if (d != want) say(`${name}: Hết ${low(DISH[want].n)} thì cho mình ${low(DISH[d].n)} cũng được`); serving = 1; hud();
}
cook.change = () => hud();
async function onBowl(b) { if (!serving) return; const r = await drop(b); if (r) say(r); else if (cook.step == 0 && !cook.score.length) say(stepOf()[4]) }
async function onAct() {
  if (!cook.run) return; const S = game.S, name = GUESTS[S.look % GUESTS.length].n, n = cook.score.length, q = await act(); if (q === null) { if (cook.score.length > n) say(stepOf()?.[4]); return } if (game.S != S) return; serving = 0;
  for (const x of DISH[dish].need) if (!--S.stock[x]) delete S.stock[x]; const r = payFor(S, dish, q, pat); S.money += r.pay + r.tip; S.log.in += r.pay; S.log.tip += r.tip; S.log.star.push(r.star); S.rate = S.rate * .88 + r.star * .12; S.at++; S.look++; save();
  seat.now?.userData.mood(r.star >= 4 ? 1 : r.star <= 2 ? 2 : 0); seat.party = r.star >= 4; snd.play('coin'); pop('+' + k(r.pay + r.tip)); say(`${name}: ${r.star >= 4 ? DISH[dish].yum : r.star == 3 ? 'Cũng được, lần sau khéo tay hơn nha' : 'Hơi khó ăn đó chủ quán ơi'}${r.tip ? ` (thưởng ${k(r.tip)})` : ''}`); tags(); hud();
  await wait(2.4); while (!sheet.hidden) await wait(.3); if (game.S == S && S.phase == 'bep') guest();
}
ticks.push(dt => { if (serving && cook.step < 9 && !cook.hold && sheet.hidden) { const S = game.S; pat = Math.max(0, pat - dt / ((48 + S.up.ghe * 14) * (evOf(S)?.pat || 1))); $('#pat i').style.width = pat * 100 + '%'; $('#pat').className = pat < .3 ? 'low' : ''; if (!pat && !cook.score.length && seat.now) seat.now.userData.mood(2) } if (cook.run) $('#heat i').style.left = cook.pos + '%' });

/* ---------- tối ---------- */
function shut() { const S = game.S; S.phase = 'toi'; S.log.close = closeDay(S); S.buff = ''; save(); tags(); clearGuests(); night(1); say(''); snd.play('win'); evening() }
function evening() {
  const S = game.S, l = S.log, c = l.close, avg = l.star.reduce((a, b) => a + b, 0) / (l.star.length || 1), gain = l.in + l.tip - l.out - c.rent, rot = Object.keys(c.rot); hud();
  open(`<h2>Tối ngày ${S.day}</h2><div class="sum">${stars(avg)}<b class="${gain < 0 ? 'neg' : ''}">${gain < 0 ? 'Lỗ' : 'Lời'} ${k(Math.abs(gain))}</b></div><dl><dt>Bán ${l.star.length} khách</dt><dd>${k(l.in)}</dd>${l.tip ? `<dt>Khách thưởng</dt><dd>${k(l.tip)}</dd>` : ''}<dt>Đi chợ</dt><dd>-${k(l.out)}</dd><dt>${S.day % 7 ? 'Điện nước' : 'Điện nước và tiền nhà tuần này'}</dt><dd>-${k(c.rent)}</dd>${c.back ? `<dt>Trả nợ cô Sáu</dt><dd>-${k(c.back)}</dd>` : ''}</dl>${c.lend ? `<p class="ev">Két gần cạn, cô Sáu cho mượn ${k(c.lend)}. Có tiền rồi trả dần.</p>` : ''}${rot.length ? `<p class="note">Để qua đêm bị hư: ${rot.map(x => `${c.rot[x]} phần ${low(FOOD[x].n)}`).join(', ')}.</p>` : ''}${S.day % 7 >= 5 ? `<p class="note">Ngày ${Math.ceil(S.day / 7) * 7} phải đóng tiền nhà 90k.</p>` : ''}${btn('shop', 'Học món và sắm đồ', 'soft')}<h3>Tối nay làm gì?</h3><div class="list">${Object.entries(NIGHT).map(([i, n]) => `<button class="dish" data-a="night:${i}" aria-disabled="${S.money < n.c}"><b>${n.n}</b><span>${n.d}</span><em>${n.c ? k(n.c) : ''}</em></button>`).join('')}</div>`);
}
act1.night = i => { const S = game.S; S.money -= NIGHT[i].c; S.buff = i; nextDay(S); save(); night(0); morning() }; act1.evening = evening;
act1.shop = () => {
  const S = game.S; hud(); open(`<h2>Học món và sắm đồ</h2><p>Trong két có <b>${k(S.money)}</b>. Nhớ chừa tiền đi chợ.</p><div class="list">${Object.entries(DISH).filter(([d]) => !S.open.includes(d)).map(([d, D]) => `<button class="dish" data-a="learn:${d}" aria-disabled="${S.money < D.cost}"><b>${D.n}</b><span>Bán ${k(D.p)}. Cần ${D.need.map(i => low(FOOD[i].n)).join(', ')}</span><em>${k(D.cost)}</em></button>`).join('')}${Object.entries(UP).map(([u, U]) => { const n = S.up[u], c = U.c[n]; return `<button class="dish" data-a="buyUp:${u}" aria-disabled="${!c || S.money < c}"><b>${U.n} <small>${'●'.repeat(n)}${'○'.repeat(U.c.length - n)}</small></b><span>${U.d}</span><em>${c ? k(c) : 'Đủ rồi'}</em></button>` }).join('')}</div>${btn('evening', 'Xong', 'big')}`);
};
const keepY = f => { const y = sheet.querySelector('.card').scrollTop; f(); sheet.querySelector('.card').scrollTop = y };
act1.learn = d => { const S = game.S; S.money -= DISH[d].cost; S.open.push(d); if (S.menu.length < 3) S.menu.push(d); snd.play('win'); save(); keepY(act1.shop); if (S.open.length == 6 && !S.done) { S.done = 1; save(); open(`<h2>Đủ sáu món rồi!</h2><p>Từ một chảo cơm chiên, Quán Cơm Đầu Hẻm giờ đủ món cho cả xóm. Quán vẫn mở, bạn cứ bán tiếp nhé.</p>${btn('shop', 'Tuyệt vời', 'big')}`) } };
act1.buyUp = u => { const S = game.S; S.money -= UP[u].c[S.up[u]]; S.up[u]++; snd.play('coin'); save(); keepY(act1.shop) };

/* ---------- trình đơn và lưu game ---------- */
$('#menu').onclick = () => { if (!sheet.hidden) return; menu() };
function menu() { const S = game.S; open(`<h2>Quán Cơm Đầu Hẻm</h2><p>Ngày ${S.day}. Đánh giá ${S.rate.toFixed(1).replace('.', ',')} sao. ${S.level > 20 ? 'Đã qua hết 20 màn sơ chế' : `Màn sơ chế ${S.level} trên 20`}.${S.debt ? ` Còn nợ cô Sáu ${k(S.debt)}.` : ''}</p>${btn('back', 'Chơi tiếp', 'big')}<div class="duo">${btn('opt:sfx', `Âm thanh: ${S.sfx ? 'bật' : 'tắt'}`, 'soft')}${btn('opt:music', `Nhạc: ${S.music ? 'bật' : 'tắt'}`, 'soft')}</div>${btn('saves', 'Lưu game', 'soft')}${btn('title', 'Về màn hình đầu', 'link')}`) }
act1.back = () => { close(); if (game.S.phase == 'sang') morning(); else if (game.S.phase == 'toi') evening(); else if (game.S.phase == 'bep' && !serving && !cook.run) cook.hold = 0 }; act1.opt = o => { game.S[o] = game.S[o] ? 0 : 1; snd.init(); save(); menu() };
let code = '', incoming = null; const brief = s => `<b>Ngày ${s.day}, ${k(s.money)}</b>, ${s.open.length} món`;
act1.saves = async () => { const s = game.S || load(), o = older(); code = s ? await toCode(s) : ''; open(`<h2>Lưu game</h2>${s ? `<p>${saved ? 'Game tự lưu trên máy này.' : '<b>Trình duyệt đang chặn việc lưu, hãy chép mã trước khi thoát.</b>'} Muốn chơi tiếp ở máy khác thì mang mã theo. Đang có: ${brief(s)}.</p>${onWeb() ? btn('copyLink', 'Chép link chơi tiếp', 'big') + btn('copyCode', 'Chép mã lưu', 'soft') : btn('copyCode', 'Chép mã lưu', 'big')}` : ''}<h3>Mở quán từ máy khác</h3><label for="cd">Dán mã hoặc link vào đây</label><textarea id="cd" rows="2" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea>${btn('openCode', 'Mở quán này', 'soft')}${o ? btn('undo', `Lấy lại quán trước đó, ngày ${o.day}`, 'link') : ''}${btn(game.S ? 'menu' : 'title', 'Quay lại', 'link')}<p id="ms" role="status"></p>`) }; act1.menu = menu;
const ms = t => { const m = $('#ms'); if (m) m.textContent = t };
async function copy(t, ok) { try { await navigator.clipboard.writeText(t); ms(ok) } catch { const x = $('#cd'); x.value = t; x.focus(); x.select(); ms(document.execCommand?.('copy') ? ok : 'Giữ vào ô mã rồi chọn Sao chép') } }
act1.copyCode = () => copy(code, 'Đã chép mã. Dán vào ô này ở máy khác là chơi tiếp'); act1.copyLink = () => copy(location.href.split('#')[0] + '#' + code, 'Đã chép link. Mở ở máy khác là chơi tiếp');
act1.openCode = () => { const v = $('#cd').value.trim(); v ? offer(v) : ms('Dán mã vào ô trước nhé') }; act1.undo = () => { incoming = older(); act1.take() };
async function offer(t) { try { incoming = await fromCode(t) } catch { return $('#ms') ? ms('Mã không đúng hoặc bị thiếu, chép lại cả đoạn nhé') : 0 } const c = game.S || load(); open(`<h2>Mở quán này?</h2><p>${brief(incoming)}.</p>${c ? `<p>Quán đang chơi (ngày ${c.day}) sẽ được cất lại, vào Lưu game là lấy về được.</p>` : ''}${btn('take', 'Mở và chơi tiếp', 'big')}${btn('saves', 'Thôi', 'soft')}`) }
act1.take = () => { if (!incoming) return; stash(game.S || load()); game.S = incoming; incoming = null; serving = cook.run = 0; save(); close(); snd.music(); resume() };
const hash = () => { if (!/^#COM[01]\./.test(location.hash)) return; const t = location.hash; try { history.replaceState(null, '', location.pathname + location.search) } catch { } offer(t) }; addEventListener('hashchange', hash);

/* ---------- thanh thông tin ---------- */
function hud() {
  const S = game.S, on = S && !['sang', 'toi'].includes(S.phase); document.body.dataset.p = S ? S.phase : ''; $('.top').style.visibility = S ? '' : 'hidden'; $('.foot').style.visibility = on ? '' : 'hidden'; if (!S) return tags(); $('#money').textContent = k(S.money); const ph = ['cho', 'soche', 'bep', 'toi'].indexOf(S.phase); $$('#steps span').forEach((e, i) => e.className = i == ph ? 'on' : '');
  const info = $('#info'); $('#heat').hidden = $('#pat').hidden = S.phase != 'bep'; $('#heat').style.visibility = cook.run ? '' : 'hidden'; $('#pat').style.visibility = serving ? '' : 'hidden'; go.hidden = !on; let t = '', off = 0, h = '';
  if (S.phase == 'cho') {
    const need = needOf(S); h = ['Sạp rau', 'Sạp thịt cá'].map((n, i) => { const l = lack(i).length; return `<button data-stall="${i}" aria-pressed="${game.scene == i}">${n}${l ? `<i>${l}</i>` : ''}</button>` }).join('') + (last.length ? '<button data-undo="1">Trả lại</button>' : ''); t = 'Xách giỏ về'; off = lack(0).length + lack(1).length > 0;
    tags(stalls[game.scene]?.crates.map(c => { const i = c.userData.id, h = (S.stock[i] || 0) + (S.bag[i] || 0), n = need[i] || 0; return { o: c, p: [0, -.12, .95], cls: n > h ? 'need' : n ? 'ok' : '', html: `<b>${FOOD[i].n}</b>3 phần, ${k(S.price[i])}${n || h ? `<i>${n ? `${h}/${n}` : h}</i>` : ''}`, f: () => buy(c) } }));
  } else if (S.phase == 'soche') { h = `<span class="mv"><b>${prep.moves}</b> lượt</span>` + Object.keys(prep.goal).map(g => { const a = Math.min(prep.goal[g], prep.b?.got[g] || 0); return `<span class="${a >= prep.goal[g] ? 'ok' : ''}">${nameOf(g)} ${a}/${prep.goal[g]}</span>` }).join('') + (prep.knife > 0 && prep.on ? `<button data-knife="1" aria-pressed="${!!prep.cut}">Dao bén ×${prep.knife}</button>` : ''); go.hidden = true; tags() }
  else if (S.phase == 'bep') { const s = stepOf(); h = `<span>Khách ${Math.min(total(), S.at + 1)}/${total()}</span>${dish ? `<span>${DISH[dish].n}</span>` : ''}`; t = cook.run ? s[0] : cook.left > 0 && serving ? 'Chạm từng tô để cho vào nấu' : 'Đợi chút nhé'; off = !cook.run; if (cook.run) $('#heat').style.background = `linear-gradient(90deg,#ffd84d ${cook.zone[0]}%,#38c274 ${cook.zone[0]}% ${cook.zone[1]}%,#4a2430 ${cook.zone[1]}%)`; tags(serving && cook.step < 0 ? cook.bowls.filter(b => !b.userData.used).map(b => ({ o: b, p: b.position.z < 2 ? [0, 1.15, 0] : [0, -.12, .8], html: `<b>${FOOD[b.userData.id].n}</b>`, f: () => onBowl(b) })) : []) } else tags();
  if (info.innerHTML != h) info.innerHTML = h; go.textContent = t; go.setAttribute('aria-disabled', !!off);
}
$('#info').onclick = e => { const b = e.target.closest('button'); if (!b) return; snd.play('tap'); if (b.dataset.stall) { if (+b.dataset.stall != game.scene) { fly(+b.dataset.stall); hud() } } else if (b.dataset.undo) undoBuy(); else if (b.dataset.knife) { cutting = prep.cut = prep.cut ? 0 : 1; say(prep.cut ? 'Chạm ô muốn bổ bỏ' : tip(game.S.level)); hud() } };
go.addEventListener('pointerdown', e => { if (cook.run && game.S?.phase == 'bep') { e.preventDefault(); snd.init(); onAct() } }); // chấm đúng lúc vừa chạm
go.onclick = e => { if (game.S?.phase == 'cho') { snd.play('tap'); leaveMarket() } else if (game.S?.phase == 'bep' && e.detail == 0) onAct() };
addEventListener('pagehide', save); document.addEventListener('visibilitychange', () => { if (document.hidden) save() });

window.TEST = { R, game, cook, prep, clock, trySwap, cellPx, idling, onBowl, onAct, act1, stalls, buy, hud, resume, seat, get serving() { return serving }, set pat(v) { pat = v } };
play(); $('#load').remove(); title(); hash();
