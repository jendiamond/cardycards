// The rules for the Christmas list.
// One entry per person per year: {name, year, types, done:{card:{toSend,sent,received}}, address, note, groups, created}
import { FIRST } from './years.js';
import { groupsOf } from './groups.js';

export const KINDS = { card: 'Card', package: 'Package', present: 'Present' };

// Every type has the same three steps underneath (toSend, sent, received); only their names differ.
export const STEPS = {
  card: { toSend: 'Written', sent: 'Sent', received: 'Received' },
  package: { toSend: 'To Send', sent: 'Sent', received: 'Received' },
  present: { toSend: 'Bought', sent: 'Given', received: 'Received' },
};

// 2025 was filled in after the fact, so it leaves out the first step.
export const stepsFor = (kind, year) => Object.entries(STEPS[kind]).filter(([step]) => year > FIRST || step !== 'toSend');
export const typesOf = v => Object.keys(KINDS).filter(k => v.types.includes(k));
export const did = (v, kind, step) => !!v.done[kind]?.[step];
export const anyDid = (v, step) => typesOf(v).some(k => did(v, k, step));
export const allSent = v => typesOf(v).every(k => did(v, k, 'sent')); // finished once everything for them has gone out
export const withStep = (v, kind, step, on) => ({ ...v, done: { ...v.done, [kind]: { ...v.done[kind], [step]: on } } });

export const filtersFor = year => [
  ['all', 'All'],
  ...(year > FIRST ? [['todo', 'Still to send']] : []),
  ['waiting', 'Sent, nothing back'],
  ['owe', 'Received, not sent'],
];
export function passes(filter, v) {
  if (filter === 'todo') return !allSent(v);
  if (filter === 'waiting') return anyDid(v, 'sent') && !anyDid(v, 'received');
  if (filter === 'owe') return anyDid(v, 'received') && !anyDid(v, 'sent');
  return true;
}

// Everything that can be edited, as one string, to tell whether anything was changed.
export const fingerprint = v => JSON.stringify([
  [...groupsOf(v)].sort(), typesOf(v),
  Object.keys(KINDS).map(k => Object.keys(STEPS[k]).map(s => did(v, k, s))),
  v.name || '', v.address || '', v.note || '',
]);
