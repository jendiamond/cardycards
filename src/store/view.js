// What is on screen: which list and year, the search, and anything being typed or edited.
import { nextTick, reactive, ref, shallowReactive, shallowRef, watch } from 'vue';
import { YEARS, B_FIRST, THIS_XMAS, THIS_BIRTHDAY_YEAR } from '../lib/years.js';
import { fingerprint } from '../lib/christmas.js';
import { bFingerprint, birthdayHash, monthInHash } from '../lib/birthdays.js';
import { showToast } from './toast.js';

// The address remembers what is open: #y2026 for Christmas, #birthdays-2027 for birthdays, #birthdays-2027-january for one month.
const isBirthdayHash = () => location.hash.startsWith('#birthdays');
const yearFromHash = () => { const y = +location.hash.slice(2); return YEARS.includes(y) ? y : THIS_XMAS; };
const bYearFromHash = fallback => { const y = +location.hash.split('-')[1]; return YEARS.includes(y) && y >= B_FIRST ? y : fallback; };
const saveHash = () => history.replaceState(null, '', view.bday ? birthdayHash(view.bYear, view.bMonth) : '#y' + view.year);

const savedSort = () => { try { return localStorage.getItem('bSort') === 'last' ? 'last' : 'date'; } catch { return 'date'; } };

export const view = reactive({
  bday: isBirthdayHash(),                    // is the birthday list showing?
  year: yearFromHash(),                      // the Christmas year
  bYear: bYearFromHash(THIS_BIRTHDAY_YEAR),  // the birthday year
  group: '',                                 // the group being viewed, on either list
  filter: 'all', q: '',                      // Christmas filter and search
  bMonth: isBirthdayHash() ? monthInHash(location.hash) : 0, bq: '', bSort: savedSort(),     // birthday month (0 = all), search and sort
});

watch(() => [view.bday, view.year, view.bYear, view.bMonth], saveHash);

// Names typed into the Add forms but not added yet. Kept here so switching lists doesn't lose them.
const today0 = new Date();
export const newXmas = reactive({ name: '', address: '' });
export const newBirthday = reactive({ first: '', last: '', month: today0.getMonth() + 1, day: 0, address: '' });

// The entry being edited: {id, start, was, ...fields}. Nothing is saved until Save.
export const draft = shallowRef(null);
export const bDraft = shallowRef(null);
export const picking = shallowRef(null);          // the group whose people are being chosen: {name}, '' = a new one
export const bPicked = shallowReactive(new Map()); // id -> {month, day} chosen beside a name but not saved yet

export const today = ref(new Date()); // refreshed when you come back to the page, so "This week" stays right
window.addEventListener('focus', () => { today.value = new Date(); });

export async function focusOn(selector, select = false) {
  await nextTick();
  const el = document.querySelector(selector);
  el?.focus();
  if (select) el?.select();
}

export const dirty = () => !!draft.value && fingerprint(draft.value) !== draft.value.start;
export const bDirty = () => !!bDraft.value && bFingerprint(bDraft.value, view.bYear) !== bDraft.value.start;

// True when it is safe to move on; otherwise says what still needs saving.
export function leaveEdit() {
  if (bDirty()) { showToast(`Save or cancel your changes to ${bDraft.value.was} first.`); focusOn('#beName'); return false; }
  if (picking.value) { showToast('Save or cancel your group first.'); document.querySelector('#picker')?.scrollIntoView({ block: 'nearest' }); return false; }
  if (dirty()) { showToast(`Save or cancel your changes to ${draft.value.was} first.`); focusOn('#edName'); return false; }
  draft.value = bDraft.value = null;
  return true;
}
window.addEventListener('beforeunload', e => { if (dirty() || bDirty() || picking.value) e.preventDefault(); });

export function switchList() {
  if (!leaveEdit()) return;
  view.bday = !view.bday;
  view.group = '';
}
export function chooseYear(y) {
  if (!leaveEdit()) return;
  if (view.bday) view.bYear = y; else view.year = y;
}
window.addEventListener('hashchange', async () => { // a card was clicked, or Back
  if (!leaveEdit()) return saveHash();
  const bday = isBirthdayHash();
  if (bday !== view.bday) view.group = '';
  view.bday = bday;
  if (!bday) { view.year = yearFromHash(); return; }
  view.bYear = bYearFromHash(view.bYear);
  const month = monthInHash(location.hash), opened = month && month !== view.bMonth;
  view.bMonth = month;
  view.bq = '';
  await nextTick();
  if (opened) document.querySelector('#bMonths')?.scrollIntoView();
});

// Logging out clears everything that was typed, searched for or being edited.
export function resetView() {
  draft.value = bDraft.value = picking.value = null;
  bPicked.clear();
  Object.assign(view, { group: '', filter: 'all', q: '', bMonth: 0, bq: '' });
  Object.assign(newXmas, { name: '', address: '' });
  Object.assign(newBirthday, { first: '', last: '', address: '' });
}
