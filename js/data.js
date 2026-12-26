// Dữ liệu game: nguyên liệu, món, màn ghép 3, nâng cấp, sự kiện. Muốn chỉnh giá hay độ khó thì sửa ở đây.
// n: tên, u: một lần mua, c: giá gốc (nghìn đồng), mỗi lần mua được 3 phần
export const FOOD = {
  trung: { n: 'Trứng gà', u: '3 quả', c: 12, say: 'Trứng gà ta, mới nhặt sáng nay!' },
  hanh: { n: 'Hành lá', u: '1 bó', c: 6, say: 'Hành mới cắt, tặng thêm trái ớt nè' },
  cachua: { n: 'Cà chua', u: '3 trái', c: 10, say: 'Cà chín cây, ngọt lắm!' },
  rau: { n: 'Rau sống', u: '1 rổ', c: 8, say: 'Rau nhà trồng, giòn rụm luôn' },
  gia: { n: 'Giá đỗ', u: '1 bịch', c: 6, say: 'Giá mới ủ đêm qua, trắng phau' },
  thom: { n: 'Thơm', u: '1 trái', c: 15, say: 'Thơm này nấu canh chua là nhất' },
  gao: { n: 'Gạo', u: '1 túi', c: 9, say: 'Gạo mới, nấu cơm dẻo thơm' },
  bun: { n: 'Bún phở', u: '3 vắt', c: 9, say: 'Bún mới ra lò, còn ấm nè' },
  thit: { n: 'Thịt heo', u: '3 miếng', c: 33, say: 'Thịt ngon, ướp sả nướng là hết sẩy' },
  bo: { n: 'Thịt bò', u: '3 miếng', c: 42, say: 'Bò tươi, thái mỏng nhúng tái nha' },
  tom: { n: 'Tôm sú', u: '3 con', c: 30, say: 'Tôm còn nhảy tanh tách!' },
  ca: { n: 'Cá lóc', u: '3 khúc', c: 33, say: 'Cá đồng, thịt chắc lắm' },
};
export const STALLS = [['trung', 'hanh', 'cachua', 'rau', 'gia', 'thom'], ['gao', 'bun', 'thit', 'bo', 'tom', 'ca']];

// how: cách nấu (xem STEPS), cost: tiền học món, p: giá bán
export const DISH = {
  comchien: { n: 'Cơm chiên tôm', how: 'xao', need: ['gao', 'trung', 'tom', 'hanh'], p: 42, cost: 0, ask: 'Cho mình một đĩa cơm chiên tôm nha!', yum: 'Hạt cơm tơi, thơm mùi hành quá!' },
  comtam: { n: 'Cơm tấm sườn', how: 'nuong', need: ['gao', 'thit', 'trung', 'cachua'], p: 50, cost: 120, ask: 'Một cơm tấm sườn, nướng vàng giúp mình nhé!', yum: 'Sườn nướng thơm nức cả hẻm!' },
  buncha: { n: 'Bún chả', how: 'nuong', need: ['bun', 'thit', 'rau', 'hanh'], p: 54, cost: 180, ask: 'Cho mình tô bún chả, nhiều rau nha!', yum: 'Chả xém cạnh đúng ý mình luôn!' },
  pho: { n: 'Phở bò', how: 'nau', need: ['bun', 'bo', 'hanh', 'gia'], p: 62, cost: 260, ask: 'Trời này phải có tô phở bò nóng!', yum: 'Nước lèo ngọt quá, húp cạn luôn!' },
  banhxeo: { n: 'Bánh xèo', how: 'chien', need: ['gao', 'tom', 'gia', 'rau'], p: 62, cost: 340, ask: 'Mình thèm bánh xèo giòn rụm!', yum: 'Nghe tiếng giòn là biết ngon rồi!' },
  canhchua: { n: 'Canh chua cá', how: 'nau', need: ['ca', 'thom', 'cachua', 'gia'], p: 72, cost: 420, ask: 'Có canh chua cá lóc không ta?', yum: 'Chua ngọt vừa miệng, nhớ nhà ghê!' },
};

