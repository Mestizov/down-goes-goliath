import {SLOTS, isGear, fresh} from '../data/gear.js';
// Everything he ever found, and what he has on. It is kept on this device, and by a page on claude.ai that may keep data (it declares `db`) there too, like the runs (runs.js):
// one document for each piece, gear/<id>, and gear/worn. The two are put together piece by piece, so nothing that was found is lost; what was put on last counts.
// Whatever is read back may be old or broken.
const KEY = 'goliath.gear', MOST = 1000, plain = v => JSON.parse(JSON.stringify(v)); let items = new Map(), worn = {}, at = 0, cloud = null, line = Promise.resolve();
const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; } };
function join(d) { if (!d || typeof d !== 'object') return; for (const it of Array.isArray(d.items) ? d.items : []) if (isGear(it) && !items.has(it.id)) items.set(it.id, fresh(it)); if (d.at > at && d.worn && typeof d.worn === 'object') { at = d.at; worn = {...d.worn}; } }
function save() { join(read()); /* another tab may have found something */ try { localStorage.setItem(KEY, JSON.stringify({items: [...items.values()], worn, at})); } catch (e) { console.warn('This gear could not be kept on this device:', e); } }
const send = (id, d) => line = line.then(() => cloud?.doc('gear/' + id).set(plain(d))).catch(e => console.warn('This gear stays on this device only:', e?.code || e));
export const pieces = () => [...items.values()];
export const wearing = () => Object.fromEntries(SLOTS.map(s => [s, items.get(worn[s])]).filter(([s, it]) => it?.slot === s));
export const had = once => pieces().some(it => it.once === once);          // found already, the last time he went on from this door (src/sim/gear.js)
export const named = () => pieces().map(it => it.named).filter(Boolean);
export function add(it) { it.id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`; items.set(it.id, it); save(); return send(it.id, it); }
export function put(slot, id) { join(read()); worn = {...worn, [slot]: id || null}; at = Math.max(Date.now(), at + 1); save(); return send('worn', {worn, at}); }
export async function open(onNews) {
  join(read()); try {
    const db = await globalThis.claude?.use?.('db'); if (!db) return; const got = await db.collection('gear').limit(MOST).get(), there = new Set(got.docs.map(d => d.id)), before = at; cloud = db;
    for (const d of got.docs) { const v = plain(d.data()); join(d.id === 'worn' ? v : {items: [v]}); } save(); onNews?.(); for (const it of pieces()) if (!there.has(it.id)) send(it.id, it); if (at && at === before) send('worn', {worn, at}); await line;
  } catch (e) { console.warn('Gear is kept on this device only:', e?.code || e); }
}
