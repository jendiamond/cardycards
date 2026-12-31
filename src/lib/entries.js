// Things that are the same for entries on either list.
import { KINDS } from './christmas.js';
import { fullName, splitName } from './names.js';

export const newId = () => 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
export const matches = (v, search) => [v.name, v.address, v.note, v.married && v.spouse].some(x => (x || '').toLowerCase().includes(search));

// Brings entries saved by older versions up to date when they are read. Nothing is written back.
export function upgrade(raw) {
  if (raw.list === 'birthday') {
    const names = fullName(raw) === raw.name ? { first: raw.first || '', last: raw.last || '' } : splitName(raw.name);
    return { ...raw, ...names, done: raw.done || {} };
  }
  // Before there was an address field, the address was kept in "note".
  const v = 'address' in raw ? raw : { ...raw, address: raw.note || '', note: '' };
  if (Array.isArray(v.types)) return { ...v, done: v.done || {} };
  // Entries used to have one type (kind) and one set of checks.
  const { kind, toSend, sent, received, ...rest } = v;
  const types = kind === 'both' ? ['card', 'package'] : [KINDS[kind] ? kind : 'card'];
  return { ...rest, types, done: Object.fromEntries(types.map(k => [k, { toSend: !!toSend, sent: !!sent, received: !!received }])) };
}