// Mỗi bước: chữ trên nút, kiểu kim (len: chạy một chiều, lac: qua lại), tốc độ, vùng xanh, lời nhắc
export const STEPS = {
  xao: [['Đảo chảo', 'len', 21, [48, 68], 'Chảo nóng rồi, tới vùng xanh thì đảo'], ['Múc ra đĩa', 'len', 17, [60, 80], 'Chờ cơm vàng rồi múc']],
  nuong: [['Trở mặt thịt', 'len', 19, [54, 74], 'Tới vùng xanh thì trở mặt'], ['Gắp ra', 'len', 23, [62, 82], 'Sắp chín rồi, canh cho khéo']],
  nau: [['Nêm nước mắm', 'lac', 62, [40, 62], 'Dừng kim ở vùng xanh cho vừa mặn'], ['Nêm đường', 'lac', 78, [52, 74], 'Thêm chút đường, coi chừng quá tay'], ['Chan ra tô', 'len', 24, [66, 86], 'Đợi nước sôi bùng lên rồi chan']],
  chien: [['Láng bột đều', 'lac', 68, [44, 66], 'Dừng kim đúng lúc để bột phủ đều'], ['Gập bánh', 'len', 21, [64, 82], 'Vỏ bánh giòn thì gập lại']],
};

// 20 màn: lượt đi, số loại, tổng cần ghép, vết bẩn, thùng gỗ, đồ đông đá
export const LEVELS = [
  [16, 5, 24, 0, 0, 0], [16, 5, 30, 0, 0, 0], [16, 5, 33, 0, 0, 0], [19, 5, 27, 4, 0, 0], [20, 5, 30, 5, 0, 0],
  [19, 6, 30, 0, 0, 0], [22, 6, 27, 5, 0, 0], [18, 5, 36, 0, 5, 0], [21, 6, 30, 0, 5, 0], [21, 5, 36, 6, 4, 0],
  [20, 6, 33, 0, 0, 6], [18, 5, 42, 0, 0, 8], [24, 6, 30, 6, 0, 5], [22, 6, 33, 0, 6, 4], [22, 5, 42, 7, 5, 4],
  [25, 6, 33, 7, 0, 5], [23, 6, 33, 5, 5, 0], [22, 5, 42, 8, 5, 6], [26, 6, 33, 8, 4, 4], [27, 6, 36, 9, 5, 5],
];
export const levelOf = i => LEVELS[i <= LEVELS.length ? i - 1 : 14 + (i * 7) % 6];

// Bốn chặng: mul nhân giá bán, base số khách, menu số món bán một ngày, day/week tiền mặt bằng
export const PLACE = [
  { n: 'Gánh vỉa hè', d: 'Một món, vài bộ bàn ghế nhựa. Coi chừng xe phường!', menu: 1, base: 4, mul: 1, day: 4, week: 0, fee: 'Than và nước đá' },
  { n: 'Quán thuê nhà', d: 'Hết lo bị đuổi. Bán 3 món một ngày, thuê được nhân viên', cost: 450, need: { open: 2, happy: 12 }, menu: 3, base: 5, mul: 1.1, day: 15, week: 90, fee: 'Điện nước' },
  { n: 'Nhà hàng', d: 'Bán 4 món, giá cao hơn, đông khách hơn, thuê được bếp chính', cost: 2200, need: { open: 4, happy: 90, rate: 4, level: 10 }, menu: 4, base: 7, mul: 1.35, day: 45, week: 260, fee: 'Điện nước' },
  { n: 'Chuỗi nhà hàng', d: 'Mỗi chi nhánh tự bán và gửi lời về mỗi tối', cost: 6000, need: { open: 6, happy: 200, rate: 4.3, level: 18, ups: 8 }, menu: 5, base: 8, mul: 1.5, day: 60, week: 340, fee: 'Điện nước' },
];
// Chi nhánh đầu mở cùng lúc lên chuỗi; càng về sau càng khó
export const BRANCH = [['Chợ Lớn', 6000], ['Cần Thơ', 7500, { happy: 280, rate: 4.4 }], ['Đà Lạt', 9500, { happy: 370, rate: 4.5, ups: 10 }], ['Đà Nẵng', 12000, { happy: 480, rate: 4.6, level: 30 }], ['Hà Nội', 15000, { happy: 600, rate: 4.7, level: 40, ups: 12 }]];
export const STAFF = {
  so: { n: 'Bé Na phụ sơ chế', d: 'Thêm 4 lượt mỗi màn ghép 3', w: 15, t: 1 },
  cho: { n: 'Anh Tư đi chợ', d: 'Bấm một cái là mua đủ đồ cần', w: 12, t: 1 },
  pv: { n: 'Hân phục vụ', d: 'Tiếp chuyện khách, khách chờ được lâu gấp rưỡi', w: 18, t: 1 },
  bep: { n: 'Út phụ bếp', d: 'Tự đổ sẵn nguyên liệu vào nồi', w: 22, t: 1 },
  bc: { n: 'Bếp chính Phong', d: 'Nấu thay bạn, bật tắt lúc nào cũng được', w: 55, t: 2 },
};
export const SET = 18, LOSS = { cart: 25, du: 15, bang: 10 }; // giá một bộ bàn ghế nhựa, tiền chuộc đồ nghề

