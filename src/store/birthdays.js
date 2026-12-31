// The birthday list: who is on it, and everything you can do to them.
import { computed, shallowReactive, watch } from 'vue';
import { B_STEPS, MONTHS, NONE, ageIn, anniversaryIn, bornFrom, bDid, bFingerprint, byDate, birthdayText, cardsFor, monthOf, withCheck } from '../lib/birthdays.js';
import { groupsOf, inGroup } from '../lib/groups.js';
import { matches, newId } from '../lib/entries.js';
import { byLast, fullName, sameText, splitName } from '../lib/names.js';
import { fbLink } from '../lib/links.js';
import { items, put, remove, session } from './cards.js';
import { bDirty, bDraft, bPicked, focusOn, leaveEdit, newBirthday, today, view } from './view.js';
import { hideToast, showToast } from './toast.js';

export const birthdays = computed(() => [...items.entries()].filter(([, v]) => v.list === 'birthday')
  .sort(([, a], [, b]) => (view.bSort === 'last' ? byLast(a, b) : byDate(a, b))));
export const inView = computed(() => (view.group ? birthdays.value.filter(([, v]) => inGroup(v, view.group)) : birthdays.value)); // the group being looked at
export const someMissing = computed(() => birthdays.value.some(([, v]) => !v.month));

export const search = computed(() => view.bq.trim().toLowerCase());
// A month's page has everyone with a birthday in it, and everyone who gets an anniversary card in it.
const onPage = (v, month) => monthOf(v) === month || anniversaryIn(v, month);
// The front page shows only simple numbered lists; each person's details are on the month pages and in search results.
export const front = computed(() => !view.bMonth && !search.value);
export const detailed = computed(() => birthdays.value.filter(([id, v]) => bDraft.value?.id === id || bDraft.value?.after === id
  || !front.value && (!view.group || inGroup(v, view.group)) && (!view.bMonth || onPage(v, view.bMonth)) && (!search.value || matches(v, search.value))));

export const bTally = computed(() => {
  const all = birthdays.value.map(([, v]) => v), cards = cardsFor(all), y = view.bYear, now = today.value;
  const m = view.bMonth && view.bMonth !== NONE ? view.bMonth : y > now.getFullYear() ? 1 : now.getMonth() + 1;
  return [[all.length, 'people on the list'],
    [cards.filter(v => v.month === m && !bDid(v, 'sent', y)).length, `still to send in ${MONTHS[m - 1]}`],
    [cards.filter(v => bDid(v, 'sent', y)).length, `sent in ${y}`]];
});

watch(() => birthdays.value.length && !someMissing.value && view.bMonth === NONE, done => { if (done) view.bMonth = 0; }); // every birthday is filled in
watch(() => view.bSort, sort => { try { localStorage.setItem('bSort', sort); } catch { /* private browsing: just not remembered */ } });

const isListed = (name, exceptId) => birthdays.value.some(([id, v]) => id !== exceptId && sameText(v.name, name));

export function chooseMonth(m) { if (leaveEdit()) view.bMonth = m; }

// People on a Christmas list who aren't on the birthday list yet, suggested while typing a name.
export const suggestions = computed(() => {
  const have = new Set(birthdays.value.map(([, v]) => v.name.toLowerCase()));
  return [...new Set([...items.values()].filter(v => v.list !== 'birthday' && !have.has(v.name.toLowerCase())).map(v => v.name))].sort();
});
// Someone from a Christmas list: fill in both names and their latest address.
export function fillFromChristmas() {
  const name = fullName(newBirthday);
  if (!name) return;
  const same = [...items.values()].filter(v => v.list !== 'birthday' && sameText(v.name, name)).sort((a, b) => b.year - a.year);
  if (!same.length) return;
  if (!newBirthday.last.trim()) Object.assign(newBirthday, splitName(same[0].name));
  const known = same.find(v => v.address);
  if (known && !newBirthday.address.trim()) newBirthday.address = known.address;
}

export async function addBirthday() {
  const name = fullName(newBirthday);
  if (!name) return showToast('Please enter a name.');
  if (isListed(name)) return showToast(`${name} is already on the birthday list.`);
  const typed = { first: newBirthday.first.trim(), last: newBirthday.last.trim(), address: newBirthday.address.trim(), day: newBirthday.day };
  const { month } = newBirthday;
  Object.assign(newBirthday, { first: '', last: '', address: '', day: 0 });
  if (view.bMonth) view.bMonth = month; // so the new person is in view
  const saved = await put(newId(), { list: 'birthday', name, ...typed, month, note: '', groups: view.group ? [view.group] : [], done: {}, created: Date.now() });
  if (saved) showToast(`Added ${name} to ${MONTHS[month - 1]}.`);
  else if (!fullName(newBirthday) && !newBirthday.address) Object.assign(newBirthday, typed); // keep what was typed
}

