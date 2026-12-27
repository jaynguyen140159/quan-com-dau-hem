// Điều khiển ván chơi: sáng → chợ → sơ chế → bếp → tối. Trạng thái nằm trong game.S và tự lưu.
import { G, setSky, R, $, k, game, say, fly, night, tags, pop, snd, play, clock, ticks, wait } from './core.js';
import { PLACE, BRANCH, STAFF, SET, canMove, meets, needList, wageOf, raidTime, confiscate, FOOD, STALLS, DISH, BASE, HAND, skill, LEVELS, UP, NIGHT, GUESTS, newState, evOf, guestsOf, priceOf, has, needOf, rollPrices, planOrders, payFor, closeDay, nextDay, prepPlan } from './data.js';
import { stalls, toBasket, fromBasket, clearBaskets } from './market.js';
import { hand, openHand, closeHand, showBoard, skip, spots, ringAt, id as inHand } from './hand.js';
import { cutter, cutSpots } from './cut.js';
import { mix, mixAt } from './uop.js';
import { board, prep, openPrep, addMoves, trySwap, cellPx, idling } from './prep.js';
import { cook, setDish, begin, setBase, want, tap, drop, act, stepOf, seat, callGuest, clearGuests, setCrew } from './kitchen.js';
import { setPlace, SKY } from './places.js';
import { raid, setupRaid, startRaid } from './raid.js';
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
  const s = load(); fly(0, 1); say(''); hud(); open(`<div class="logo"><small>Quán cơm</small><b>Đầu Hẻm</b></div><p>Từ một gánh vỉa hè với ba bộ bàn ghế nhựa, bạn gầy dựng nên cả chuỗi nhà hàng.</p>${s ? btn('resume', `Chơi tiếp ngày ${s.day}`, 'big') + btn('fresh', 'Mở quán mới', 'soft') : btn('fresh', 'Mở quán', 'big')}${btn('saves', 'Có mã lưu từ máy khác', 'link')}`, 'title');
}
act1.resume = () => { game.S = load(); snd.music(); resume() };
act1.fresh = () => { const s = load(); if (s && s.day > 1) return open(`<h2>Mở quán mới?</h2><p>Quán ngày ${s.day} sẽ được cất lại, vào Lưu game là lấy về được.</p>${btn('fresh2', 'Mở quán mới', 'big')}${btn('title', 'Thôi', 'soft')}`); act1.fresh2() };
act1.fresh2 = () => { stash(load()); game.S = newState(); rollPrices(game.S); snd.music(); save(); resume() }; act1.title = title;
const dress = () => { const S = game.S; setPlace(G[3], S.tier, S.sets); setSky(SKY[Math.min(2, S.tier)]); setCrew(S.tier && (S.staff.pv || S.staff.bep || S.staff.bc)) };
function resume() { const S = game.S; close(); way = ''; closeHand(); cook.base = null; raid.on = 0; dress(); clearBaskets(); clearGuests(); last = []; warned = 0; night(0); ({ sang: morning, cho: market, soche: startPrep, bep: kitchen, toi: () => { fly(3, 1); night(1); evening() } })[S.phase](); hud() }

/* ---------- sáng: chọn món ---------- */
function morning() {
  const S = game.S; S.phase = 'sang'; if (game.scene != 0) fly(0); say(''); hud(); const e = evOf(S), n = guestsOf(S), lim = PLACE[S.tier].menu, max = Math.min(lim, S.open.length); if (S.menu.length > lim) S.menu = S.menu.slice(-lim);
  open(`<h2>Ngày ${S.day}</h2><p class="note">${PLACE[S.tier].n}${S.tier ? '' : `, ${S.sets} bộ bàn ghế nhựa`}</p>${e ? `<p class="ev"><b>${e.t}.</b> ${e.d}.</p>` : ''}${S.buff ? `<p class="ev calm">${{ nghi: 'Ngủ đủ giấc, hôm nay tay vững.', roi: 'Tờ rơi có tác dụng, khách rủ nhau tới.', cho: 'Người bán quen mặt, bớt cho 15%.', tham: 'Chi nhánh được bạn ghé thăm, ai cũng hăng hái.' }[S.buff]}</p>` : ''}${S.sets || S.tier ? `<p>Hôm nay khoảng <b>${n} khách</b>. ${lim == 1 ? S.open.length > 1 ? 'Gánh nhỏ, chọn một món để bán.' : 'Gánh nhỏ, bán một món thôi.' : max > 1 ? `Chọn 1 đến ${max} món để bán.` : ''}</p>` : '<p class="ev">Hết sạch bàn ghế rồi. Mua lại ít nhất một bộ mới bán được.</p>'}${!S.tier && S.sets < 3 ? btn('buySet:morning', `Mua một bộ bàn ghế nhựa, ${SET}k`, 'soft', `aria-disabled="${S.money < SET}"`) : ''}<div class="list">${S.open.map(d => `<button class="dish" data-a="pick:${d}" aria-pressed="${S.menu.includes(d)}"><b>${DISH[d].n}</b><span>${DISH[d].need.map(i => low(FOOD[i].n)).join(', ')}</span><em>${k(priceOf(S, d))}</em></button>`).join('')}</div>${btn('toMarket', 'Đi chợ', 'big', `aria-disabled="${!S.tier && !S.sets}"`)}`);
}
act1.pick = d => { const S = game.S, on = S.menu.includes(d); if (on && S.menu.length == 1) return; S.menu = on ? S.menu.filter(x => x != d) : [...S.menu, d].slice(-PLACE[S.tier].menu); const y = sheet.querySelector('.card').scrollTop; morning(); sheet.querySelector('.card').scrollTop = y };
act1.toMarket = () => { planOrders(game.S); if (!['nghi', 'tham'].includes(game.S.buff)) game.S.buff = ''; close(); market() };