export const UP = {
  bao: { n: 'Hội vỉa hè báo tin', d: 'Có thêm thời gian dọn khi xe phường tới', c: [40, 90, 160], street: 1 },
  chao: { n: 'Chảo gang', d: 'Vùng xanh khi nấu rộng hơn', c: [90, 190, 340] },
  dao: { n: 'Dao bén', d: 'Mỗi màn sơ chế được bổ bỏ thêm 1 ô', c: [60, 140, 260] },
  tu: { n: 'Tủ lạnh', d: 'Đồ thừa qua đêm ít hư hơn', c: [80, 180], t: 1 },
  ghe: { n: 'Quạt máy', d: 'Khách mát mẻ, chờ được lâu hơn', c: [70, 150, 280], t: 1 },
  bien: { n: 'Biển hiệu', d: 'Mỗi ngày thêm 1 khách', c: [110, 240, 420] },
};

export const EVENTS = [
  { id: 'mua', t: 'Mưa rả rích', d: 'Bớt 1 khách. Phở và canh chua bán thêm 12k', g: -1, up: { pho: 12, canhchua: 12 } },
  { id: 'hoi', t: 'Phường mở hội', d: 'Thêm 2 khách', g: 2 },
  { id: 'tom', t: 'Tàu cá về bến', d: 'Tôm và cá rẻ một phần ba', sale: { tom: .67, ca: .67 } },
  { id: 'nong', t: 'Nắng như đổ lửa', d: 'Khách mau sốt ruột. Bún chả và bánh xèo bán thêm 10k', pat: .8, up: { buncha: 10, banhxeo: 10 } },
  { id: 'thit', t: 'Heo tăng giá', d: 'Thịt heo đắt hơn. Cơm tấm và bún chả bán thêm 8k', sale: { thit: 1.35 }, up: { comtam: 8, buncha: 8 } },
  { id: 'rau', t: 'Rau được mùa', d: 'Cả sạp rau giảm giá', sale: { hanh: .7, cachua: .7, rau: .7, gia: .7, thom: .7 } },
];

export const NIGHT = {
  nghi: { n: 'Ngủ sớm', d: 'Mai tỉnh táo, kim chạy chậm lại', c: 0 },
  roi: { n: 'Phát tờ rơi', d: 'Mai thêm 2 khách', c: 12 },
  cho: { n: 'Phụ cô Sáu dọn sạp', d: 'Mai đi chợ được bớt 15%', c: 0 },
  tham: { n: 'Ghé thăm chi nhánh', d: 'Mai các chi nhánh lời gấp rưỡi', c: 0, t: 3 },
};