// Saves a birthday chosen beside the name of someone who didn't have one.
export async function setBirthday(id) {
  if (!leaveEdit()) return;
  const v = items.get(id), p = bPicked.get(id);
  if (!v) return;
  if (!p?.month) { showToast(`Choose a month for ${v.name} first.`); return focusOn(`[id="sm-${CSS.escape(id)}"]`); }
  const boxes = [...document.querySelectorAll('[id^="sm-"]')], next = boxes[boxes.findIndex(b => b.id === 'sm-' + id) + 1];
  bPicked.delete(id);
  const saving = put(id, { ...v, month: p.month, day: p.day });
  if (next) focusOn(`[id="${CSS.escape(next.id)}"]`); // straight on to the next person
  if (await saving) showToast(`Saved ${v.name}: ${birthdayText(p)}.`, () => put(id, v));
  else bPicked.set(id, p);
}

export function bCheck(id, step, field = 'done') {
  const before = items.get(id), label = B_STEPS[step], y = view.bYear;
  if (bDid(before, step, y, field)) return showToast(`“${label}” is already checked for ${before.name}. To uncheck it, use Edit.`);
  let v = withCheck(before, step, true, y, field);
  if (step === 'sent') v = withCheck(v, 'toSend', true, y, field);
  showToast(`Checked “${label}” for ${before.name}${field === 'annDone' ? '’s anniversary' : ''}.`, () => put(id, before));
  put(id, v);
}

function edit(person) {
  hideToast();
  const entry = { ...person, age: ageIn(person, view.bYear) || '' };
  bDraft.value = shallowReactive({ ...entry, start: bFingerprint(entry, view.bYear) });
}
export function startBirthdayEdit(id) {
  if (!leaveEdit()) return;
  const v = items.get(id);
  if (v) edit({ ...v, id, was: v.name });
}
export function duplicate(after) { // nothing is added until Save
  if (!leaveEdit()) return;
  const o = items.get(after);
  if (o) edit({ list: 'birthday', name: o.name, first: o.first, last: o.last, month: 0, day: 0, address: o.address || '', note: '', groups: [...groupsOf(o)],
    done: {}, created: Date.now(), id: newId(), isNew: true, after, was: `the copy of ${o.name}` });
}
function endAt(id) {
  bDraft.value = null;
  focusOn(`[data-be="${CSS.escape(id)}"]`);
}
export const cancelBirthdayEdit = () => endAt(bDraft.value.after || bDraft.value.id);
export async function saveBirthday() {
  const kept = bDraft.value, name = fullName(kept);
  if (!name) { showToast('Please enter a name.'); return focusOn('#beName'); }
  if (isListed(name, kept.id)) {
    showToast(kept.isNew ? `${name} is already on the list. Change the name for this copy.` : `${name} is already on the birthday list.`);
    return focusOn('#beName');
  }
  const facebook = fbLink(kept.facebook);
  if ((kept.facebook || '').trim() && !facebook) { showToast('That doesn’t look like a Facebook address. It should look like facebook.com/their.name.'); return focusOn('#beFb'); }
  const born = bornFrom(kept.age, view.bYear);
  if (born === null) { showToast('Please enter the age as a number, such as 40.'); return focusOn('#beAge'); }
  if (!bDirty()) return endAt(kept.id);
  const { id, start, was, isNew, after, age, ...v } = { ...kept, name, born, first: kept.first.trim(), last: kept.last.trim(), facebook, address: (kept.address || '').trim(), note: (kept.note || '').trim() };
  if (!v.month) v.day = 0;
  if (v.married) Object.assign(v, { spouse: (v.spouse || '').trim(), annDay: v.annMonth ? v.annDay || 0 : 0 });
  if (view.bMonth && view.bMonth !== NONE && !onPage(v, view.bMonth)) view.bMonth = monthOf(v); // follow the person to their new month
  const saving = put(id, v);
  endAt(id);
  if (await saving) showToast(isNew ? `Added ${name}.` : `Saved ${name}.`);
  else if (!bDraft.value && session.loggedIn) bDraft.value = kept; // keep what was typed
}
export function deleteBirthday() {
  const { id } = bDraft.value, v = items.get(id);
  bDraft.value = null;
  if (!v) return;
  showToast(`Deleted ${v.name} from birthdays.`, () => put(id, v));
  remove(id);
}
