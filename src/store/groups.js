// The groups, shared by both lists.
import { computed, watch } from 'vue';
import { STARTERS, groupsOf, inGroup, withGroup } from '../lib/groups.js';
import { byText, sameText } from '../lib/names.js';
import { items, putAll } from './cards.js';
import { rows } from './christmas.js';
import { birthdays } from './birthdays.js';
import { leaveEdit, picking, view } from './view.js';
import { showToast } from './toast.js';

export const allGroups = computed(() => {
  const extra = new Set([...items.values()].flatMap(groupsOf));
  for (const g of STARTERS) extra.delete(g);
  return [...STARTERS, ...[...extra].sort(byText)];
});
export const people = computed(() => (view.bday ? birthdays.value : rows.value)); // whoever is on the list showing
export const groupSize = g => people.value.filter(([, v]) => inGroup(v, g)).length;

// A group that no longer has anyone in it can't stay chosen.
watch(allGroups, all => { if (view.group && !all.includes(view.group)) view.group = ''; });

export function toggleGroup(g) { if (leaveEdit()) view.group = view.group === g ? '' : g; }

export function openPicker(name) { // '' starts a new group
  if (!leaveEdit()) return;
  if (!people.value.length) return showToast(`Add some names to the ${view.bday ? 'birthday' : view.year} list first.`);
  picking.value = { name };
}

// Puts the chosen people in the group and takes everyone else on this list out. Answers false if something is missing.
export async function saveGroup(isNew, name, listed, chosen) {
  if (!name) { showToast('Please give the group a name.'); return false; }
  if (isNew && allGroups.value.some(g => sameText(g, name))) { showToast(`You already have a group called ${name}.`); return false; }
  if (isNew && !chosen.size) { showToast('Choose at least one person for the group.'); return null; }
  const changes = listed.map(([id]) => [id, items.get(id)])
    .filter(([id, v]) => v && inGroup(v, name) !== chosen.has(id))
    .map(([id, v]) => [id, withGroup(v, name, chosen.has(id))]);
  picking.value = null;
  if (view.bday) Object.assign(view, { bMonth: 0, bq: '' }); else Object.assign(view, { filter: 'all', q: '' });
  const saving = putAll(changes);
  view.group = name;
  const failed = await saving;
  showToast(failed ? `Could not save ${failed} of ${changes.length} changes to ${name}. Please try again.` : `Saved ${name}.`);
  return true;
}