// vrm: file trong nguoi/, dye: màu áo, pic: tranh dự phòng trong img/
export const GUESTS = [
  { n: 'Linh', vrm: 'shino', pic: 'a1' }, { n: 'Khoa', vrm: 'nam', dye: '#9fd0ff', pic: 'a5' }, { n: 'My', vrm: 'rubin', pic: 'b3' }, { n: 'Phúc', vrm: 'fumi', pic: 'a11' }, { n: 'Mèo', vrm: 'nu', dye: '#ffc4d6', pic: 'b3' },
  { n: 'Thảo', vrm: 'dark', pic: 'a1' }, { n: 'Tí', vrm: 'nam', dye: '#ffe08a', pic: 'a11' }, { n: 'Ngân', vrm: 'nu', dye: '#c5f0c8', pic: 'a1' }, { n: 'Bin', vrm: 'nam', dye: '#ffb09c', pic: 'a5' },
];

const newLog = () => ({ in: 0, out: 0, tip: 0, fine: 0, star: [], pre: 0 });
export const newState = () => ({ v: 1, day: 1, phase: 'sang', money: 200, debt: 0, rate: 4, level: 1, open: ['comchien'], menu: ['comchien'], orders: [], at: 0, stock: {}, bag: {}, price: {}, tier: 0, sets: 3, raid: -1, staff: {}, auto: 1, branch: 0, up: { bao: 0, chao: 0, dao: 0, tu: 0, ghe: 0, bien: 0 }, ev: '', buff: '', fresh: 0, look: 0, happy: 0, log: newLog(), best: {}, done: 0, sfx: 1, music: 1 });

