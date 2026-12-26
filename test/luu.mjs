// node test/luu.mjs : mã lưu hỏng hoặc bị sửa không được làm hỏng game
import { fromCode, check } from '../js/save.js'; import { newState, planOrders, closeDay } from '../js/data.js'; import assert from 'node:assert';
const c = o => 'COM0.' + Buffer.from(JSON.stringify(o)).toString('base64url');
for (const t of ['abc', 'COM1.zzzz', 'COM0.####', c({ v: 2 }), c(null)]) await assert.rejects(async () => fromCode(t));
const x = await fromCode(c({ v: 1, day: '<img>', money: 1e99, menu: ['__proto__', 'pho'], open: ['constructor'], stock: { gao: 'x', tom: 3, la: 9 }, up: { chao: 99 }, buff: 'toString', phase: 'bep', log: { star: ['<b>'] } }));
assert.deepEqual([x.day, x.menu, x.open, x.stock, x.up.chao, x.buff, x.phase, x.log.star], [1, ['comchien'], ['comchien'], { tom: 3 }, 3, '', 'sang', [3]]); assert(Number.isInteger(x.money));
const s = newState(); s.up.bien = 3; planOrders(s); s.phase = 'bep'; s.stock = { gao: 4 }; const y = check(JSON.parse(JSON.stringify(s))); assert.deepEqual(y.orders, s.orders); s.phase = 'toi'; s.log.close = closeDay(s); assert.equal(check(s).phase, 'toi'); assert.equal(check({ v: 1 }).tier, 1); assert.equal(check(newState()).tier, 0); assert.deepEqual(check({ ...newState(), staff: { bc: 1 }, branch: 4 }).staff, {}); console.log('ma luu: dat');