/* ---------- chợ ---------- */
const lack = i => { const S = game.S, n = needOf(S); return STALLS[i].filter(x => n[x] > (S.stock[x] || 0) + (S.bag[x] || 0)) };
function market() { const S = game.S; S.phase = 'cho'; warned = 0; save(); if (game.scene > 1) fly(0); const m = [...lack(0), ...lack(1)]; say(S.day == 1 && !Object.keys(S.bag).length ? 'Chạm thùng có nhãn vàng để mua. Số đỏ là đã có trên số cần' : m.length ? 'Con cần mua gì, cô lựa cho!' : 'Đồ hôm qua còn đủ, vào bếp luôn cũng được'); hud() }
async function buy(c) {
  const S = game.S, i = c.userData.id, p = S.price[i]; if (S.phase != 'cho') return; if (S.money < p) { snd.play('no'); return say('Hết tiền rồi con ơi, bớt món khác nhé') } if ((S.bag[i] || 0) + (S.stock[i] || 0) >= 24) return say('Bấy nhiêu là nhiều lắm rồi con');
  S.money -= p; S.log.out += p; S.bag[i] = (S.bag[i] || 0) + 3; last.push([i, p]); warned = 0; snd.play('buy'); say(FOOD[i].say); save(); hud(); toBasket(game.scene, c);
}
function undoBuy() { const S = game.S, x = last.pop(); if (!x) return; S.money += x[1]; S.log.out -= x[1]; S.bag[x[0]] -= 3; if (!S.bag[x[0]]) delete S.bag[x[0]]; fromBasket(x[0]); snd.play('tap'); say(`Trả lại ${low(FOOD[x[0]].n)}`); save(); hud() }
function autoBuy() { const S = game.S, n = needOf(S); let c = 0; for (const i in n) while ((S.stock[i] || 0) + (S.bag[i] || 0) < n[i] && S.money >= S.price[i]) { S.money -= S.price[i]; S.log.out += S.price[i]; S.bag[i] = (S.bag[i] || 0) + 3; last.push([i, S.price[i]]); c += S.price[i]; const s = STALLS[0].includes(i) ? 0 : 1; toBasket(s, stalls[s].crates.find(x => x.userData.id == i)) } snd.play(c ? 'buy' : 'no'); say(c ? `Anh Tư: Đủ đồ rồi nha, hết ${k(c)}` : 'Anh Tư: Đủ hết rồi, khỏi mua thêm'); save(); hud() }
function leaveMarket() {
  const S = game.S, m = [...lack(0), ...lack(1)], all = { ...S.stock }; for (const x in S.bag) all[x] = (all[x] || 0) + S.bag[x]; const can = S.menu.some(d => has({ stock: all }, d));
  if (!can) { snd.play('no'); return say('Chưa đủ nấu món nào. Còn thiếu ' + m.map(i => low(FOOD[i].n)).join(', ')) } if (m.length && !warned) { warned = 1; return say(`Còn thiếu ${m.map(i => low(FOOD[i].n)).join(', ')}. Bấm lần nữa nếu vẫn muốn về`) }
  last = []; Object.keys(S.bag).length ? startPrep() : kitchen();
}

/* ---------- sơ chế ---------- */
let way = ''; hand.pause = cutter.pause = () => !sheet.hidden; cutter.change = () => { if (hand.on) hand.left = cutter.left; hud() }; mix.change = () => { if (hand.on) hand.left = mix.left; hand.change() };
let plan = null; const mkPlan = () => { const p = prepPlan(game.S); if (game.S.staff.so) p.moves += 4; return p };
function startPrep() { const S = game.S; S.phase = 'soche'; save(); way = ''; prep.on = 0; closeHand(); board.visible = false; showBoard(); if (game.scene != 2) fly(2); say(''); hud();
  open(`<h2>Sơ chế kiểu nào?</h2><div class="list"><button class="dish" data-a="byHand"><b>Tự tay làm</b><span>Tự rửa, thái, ướp từng món vừa mua. Không bị thua, khéo tay thì đồ tươi hơn</span></button><button class="dish" data-a="byMatch"><b>Chơi ghép 3</b><span>Màn ${S.level}${S.level > 20 ? '' : ' trên 20'}. Ghép đủ nguyên liệu trước khi hết lượt</span></button></div>`) }