/* ---- các phép tính dùng chung, không đụng tới hình ---- */
export const evOf = s => EVENTS.find(e => e.id == s.ev);
export const guestsOf = s => Math.max(s.tier ? 3 : 1, Math.min(s.tier ? 10 : s.sets * 2, PLACE[s.tier].base + Math.min(2, Math.floor((s.day - 1) / 4)) + s.up.bien + (s.rate >= 4.6 ? 1 : 0) - (s.rate < 3 ? 1 : 0) + (evOf(s)?.g || 0) + (s.buff == 'roi' ? 2 : 0)));
export const priceOf = (s, d) => Math.round((DISH[d].p + (evOf(s)?.up?.[d] || 0)) * PLACE[s.tier].mul);
export const has = (s, d) => DISH[d].need.every(k => s.stock[k] > 0);
export function needOf(s) { const o = {}; for (const d of s.orders) for (const k of DISH[d].need) o[k] = (o[k] || 0) + 1; return o }
export function rollPrices(s, rnd = Math.random) { for (const k in FOOD) s.price[k] = Math.max(3, Math.round(FOOD[k].c * (.85 + rnd() * .35) * (evOf(s)?.sale?.[k] || 1) * (s.buff == 'cho' ? .85 : 1))) }
export function planOrders(s, rnd = Math.random) { const n = guestsOf(s); s.orders = Array.from({ length: n }, (_, i) => s.menu[i % s.menu.length]).map(d => [rnd(), d]).sort((a, b) => a[0] - b[0]).map(a => a[1]); s.at = 0; s.raid = !s.tier && n > 1 && (s.day == 2 || s.day > 2 && rnd() < .42) ? 1 + Math.floor(rnd() * (n - 1)) : -1 }
// q: tay nghề 0..1, p: kiên nhẫn còn lại 0..1
export function payFor(s, d, q, p) { const base = priceOf(s, d), star = Math.max(1, Math.min(5, Math.round(1 + 4 * (q * .85 + .15 * Math.min(1, p * 2.5))))), pay = Math.round(base * (.4 + .6 * q)), tip = star >= 5 ? Math.round(base * (.08 + .04 * s.fresh)) : 0; return { star, pay, tip } }
export const rentOf = s => PLACE[s.tier].day + (s.day % 7 == 0 ? PLACE[s.tier].week : 0);
export const wageOf = s => Object.keys(STAFF).reduce((a, i) => a + (s.staff[i] ? STAFF[i].w : 0), 0);
// Điều kiện lên bậc: [chữ, đang có, cần, đạt chưa]
const NEED = { open: ['Biết nấu món', s => s.open.length], happy: ['Khách khen 4 sao trở lên', s => s.happy], rate: ['Sao của quán', s => s.rate], level: ['Qua màn ghép 3', s => s.level - 1], ups: ['Lần nâng cấp đồ bếp', s => Object.entries(s.up).reduce((a, [i, n]) => a + (UP[i].street ? 0 : n), 0)] };
export const needList = (s, need = {}) => Object.entries(need).map(([i, n]) => { const have = NEED[i][1](s); return [NEED[i][0], have, n, have >= n - 1e-9] });
export const meets = (s, need) => needList(s, need).every(x => x[3]);
export const canMove = (s, t) => meets(s, PLACE[t].need);
// Giây dọn hàng trước khi xe phường tới
export const raidTime = s => 6 + s.sets * .9 + s.up.bao * 2 - Math.min(1.5, s.day * .06);
// Xe phường tịch thu: mất bộ bàn ghế, phạt, chuộc đồ nghề
export function confiscate(s, sets, tools) { const fine = sets || tools.length ? 20 + sets * 8 + tools.reduce((a, t) => a + LOSS[t], 0) : 0; s.sets = Math.max(0, s.sets - sets); s.money -= fine; s.log.fine += fine; s.raid = -1; s.orders = s.orders.slice(0, s.at + Math.min(s.orders.length - s.at, s.sets * 2)); return fine }
export function closeDay(s, rnd = Math.random) { // trả tiền nhà, đồ thừa hư bớt
  const rent = rentOf(s), wage = wageOf(s), rot = {}, chain = Array.from({ length: s.branch }, () => Math.round((130 + rnd() * 130) * s.rate / 4.5 * (s.buff == 'tham' ? 1.5 : 1))); s.money += chain.reduce((a, b) => a + b, 0) - rent - wage; for (const k in s.stock) { if (k == 'gao') continue; const keep = Math.floor(s.stock[k] * [.5, .75, 1][s.up.tu]); if (keep < s.stock[k]) rot[k] = s.stock[k] - keep; s.stock[k] = keep }
  let back = 0, lend = 0; if (s.debt > 0 && s.money > 160) { back = Math.min(s.debt, s.money - 160, 60); s.debt -= back; s.money -= back } if (s.money < 110) { lend = 150 - s.money; s.debt += lend; s.money += lend } return { rent, wage, chain, rot, back, lend };
}
export function nextDay(s, rnd = Math.random) { s.day++; s.phase = 'sang'; s.ev = s.day > 2 && rnd() < .55 ? EVENTS[Math.floor(rnd() * EVENTS.length)].id : ''; s.log = newLog(); s.bag = {}; s.orders = []; s.at = 0; s.fresh = 0; rollPrices(s, rnd) }
// Mục tiêu ghép 3 lấy từ những món vừa mua nhiều nhất
export function prepPlan(s) {
  const [moves, nk, total, dirt, wood, ice] = levelOf(s.level), ks = Object.keys(s.bag).filter(k => s.bag[k] > 0).sort((a, b) => s.bag[b] - s.bag[a]).slice(0, 4), each = Math.round(total / Math.max(3, ks.length)), goal = Object.fromEntries(ks.map(k => [k, each]));
  const look = { trung: 1, gao: 1, bun: 1, gia: 1, hanh: 2, rau: 2, cachua: 3, bo: 3, tom: 4, thom: 5, thit: 6, ca: 7 }, kinds = [...ks]; // tránh hai viên giống màu nhau
  for (const strict of [1, 0]) for (const k of ['tom', 'hanh', 'cachua', 'ca', 'trung', 'thom', 'thit', 'rau', 'gao']) if (kinds.length < nk && !kinds.includes(k) && !(strict && kinds.some(x => look[x] == look[k]))) kinds.push(k);
  if (dirt) goal.dirt = dirt; if (wood) goal.wood = wood; return { moves, kinds, goal, dirt, wood, ice };
}
