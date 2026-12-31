// Demo mode (pnpm demo): made-up people, and nothing is saved. Reloading starts over.
import { fullName } from '../lib/names.js';
import { LATEST, THIS_XMAS, THIS_BIRTHDAY_YEAR } from '../lib/years.js';

const xmas = (name, year, more = {}) => ({ name, year, types: ['card'], done: {}, address: '', note: '', groups: [], created: 1, ...more });
const born = (first, last, month, day, more = {}) => ({ list: 'birthday', name: fullName({ first, last }), first, last, month, day, address: '', note: '', groups: [], done: {}, created: 1, ...more });

const people = [
  xmas('Aunt Rose', THIS_XMAS, { groups: ['Family'], address: '12 Garden Lane\nSpringfield', types: ['card', 'present'], done: { card: { toSend: true } } }),
  xmas('Bill & Sue Hill', THIS_XMAS, { done: { card: { toSend: true, sent: true, received: true } }, note: 'Recipe: www.example.com/fudge' }),
  xmas('Carla Moon', THIS_XMAS, { groups: ['Co-workers'] }),
  xmas('Aunt Rose', LATEST - 2, { done: { card: { sent: true, received: true } } }),
  born('Rose', 'Hill', 1, 6, { born: THIS_BIRTHDAY_YEAR - 70, groups: ['Family'], address: '12 Garden Lane\nSpringfield' }),
  born('Carla', 'Moon', 1, 14, { groups: ['Co-workers'], facebook: 'https://www.facebook.com/example' }),
  born('Dan', 'Reed', 2, 5, { married: true, spouse: 'Ann', annMonth: 6, annDay: 12, annCard: true, done: { [THIS_BIRTHDAY_YEAR]: { toSend: true, sent: true } } }),
  born('Eve', 'Stone', 7, 0),
  born('Finn', 'West', 0, 0, { groups: ['Family'] }),
];

export async function open() {
  const db = new Map(people.map((p, i) => ['demo' + i, p]));
  const demo = { db, fail: false, sync: () => {} };
  window.demo = demo; // for automated checks
  let tell = () => {};
  const change = async fn => { if (!demo.fail) fn(); demo.sync(); if (demo.fail) throw new Error('demo failure'); }; // like Firebase, a failed save is taken back
  return {
    watchUser(onUser) { tell = onUser; tell(null); },
    login: async () => tell({ displayName: 'Demo Person' }),
    logout: async () => tell(null),
    cards(user, onChange) {
      demo.sync = () => onChange([...db], { fromCache: false, hasPendingWrites: false });
      demo.sync();
      return { stop() { demo.sync = () => {}; }, set: (id, v) => change(() => db.set(id, v)), remove: id => change(() => db.delete(id)) };
    },
  };
}
