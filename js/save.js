// Lưu game: tự lưu trên máy, mã lưu và link để chơi tiếp ở máy khác.
import { DISH, FOOD, UP, EVENTS, NIGHT, newState } from './data.js';
const KEY = 'quan-com-dau-hem', OLD = KEY + '-truoc';
const get = k => { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } }, put = (k, s) => { try { localStorage.setItem(k, JSON.stringify(s)); return true } catch { return false } };
export const store = s => { s.ts = Date.now(); return put(KEY, s) }, stash = s => s && put(OLD, s);
export const load = () => { const s = get(KEY); try { return s && check(s) } catch { return null } }, older = () => { const s = get(OLD); try { return s && check(s) } catch { return null } };
export const onWeb = () => /^https?:$/.test(location.protocol) && !window.claude && !/claude/.test(location.hostname);
const b64 = u => { let s = ''; for (const c of u) s += String.fromCharCode(c); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') }, unb64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const pipe = async (u, t) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(t)).arrayBuffer());
export async function toCode(s) { const u = new TextEncoder().encode(JSON.stringify(s)); return window.CompressionStream ? 'COM1.' + b64(await pipe(u, new CompressionStream('deflate'))) : 'COM0.' + b64(u) }
export async function fromCode(t) { const m = /COM([01])\.([\w-]+)/.exec(t.replace(/\s+/g, '')); if (!m || m[2].length > 1e5) throw 0; let u = unb64(m[2]); if (m[1] == '1') u = await pipe(u, new DecompressionStream('deflate')); return check(JSON.parse(new TextDecoder().decode(u))) }
// Mã có thể do người khác gửi: chỉ nhận đúng các mục đã biết, ép về số trong khoảng cho phép
export function check(s) {
  if (s?.v !== 1) throw 0; const n = newState(), num = (v, a, b, d) => Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : d, int = (...a) => Math.round(num(...a)), dishes = a => Array.isArray(a) ? a.filter(d => typeof d == 'string' && Object.hasOwn(DISH, d)).slice(0, 12) : [], bag = (o, m = 99) => Object.fromEntries(Object.keys(FOOD).filter(k => o?.[k] > 0).map(k => [k, int(o[k], 0, m, 0)]));
  n.day = int(s.day, 1, 9999, 1); n.phase = ['sang', 'cho', 'soche', 'bep', 'toi'].includes(s.phase) ? s.phase : 'sang'; n.money = int(s.money, -999, 9999999, 200); n.debt = int(s.debt, 0, 99999, 0); n.rate = num(s.rate, 1, 5, 4); n.level = int(s.level, 1, 9999, 1); n.look = int(s.look, 0, 1e6, 0);
  n.open = [...new Set(['comchien', ...dishes(s.open)])]; n.menu = [...new Set(dishes(s.menu))].filter(d => n.open.includes(d)).slice(0, 3); if (!n.menu.length) n.menu = ['comchien']; n.orders = dishes(s.orders); n.at = int(s.at, 0, 12, 0); n.stock = bag(s.stock); n.bag = bag(s.bag);
  for (const k in FOOD) n.price[k] = int(s.price?.[k], 1, 999, FOOD[k].c); for (const k in UP) n.up[k] = int(s.up?.[k], 0, UP[k].c.length, 0); n.ev = EVENTS.some(e => e.id == s.ev) ? s.ev : ''; n.buff = typeof s.buff == 'string' && Object.hasOwn(NIGHT, s.buff) ? s.buff : ''; n.fresh = int(s.fresh, 0, 3, 0); n.done = s.done ? 1 : 0; n.sfx = s.sfx === 0 ? 0 : 1; n.music = s.music === 0 ? 0 : 1; n.ts = int(s.ts, 0, 9e15, 0);
  const l = s.log || {}; n.log = { in: int(l.in, 0, 1e6, 0), out: int(l.out, 0, 1e6, 0), tip: int(l.tip, 0, 1e6, 0), pre: int(l.pre, 0, 1, 0), star: Array.isArray(l.star) ? l.star.slice(0, 12).map(x => int(x, 1, 5, 3)) : [] }; if (l.close) n.log.close = { rent: int(l.close.rent, 0, 999, 0), rot: bag(l.close.rot), back: int(l.close.back, 0, 999, 0), lend: int(l.close.lend, 0, 9999, 0) };
  for (let i = 1; i <= 20; i++) if (s.best?.[i]) n.best[i] = int(s.best[i], 0, 3, 0); if (n.phase == 'bep' && !n.orders.length || n.phase == 'toi' && !n.log.close) n.phase = 'sang'; return n;
}