act1.byMatch = () => { const S = game.S; way = 'match'; close(); closeHand(); board.visible = true; openPrep(plan = mkPlan(), S.up.dao); say(tip(S.level)); hud() };
act1.byHand = () => { const S = game.S; way = 'hand'; close(); let l = Object.keys(S.bag).sort((a, b) => S.bag[b] - S.bag[a]).slice(0, 5); const na = S.staff.so && l.length > 1 ? l.pop() : 0; openHand(l, S.up.dao); if (na) say(`Bé Na làm giúp ${low(FOOD[na].n)}. ${HAND[l[0]][3]}`) };
let shown = ''; hand.change = () => { const i = inHand(), key = hand.i + i + (mix.on ? mix.tip : ''); if (hand.on && key != shown) say(mix.on ? mix.tip : HAND[i][3]); shown = hand.on ? key : ''; hud() };
hand.end = async q => { const n = q >= .86 ? 3 : q >= .62 ? 2 : 1; shown = ''; await wait(.2); clean(n, n == 3 ? 'Tay nghề khéo thật' : 'Xong hết rồi') };
function clean(n, h) { const S = game.S; S.fresh = n; S.prep++; finishPrep(); snd.play('win'); open(`<h2>${h}!</h2><div class="three" role="img" aria-label="${n} trên 3 sao">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}">★</i>`).join('')}</div><p>${['', 'Kịp giờ mở quán rồi.', 'Đồ còn tươi, khách sẽ thưởng thêm.', 'Đồ tươi rói, khách sẽ thưởng nhiều.'][n]}</p>${btn('toKitchen', 'Vào bếp', 'big')}`) }
const tip = l => ({ 1: 'Kéo để đổi chỗ, ghép 3 món giống nhau là sơ chế xong', 2: 'Ghép 4 ra viên viền vàng: ghép nó là quét sạch cả hàng lẫn cột', 3: 'Ghép 5 ra hũ gia vị: đổi chỗ với món nào là gom hết món đó', 4: 'Ghép ngay trên vết bẩn để lau sạch', 8: 'Thùng gỗ chỉ vỡ khi ghép sát bên cạnh', 11: 'Đồ đông đá không kéo được, ghép trúng thì tan' })[l] || `Màn ${l}. Mang đồ tươi vào bếp nào`;
let cutting = 0; prep.change = () => { if (cutting && !prep.cut) say(tip(game.S.level)); cutting = prep.cut; hud() };
prep.end = async win => {
  const S = game.S; await wait(.35); if (!win) { snd.play('sad'); return open(`<h2>Hết lượt rồi</h2><p>${Object.keys(plan.goal).filter(g => (prep.b.got[g] || 0) < plan.goal[g]).map(g => `${nameOf(g)} còn ${plan.goal[g] - (prep.b.got[g] || 0)}`).join(', ')}.</p>${btn('more', 'Thêm 5 lượt, 10k', 'big', `aria-disabled="${S.money < 10}"`)}${btn('again', 'Làm lại màn này', 'soft')}${btn('help', 'Nhờ cô Sáu làm nốt', 'link')}`) }
  const r = prep.moves / prep.max, n = r >= .35 ? 3 : r >= .15 ? 2 : 1; if (S.level <= 20) S.best[S.level] = Math.max(S.best[S.level] || 0, n); S.level++; clean(n, 'Sạch bong');
};
function finishPrep() { const S = game.S; for (const x in S.bag) S.stock[x] = (S.stock[x] || 0) + S.bag[x]; S.bag = {}; S.phase = 'bep'; save() }
act1.more = () => { const S = game.S; S.money -= 10; S.log.out += 10; save(); close(); addMoves(5) }; act1.again = () => { close(); openPrep(plan = mkPlan(), game.S.up.dao); hud() }; act1.help = () => { game.S.fresh = 0; finishPrep(); close(); kitchen(); say('Cô Sáu làm nốt rồi, vào bếp thôi con') }; act1.toKitchen = () => { close(); kitchen() };
const nameOf = g => ({ dirt: 'Vết bẩn', wood: 'Thùng gỗ' })[g] || FOOD[g].n;

/* ---------- bếp ---------- */
const inName = i => i == 'gao' ? DISH[dish].base == 'bot' ? 'Bột bánh xèo' : 'Cơm' : FOOD[i].n; // gạo đã nấu thành cơm hoặc pha thành bột
let dish = null; const total = () => game.S.orders.length;
function kitchen() { const S = game.S; S.phase = 'bep'; way = ''; closeHand(); save(); clearBaskets(); dress(); if (game.scene != 3) fly(3); bases() }
const helper = () => { const S = game.S; return S.staff.bep || S.staff.bc && S.auto };
// Nồi nấu sẵn cho cả buổi: mỗi loại nấu một lần trước khi khách tới
function bases() {
  const S = game.S, ids = S.at < total() ? [...new Set(S.menu.filter(d => has(S, d)).map(d => DISH[d].base))].filter(i => S.base[i] == null) : []; if (!ids.length) return guest();
  if (helper()) { ids.forEach(i => S.base[i] = .95); save(); pop('Bếp nấu sẵn rồi!'); return guest() }
  serving = 0; dish = null; cook.easy = S.up.chao * 3; cook.slow = S.buff == 'nghi' ? .85 : 1; clearGuests(); setBase(ids[0]); cook.hold = 0; say(stepOf()[4]); hud();
}
async function baseAct() {
  const S = game.S, i = cook.base, n = cook.score.length, q = await act(); if (game.S != S || cook.base != i) return; if (q === null) { if (cook.score.length > n) say(stepOf()?.[4]); return }
  S.base[i] = q; save(); pop(q > .88 ? 'Nồi này ngon!' : q > .65 ? 'Dùng được' : 'Hơi hỏng rồi'); say(q > .65 ? 'Xong nồi nấu sẵn cho cả buổi' : `Chết rồi, ${BASE[i].bad}. Khách sẽ chấm điểm thấp hơn`); await wait(1.7); if (game.S == S && S.phase == 'bep') bases();
}
cook.full = () => { cook.pour = 0; onAct() };
async function guest() {
  const S = game.S; if (S.at >= total()) return shut(); if (!S.tier && S.at == S.raid) return police(); serving = 0; const i = S.look, want = S.orders[S.at], d = dish = has(S, want) ? want : S.menu.find(m => has(S, m)) || null, name = GUESTS[i % GUESTS.length].n, mine = S;
  setDish(d || want); cook.hold = 1; cook.easy = S.up.chao * 3; cook.slow = S.buff == 'nghi' ? .85 : 1; pat = 1; tags(); say(`${name}: ${DISH[want].ask}`); hud(); await callGuest(i, S.at + 1 < total()); if (game.S != mine || S.phase != 'bep') return; if (sheet.hidden) cook.hold = 0;
  if (!d) { say(`${name}: Hết món rồi hả? Thôi để bữa khác`); seat.now.userData.mood(2); snd.play('sad'); S.log.star.push(2); S.rate = S.rate * .9 + .2; S.look++; S.at++; save(); await wait(1.8); if (game.S == mine && S.phase == 'bep') guest(); return }
  if (d != want) say(`${name}: Hết ${low(DISH[want].n)} thì cho mình ${low(DISH[d].n)} cũng được`); serving = 1; begin(); hud(); if (!helper() && sheet.hidden) hint();
}
// Hai lần đầu nấu món nào thì được nhắc từng bước, sau đó phải nhớ công thức
const learn = () => (game.S.know[dish] || 0) < 2, hint = () => { const w = want(); if (stepOf() && cook.run) say(stepOf()[4]); else if (w && serving) say(learn() ? `Cho ${low(inName(w))} vào` : 'Món nào vào tiếp đây?') };
act1.recipe = () => open(`<h2>${DISH[dish].n}</h2><ol class="steps">${cook.flow.map((x, i) => `<li class="${i < cook.i ? 'did' : i == cook.i ? 'now' : ''}">${Array.isArray(x) ? x[0] : `Cho ${low(inName(x))} vào`}</li>`).join('')}</ol>${btn('back', 'Nhớ rồi, nấu tiếp', 'big')}`);
let hitAt = 0, hitFor = '';
cook.change = () => hud();
async function onBowl(b) { if (!serving) return; const S = game.S, r = await drop(b); if (game.S != S) return; if (r) { pop('Sai thứ tự!'); say(`Chưa tới lượt ${low(inName(b.userData.id))}. Quên thì xem Công thức nhé`); hud() } else hint() }
async function onAct() {
  if (!cook.run) return; if (cook.base) return baseAct(); const S = game.S, miss = () => cook.miss, name = GUESTS[S.look % GUESTS.length].n, n = cook.score.length, q = await act(); if (q === null) { if (cook.score.length > n && !helper()) hint(); return } if (game.S != S) return; serving = 0; const pre = S.base[DISH[dish].base] ?? 1; S.know[dish] = Math.min(99, (S.know[dish] || 0) + 1);
  for (const x of DISH[dish].need) if (!--S.stock[x]) delete S.stock[x]; const r = payFor(S, dish, skill(q, miss(), pre), pat); S.money += r.pay + r.tip; S.log.in += r.pay; S.log.tip += r.tip; S.log.star.push(r.star); if (r.star > 3) S.happy++; S.rate = S.rate * .88 + r.star * .12; S.at++; S.look++; save();
  seat.now?.userData.mood(r.star >= 4 ? 1 : r.star <= 2 ? 2 : 0); seat.party = r.star >= 4; snd.play('coin'); pop('+' + k(r.pay + r.tip)); say(`${name}: ${r.star >= 4 ? DISH[dish].yum : r.star == 3 ? 'Cũng được, lần sau khéo tay hơn nha' : 'Hơi khó ăn đó chủ quán ơi'}${r.star < 4 && pre < .7 ? `, ${BASE[DISH[dish].base].bad}` : r.star < 4 && miss() > 1 ? ', vị cứ lộn xộn sao á' : ''}${r.tip ? ` (thưởng ${k(r.tip)})` : ''}`); tags(); hud();
  await wait(2.4); while (!sheet.hidden) await wait(.3); if (game.S == S && S.phase == 'bep') guest();
}
ticks.push(dt => { const S = game.S; if (serving && want() && !cook.hold && sheet.hidden && helper()) onBowl(cook.bowls.find(b => b.userData.id == want())); if (cook.run && !cook.base && !cook.hold && S?.staff.bc && S.auto && sheet.hidden) { const key = S.at + '/' + cook.i + '/' + cook.d; if (hitFor != key) { hitFor = key; hitAt = cook.zone[0] + Math.random() * (cook.zone[1] - cook.zone[0] + 5) } if (cook.pos >= hitAt) { hitFor = ''; onAct() } }
  if (serving && !cook.hold && sheet.hidden) { pat = Math.max(0, pat - dt / ((105 + S.up.ghe * 14) * (S.staff.pv ? 1.5 : 1) * (evOf(S)?.pat || 1))); $('#pat i').style.width = pat * 100 + '%'; $('#pat').className = pat < .3 ? 'low' : ''; if (!pat && !cook.score.length && seat.now) seat.now.userData.mood(2) } if (cook.run) $('#heat i').style.left = cook.pos + '%' });

/* ---------- tối ---------- */
async function police() {
  const S = game.S, mine = S; serving = 0; tags(); clearGuests(); say(S.day == 2 ? 'Xe phường tới! Chạm vòng tròn để dọn đồ vô hẻm' : 'Có xe phường! Dọn lẹ, dọn lẹ!'); snd.play('no'); setupRaid(S.sets); hud(); await fly(4); if (game.S != mine) return; const r = await startRaid(raidTime(S)); if (game.S != mine) return;
  const had = total() - S.at, fine = confiscate(S, r.sets, r.tools), gone = had - (total() - S.at), tool = { cart: 'xe đẩy', du: 'dù', bang: 'bảng hiệu' }; save(); hud(); say('');
  open(fine ? `<h2>Bị xe phường bắt</h2><p>${[r.sets ? `Mất ${r.sets} bộ bàn ghế nhựa` : '', r.tools.length ? `phải chuộc lại ${r.tools.map(t => tool[t]).join(', ')}` : ''].filter(Boolean).join(', ').replace(/^p/, 'P')}.</p><p class="ev">Tiền phạt và chuộc đồ: <b>${k(fine)}</b></p><p>${S.sets ? `Còn ${S.sets} bộ bàn ghế.${gone > 0 ? ` ${gone} khách hết chỗ ngồi nên về.` : ''}` : 'Không còn bàn ghế, hôm nay nghỉ bán sớm.'}</p>${btn('reopen', S.sets && total() > S.at ? 'Bày ra bán tiếp' : 'Dọn về', 'big')}` : `<h2>Dọn kịp!</h2><p>Xe phường đi ngang, cả hẻm nín thở. Khách vẫn đứng đợi bạn bày hàng lại.</p>${btn('reopen', 'Bày ra bán tiếp', 'big')}`);
}
act1.reopen = () => { close(); kitchen() }; raid.change = () => hud();
function shut() { const S = game.S; if (game.scene != 3) fly(3); S.phase = 'toi'; S.log.close = closeDay(S); S.buff = ''; save(); tags(); clearGuests(); night(1); say(''); snd.play('win'); evening() }
function evening() {
  const S = game.S, l = S.log, c = l.close, avg = l.star.reduce((a, b) => a + b, 0) / (l.star.length || 1), gain = l.in + l.tip - l.out - c.rent - (c.wage || 0) - l.fine + (c.chain || []).reduce((a, b) => a + b, 0), rot = Object.keys(c.rot); hud();
  open(`<h2>Tối ngày ${S.day}</h2><div class="sum">${stars(avg)}<b class="${gain < 0 ? 'neg' : ''}">${gain < 0 ? 'Lỗ' : 'Lời'} ${k(Math.abs(gain))}</b></div><dl><dt>Bán ${l.star.length} khách</dt><dd>${k(l.in)}</dd>${l.tip ? `<dt>Khách thưởng</dt><dd>${k(l.tip)}</dd>` : ''}<dt>Đi chợ</dt><dd>${l.out ? '-' : ''}${k(l.out)}</dd>${l.fine ? `<dt>Xe phường phạt</dt><dd>-${k(l.fine)}</dd>` : ''}<dt>${PLACE[S.tier].fee}${S.day % 7 || !S.tier ? '' : ' và tiền nhà tuần này'}</dt><dd>-${k(c.rent)}</dd>${c.wage ? `<dt>Lương nhân viên</dt><dd>-${k(c.wage)}</dd>` : ''}${(c.chain || []).map((x, i) => `<dt>Chi nhánh ${BRANCH[i][0]}</dt><dd>${k(x)}</dd>`).join('')}${c.back ? `<dt>Trả nợ cô Sáu</dt><dd>-${k(c.back)}</dd>` : ''}</dl>${c.lend ? `<p class="ev">Két gần cạn, cô Sáu cho mượn ${k(c.lend)}. Có tiền rồi trả dần.</p>` : ''}${rot.length ? `<p class="note">Để qua đêm bị hư: ${rot.map(x => `${c.rot[x]} phần ${low(FOOD[x].n)}`).join(', ')}.</p>` : ''}${S.tier && S.day % 7 >= 5 ? `<p class="note">Ngày ${Math.ceil(S.day / 7) * 7} phải đóng tiền nhà ${k(PLACE[S.tier].week)}.</p>` : ''}${S.tier < 3 && canMove(S, S.tier + 1) && S.money >= PLACE[S.tier + 1].cost ? `<p class="ev calm">Đủ sức lên <b>${low(PLACE[S.tier + 1].n)}</b> rồi đó!</p>` : ''}<div class="duo">${btn('shop', 'Học món, sắm đồ', 'soft')}${btn('place', S.tier ? 'Mặt bằng, nhân viên' : 'Lên đời quán', 'soft')}</div><h3>Tối nay làm gì?</h3><div class="list">${Object.entries(NIGHT).filter(([, n]) => !(n.t > S.tier)).map(([i, n]) => `<button class="dish" data-a="night:${i}" aria-disabled="${S.money < n.c}"><b>${n.n}</b><span>${n.d}</span><em>${n.c ? k(n.c) : ''}</em></button>`).join('')}</div>`);
}
act1.night = i => { const S = game.S; S.money -= NIGHT[i].c; S.buff = i; nextDay(S); save(); night(0); morning() }; act1.evening = evening;
act1.shop = () => {
  const S = game.S; hud(); open(`<h2>Học món và sắm đồ</h2><p>Trong két có <b>${k(S.money)}</b>. Nhớ chừa tiền đi chợ.</p><div class="list">${Object.entries(DISH).filter(([d]) => !S.open.includes(d)).map(([d, D]) => `<button class="dish" data-a="learn:${d}" aria-disabled="${S.money < D.cost}"><b>${D.n}</b><span>Bán ${k(D.p)}. Cần ${D.need.map(i => low(FOOD[i].n)).join(', ')}</span><em>${k(D.cost)}</em></button>`).join('')}${Object.entries(UP).filter(([, U]) => U.street ? !S.tier : !(U.t > S.tier)).map(([u, U]) => { const n = S.up[u], c = U.c[n]; return `<button class="dish" data-a="buyUp:${u}" aria-disabled="${!c || S.money < c}"><b>${U.n} <small>${'●'.repeat(n)}${'○'.repeat(U.c.length - n)}</small></b><span>${U.d}</span><em>${c ? k(c) : 'Đủ rồi'}</em></button>` }).join('')}</div>${btn('evening', 'Xong', 'big')}`);
};
const keepY = f => { const y = sheet.querySelector('.card').scrollTop; f(); sheet.querySelector('.card').scrollTop = y };
act1.learn = d => { const S = game.S; S.money -= DISH[d].cost; S.open.push(d); if (S.menu.length < PLACE[S.tier].menu) S.menu.push(d); snd.play('win'); save(); keepY(act1.shop); if (S.open.length == 6 && !S.done) { S.done = 1; save(); open(`<h2>Đủ sáu món rồi!</h2><p>Từ một chảo cơm chiên, giờ bạn nấu được đủ món cho cả xóm.${S.tier < 3 ? ' Bước tiếp theo là mở thật nhiều quán.' : ''}</p>${btn('shop', 'Tuyệt vời', 'big')}`) } };
act1.buyUp = u => { const S = game.S; S.money -= UP[u].c[S.up[u]]; S.up[u]++; snd.play('coin'); save(); keepY(act1.shop) };

// Lên đời: mặt bằng, chi nhánh, nhân viên, bàn ghế nhựa
const needs = (S, cost, need) => { const f = v => `${Number.isInteger(v) ? v : (Math.floor(v * 10 + 1e-6) / 10).toFixed(1).replace('.', ',')}`; return `<ul class="need">${[['Tiền mặt', S.money, cost, S.money >= cost, 1], ...needList(S, need)].map(([n, h, w, ok, m]) => `<li class="${ok ? 'ok' : ''}"><span>${n}</span><b>${ok ? 'Đạt' : m ? `${k(h)} / ${k(w)}` : `${f(h)} / ${f(w)}`}</b></li>`).join('')}</ul>` };
act1.place = () => {
  const S = game.S, t = S.tier + 1, P = PLACE[t], b = S.tier == 3 && BRANCH[S.branch], row = (a, off, n, d, c, x = '') => `<button class="dish" data-a="${a}" aria-disabled="${!!off}" ${x}><b>${n}</b><span>${d}</span><em>${c}</em></button>`; hud();
  open(`<h2>${PLACE[S.tier].n}</h2><ol class="road">${PLACE.map((p, i) => `<li class="${i < S.tier ? 'did' : i == S.tier ? 'now' : ''}">${p.n.replace(' nhà hàng', '').replace('Gánh v', 'V').replace('Quán t', 'T')}</li>`).join('')}</ol><p>Trong két có <b>${k(S.money)}</b>.</p><div class="list">${P ? row('move', S.money < P.cost || !canMove(S, t), t == 3 ? `Mở chi nhánh ${BRANCH[0][0]}` : P.n, `${P.d}. Tiền nhà mỗi tuần ${k(P.week)}`, k(P.cost)) + needs(S, P.cost, P.need) : ''}${b ? row('branch', S.money < b[1] || !meets(S, b[2]), `Mở chi nhánh ${b[0]}`, 'Mỗi tối gửi lời về, sao càng cao lời càng nhiều', k(b[1])) + needs(S, b[1], b[2]) : ''}${S.tier ? '' : row('buySet:place', S.sets >= 5 || S.money < SET, `Bàn ghế nhựa <small>${'●'.repeat(S.sets)}${'○'.repeat(5 - S.sets)}</small>`, 'Mỗi bộ ngồi được 2 khách. Càng nhiều bàn, dọn càng lâu', S.sets >= 5 ? 'Đủ rồi' : k(SET))}</div>${S.tier == 3 ? `<p class="note">Đang có ${S.branch} chi nhánh: ${BRANCH.slice(0, S.branch).map(x => x[0]).join(', ')}.</p>` : ''}${S.tier ? `<h3>Nhân viên</h3><p class="note">Trả lương mỗi tối${wageOf(S) ? `, hiện hết ${k(wageOf(S))}` : ''}. Chạm để thuê hoặc cho nghỉ.</p><div class="list">${Object.entries(STAFF).filter(([, x]) => x.t <= S.tier).map(([i, x]) => row('staff:' + i, 0, x.n, x.d, k(x.w), `aria-pressed="${!!S.staff[i]}"`)).join('')}</div>` : '<p class="note">Thuê được nhà rồi mới mướn nhân viên được.</p>'}${btn('evening', 'Xong', 'big')}`);
};
act1.buySet = v => { const S = game.S; if (S.sets >= 5 || S.money < SET) return; S.money -= SET; S.sets++; snd.play('coin'); dress(); save(); hud(); v == 'place' ? keepY(act1.place) : keepY(morning) };
act1.staff = i => { const S = game.S; if (S.staff[i]) delete S.staff[i]; else S.staff[i] = 1; dress(); save(); keepY(act1.place) };
act1.move = () => { const S = game.S, t = S.tier + 1; if (!PLACE[t] || S.money < PLACE[t].cost || !canMove(S, t)) return; S.money -= PLACE[t].cost; S.tier = t; if (t == 3) S.branch = 1; S.raid = -1; dress(); save(); snd.play('win'); hud(); open(`<h2>${['', 'Có nhà rồi!', 'Khai trương nhà hàng!', 'Thành chuỗi rồi!'][t]}</h2><p>${['', 'Hết cảnh ôm bàn ghế chạy xe phường. Giờ bán được 3 món một ngày và thuê được người phụ.', 'Đèn chùm, cột vàng, khách ăn diện tới. Món nào cũng bán được giá hơn, và có bếp chính nấu thay bạn.', `Chi nhánh ${BRANCH[0][0]} đã mở cửa. Ai ngờ từ ba bộ bàn ghế nhựa mà nên.`][t]}</p>${btn('place', 'Tuyệt vời', 'big')}`) };
act1.branch = () => { const S = game.S, b = BRANCH[S.branch]; if (!b || S.money < b[1] || !meets(S, b[2])) return; S.money -= b[1]; S.branch++; save(); snd.play('win'); S.branch == BRANCH.length ? open(`<h2>Phủ khắp cả nước!</h2><p>Năm chi nhánh từ Chợ Lớn ra tới Hà Nội. Quán vỉa hè ngày nào giờ ai cũng biết tên.</p>${btn('place', 'Quá đã', 'big')}`) : keepY(act1.place) };

/* ---------- trình đơn và lưu game ---------- */
$('#menu').onclick = () => { if (!sheet.hidden) return; menu() };
function menu() { const S = game.S; open(`<h2>Quán Cơm Đầu Hẻm</h2><p>${PLACE[S.tier].n}, ngày ${S.day}. Đánh giá ${S.rate.toFixed(1).replace('.', ',')} sao. ${S.level > 20 ? 'Đã qua hết 20 màn sơ chế' : `Màn sơ chế ${S.level} trên 20`}.${S.debt ? ` Còn nợ cô Sáu ${k(S.debt)}.` : ''}</p>${btn('back', 'Chơi tiếp', 'big')}<div class="duo">${btn('opt:sfx', `Âm thanh: ${S.sfx ? 'bật' : 'tắt'}`, 'soft')}${btn('opt:music', `Nhạc: ${S.music ? 'bật' : 'tắt'}`, 'soft')}</div>${btn('saves', 'Lưu game', 'soft')}${btn('title', 'Về màn hình đầu', 'link')}`) }
act1.back = () => { close(); if (game.S.phase == 'sang') morning(); else if (game.S.phase == 'toi') evening(); else if (game.S.phase == 'soche' && !way) startPrep(); else if (game.S.phase == 'bep') hint() }; act1.opt = o => { game.S[o] = game.S[o] ? 0 : 1; snd.init(); snd.music(); snd.play('good'); save(); menu() };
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
    const need = needOf(S); h = ['Sạp rau', 'Sạp thịt cá'].map((n, i) => { const l = lack(i).length; return `<button data-stall="${i}" aria-pressed="${game.scene == i}">${n}${l ? `<i>${l}</i>` : ''}</button>` }).join('') + (S.staff.cho && lack(0).length + lack(1).length ? '<button data-auto="1">Nhờ anh Tư mua</button>' : '') + (last.length ? '<button data-undo="1">Trả lại</button>' : ''); t = 'Xách giỏ về'; off = lack(0).length + lack(1).length > 0;
    tags(stalls[game.scene]?.crates.map(c => { const i = c.userData.id, h = (S.stock[i] || 0) + (S.bag[i] || 0), n = need[i] || 0; return { o: c, p: [0, -.12, .95], cls: n > h ? 'need' : n ? 'ok' : '', html: `<b>${FOOD[i].n}</b>3 phần, ${k(S.price[i])}${n || h ? `<i>${n ? `${h}/${n}` : h}</i>` : ''}`, f: () => buy(c) } }));
  } else if (S.phase == 'soche' && way != 'match') { h = way && hand.items.length ? `<span class="mv">Món ${Math.min(hand.items.length, hand.i + 1)}/${hand.items.length}</span>${hand.on ? `<span>${mix.on ? 'Ướp ' + low(FOOD[inHand()].n) : FOOD[inHand()].n}</span><span>Còn ${hand.left}</span>` : ''}` : ''; go.hidden = !(way && hand.on); t = 'Để vậy, làm món kế'; tags() }
  else if (S.phase == 'soche') { h = `<span class="mv"><b>${prep.moves}</b> lượt</span>` + Object.keys(prep.goal).map(g => { const a = Math.min(prep.goal[g], prep.b?.got[g] || 0); return `<span class="${a >= prep.goal[g] ? 'ok' : ''}">${nameOf(g)} ${a}/${prep.goal[g]}</span>` }).join('') + (prep.knife > 0 && prep.on ? `<button data-knife="1" aria-pressed="${!!prep.cut}">Dao bén ×${prep.knife}</button>` : ''); go.hidden = true; tags() }
  else if (S.phase == 'bep' && game.scene == 4) { $('#heat').hidden = true; $('#pat').hidden = false; $('#pat').style.visibility = raid.on ? '' : 'hidden'; $('#pat').className = 'low'; go.hidden = true; h = raid.on ? '<span class="mv">Dọn hết trước khi xe tới!</span>' : ''; if (!raid.on) tags() }
  else if (S.phase == 'bep') { const s = stepOf(); const w = want(), ks = cook.flow.filter(Array.isArray); h = cook.base ? `<span class="mv">${BASE[cook.base].n}</span><span>Bước ${Math.max(1, Math.min(ks.length, cook.step + 1))}/${ks.length}</span>` : `<span>Khách ${Math.min(total(), S.at + 1)}/${total()}</span>${dish ? `<span>${DISH[dish].n}</span>${helper() ? '' : '<button data-recipe="1">Công thức</button>'}` : ''}${S.staff.bc ? `<button data-chef="1" aria-pressed="${!!S.auto}">Phong nấu: ${S.auto ? 'bật' : 'tắt'}</button>` : ''}`; t = cook.run ? s[0] : w && serving ? helper() ? 'Phụ bếp đang cho đồ vào' : learn() ? `Chạm tô ${low(inName(w))}` : 'Chạm tô cần cho vào' : 'Đợi chút nhé'; off = !cook.run; if (cook.run) $('#heat').style.background = s[1] == 'cham' ? '#c9f0d6' : `linear-gradient(90deg,#ffd84d ${cook.zone[0]}%,#38c274 ${cook.zone[0]}% ${cook.zone[1]}%,#4a2430 ${cook.zone[1]}%)`; tags(serving && w && !helper() ? cook.bowls.filter(b => !b.userData.used).map(b => ({ o: b, p: b.position.z < 2 ? [0, 1.15, 0] : [0, -.12, .8], cls: learn() && b.userData.id == w ? 'need' : '', html: `<b>${inName(b.userData.id)}</b>`, f: () => onBowl(b) })) : []) } else tags();
  if (info.innerHTML != h) info.innerHTML = h; go.textContent = t; go.setAttribute('aria-disabled', !!off); go.className = S.phase == 'soche' ? 'soft' : '';
}
$('#info').onclick = e => { const b = e.target.closest('button'); if (!b) return; snd.play('tap'); if (b.dataset.stall) { if (+b.dataset.stall != game.scene) { fly(+b.dataset.stall); hud() } } else if (b.dataset.undo) undoBuy(); else if (b.dataset.auto) autoBuy(); else if (b.dataset.recipe) act1.recipe(); else if (b.dataset.chef) { game.S.auto = game.S.auto ? 0 : 1; save(); hud() } else if (b.dataset.knife) { cutting = prep.cut = prep.cut ? 0 : 1; say(prep.cut ? 'Chạm ô muốn bổ bỏ' : tip(game.S.level)); hud() } };
go.addEventListener('pointerdown', e => { if (cook.run && game.S?.phase == 'bep') { e.preventDefault(); const s = stepOf()[1]; if (s == 'rot') cook.pour = 1; else if (s == 'cham') { if (tap()) onAct() } else onAct() } });
const drip = () => { if (cook.pour) { cook.pour = 0; if (cook.run && cook.pos > 3) onAct() } }; addEventListener('pointerup', drip); addEventListener('pointercancel', drip); addEventListener('blur', drip); go.oncontextmenu = e => e.preventDefault(); // chấm đúng lúc vừa chạm
go.onclick = e => { if (game.S?.phase == 'cho') { snd.play('tap'); leaveMarket() } else if (game.S?.phase == 'soche') skip(); else if (game.S?.phase == 'bep' && e.detail == 0 && cook.run) { const s = stepOf()[1]; if (s == 'rot') cook.pour ? drip() : cook.pour = 1; else if (s == 'cham') { if (tap()) onAct() } else onAct() } };
addEventListener('pagehide', save); document.addEventListener('visibilitychange', () => { if (document.hidden) save() });

window.TEST = { mix, mixAt, cutter, cutSpots, hand, spots, ringAt, skip, want, tap, stepOf, snd, raid, dress, R, game, cook, prep, clock, trySwap, cellPx, idling, onBowl, onAct, act1, stalls, buy, hud, resume, seat, get serving() { return serving }, set pat(v) { pat = v } };
play(); $('#load').remove(); title(); hash();
