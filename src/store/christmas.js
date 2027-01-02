// The Christmas list: who is on it, and everything you can do to them.
import { computed, shallowReactive, watch } from 'vue';
import { FIRST } from '../lib/years.js';
import { KINDS, STEPS, allSent, anyDid, did, filtersFor, fingerprint, passes, typesOf, withStep } from '../lib/christmas.js';
import { groupsOf, inGroup } from '../lib/groups.js';
import { matches, newId } from '../lib/entries.js';
import { byName, sameText } from '../lib/names.js';
import { items, put, putAll, remove, session } from './cards.js';
import { dirty, draft, focusOn, leaveEdit, newXmas, view } from './view.js';
import { hideToast, showToast } from './toast.js';

// Alphabetical; from 2026 on, cards already sent go below the ones still to send.
export const rowsFor = y => [...items.entries()].filter(([, v]) => v.list !== 'birthday' && v.year === y)
  .sort(([, a], [, b]) => (y > FIRST ? allSent(a) - allSent(b) : 0) || byName(a, b));
export const rows = computed(() => rowsFor(view.year));
export const lastYear = computed(() => rowsFor(view.year - 1));

export const visible = computed(() => {
  const s = view.q.trim().toLowerCase();
  return rows.value.filter(([id, v]) => draft.value?.id === id
    || (!s || matches(v, s)) && (!view.group || inGroup(v, view.group)) && passes(view.filter, v));
});
export const tally = computed(() => {
  const all = rows.value.map(([, v]) => v), sent = all.filter(allSent).length;
  return [[all.length, 'people on the list'], ...(view.year > FIRST ? [[all.length - sent, 'still to send']] : []),
    [sent, 'sent'], [all.filter(v => anyDid(v, 'received')).length, 'received']];
});
export const received = computed(() => rows.value.map(([, v]) => v).filter(v => anyDid(v, 'received')).sort(byName));

watch(() => view.year, y => { if (!filtersFor(y).some(([f]) => f === view.filter)) view.filter = 'all'; });

const isListed = (name, y, exceptId) => rowsFor(y).some(([id, v]) => id !== exceptId && sameText(v.name, name));

export async function addPerson() {
  const name = newXmas.name.trim(), address = newXmas.address.trim();
  if (!name) { if (address) showToast('Please enter a name too.'); return; }
  if (isListed(name, view.year)) return showToast(`${name} is already on the ${view.year} list.`);
  Object.assign(newXmas, { name: '', address: '' });
  const saved = await put(newId(), { name, year: view.year, types: ['card'], done: {}, address, note: '', groups: view.group ? [view.group] : [], created: Date.now() });
  if (!saved && !newXmas.name && !newXmas.address) Object.assign(newXmas, { name, address }); // keep what was typed
}

export async function copyLastYear() {
  if (!leaveEdit()) return;
  const to = view.year, from = to - 1;
  const add = rowsFor(from).filter(([, v]) => !isListed(v.name, to))
    .map(([, v]) => [newId(), { name: v.name, year: to, types: typesOf(v), done: {}, address: v.address || '', note: '', groups: [...groupsOf(v)], created: Date.now() }]);
  if (!add.length) return showToast(`Everyone from ${from} is already on the ${to} list.`);
  const failed = await putAll(add);
  showToast(failed ? `Could not add ${failed} of ${add.length} names from ${from}. Please try again.` : `Added ${add.length} ${add.length === 1 ? 'name' : 'names'} from ${from}.`);
}

// One tap checks; unchecking goes through Edit so a stray tap can't erase it.
let movedAt = 0;
export function check(id, kind, step) {
  if (Date.now() - movedAt < 700) return; // rows just shifted: ignore a double tap that would land on the next person
  const before = items.get(id), label = STEPS[kind][step], what = `${before.name} (${KINDS[kind]})`;
  if (did(before, kind, step)) return showToast(`“${label}” is already checked for ${what}. To uncheck it, use Edit.`);
  let v = withStep(before, kind, step, true);
  if (step === 'sent') { // a card that was sent was also addressed and written
    for (const earlier of ['addressed', 'toSend']) if (STEPS[kind][earlier]) v = withStep(v, kind, earlier, true);
    movedAt = Date.now();
  }
  showToast(`Checked “${label}” for ${what}.`, () => put(id, before));
  put(id, v);
}

export function startEdit(id) {
  if (!leaveEdit()) return;
  const v = items.get(id);
  if (!v) return;
  hideToast();
  draft.value = shallowReactive({ ...v, id, was: v.name, start: fingerprint(v) });
}
export function endEdit() {
  const { id } = draft.value;
  draft.value = null;
  focusOn(`[data-e="${CSS.escape(id)}"]`);
}
export async function saveEdit() {
  const kept = draft.value, name = kept.name.trim();
  if (!name) { showToast('Please enter a name.'); return focusOn('#edName'); }
  if (isListed(name, kept.year, kept.id)) { showToast(`${name} is already on the ${kept.year} list.`); return focusOn('#edName'); }
  if (!typesOf(kept).length) { showToast('Choose at least one type: Card, Package or Present.'); return focusOn('#ed-card'); }
  if (!dirty()) return endEdit();
  const { id, start, was, ...v } = { ...kept, name, address: (kept.address || '').trim(), note: (kept.note || '').trim() };
  const saving = put(id, v);
  endEdit();
  if (await saving) showToast(`Saved ${name}.`);
  else if (!draft.value && session.loggedIn) { view.year = kept.year; draft.value = kept; } // keep what was typed
}
export function deletePerson() {
  const { id } = draft.value, v = items.get(id);
  draft.value = null;
  if (!v) return;
  showToast(`Deleted ${v.name}.`, () => put(id, v));
  remove(id);
}
