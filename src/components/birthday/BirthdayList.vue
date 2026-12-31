<script setup>
import { computed } from 'vue';
import BirthdayAddForm from './BirthdayAddForm.vue';
import BirthdayRow from './BirthdayRow.vue';
import BirthdayEditForm from './BirthdayEditForm.vue';
import CardsToSend from './CardsToSend.vue';
import MonthChips from './MonthChips.vue';
import NameList from './NameList.vue';
import GroupBar from '../shared/GroupBar.vue';
import { MONTHS, NONE, byDay, monthName, monthOf, weeksByMonth } from '../../lib/birthdays.js';
import { byLast } from '../../lib/names.js';
import { birthdays, detailed, front, inView, search } from '../../store/birthdays.js';
import { bDraft, focusOn, leaveEdit, view } from '../../store/view.js';

const everyone = computed(() => inView.value.map(([, v]) => v));
const weeks = computed(() => weeksByMonth(everyone.value, view.bYear));

// The page is a stack of sections. Sorted by birthday there is one for each month; sorted by last name there is just one.
const sections = computed(() => {
  if (view.bSort === 'last') return [{ month: view.bMonth, heading: '', rows: detailed.value }];
  const months = new Set((front.value ? inView.value : detailed.value).map(([, v]) => monthOf(v)));
  // When one month is picked, its cards to send are shown even if no one's birthday is in it.
  if (!search.value && weeks.value.has(view.bMonth)) months.add(view.bMonth);
  return [...months].sort((a, b) => a - b)
    .map(month => ({ month, heading: front.value ? '' : monthName(month), rows: detailed.value.filter(([, v]) => monthOf(v) === month) }));
});
const born = month => everyone.value.filter(v => monthOf(v) === month).sort(month === NONE ? byLast : byDay);
const showWeeks = month => !front.value && !search.value && month && month !== NONE;

function clearAll() {
  if (!leaveEdit()) return;
  Object.assign(view, { bMonth: 0, bq: '', group: '' });
  focusOn('#bMonths .chip');
}
</script>

<template>
  <section id="bday" aria-label="Birthday cards">
    <BirthdayAddForm />
    <div class="tools">
      <input id="bq" v-model="view.bq" type="search" placeholder="Search names, addresses, notes" aria-label="Search birthdays">
      <select id="bSort" v-model="view.bSort" aria-label="Sort the list">
        <option value="date">Sort by birthday</option>
        <option value="last">Sort by last name</option>
      </select>
      <button v-if="view.bq || view.bMonth || view.group" id="bClear" type="button" class="btn clear" @click="clearAll">Clear all</button>
    </div>
    <MonthChips />
    <GroupBar />
    <table>
      <tbody id="bRows">
        <template v-for="s in sections" :key="s.month">
          <tr v-if="s.heading"><th class="sec" scope="rowgroup" colspan="2">{{ s.heading }}</th></tr>
          <template v-if="front">
            <NameList v-if="view.bSort === 'last'" :title="`${view.group || 'Everyone'} by last name`" :people="[...everyone].sort(byLast)" last-first />
            <NameList v-else-if="s.month === NONE" title="Still need a birthday" :people="born(NONE)" hint="To add their birthdays, click “No birthday yet” in the row of months above." />
            <NameList v-else :title="`${MONTHS[s.month - 1]} Birthdays`" :people="born(s.month)" />
          </template>
          <CardsToSend v-else-if="showWeeks(s.month)" :weeks="weeks.get(s.month) || []" :no-day="born(s.month).filter(v => !v.day)" />
          <template v-for="[id, v] in s.rows" :key="id">
            <BirthdayEditForm v-if="bDraft?.id === id" />
            <BirthdayRow v-else :id="id" :v="v" />
            <BirthdayEditForm v-if="bDraft?.after === id" />
          </template>
        </template>
      </tbody>
    </table>
    <div v-if="!(front ? inView : detailed).length" id="bEmpty" class="empty">
      <template v-if="!birthdays.length">
        <p><strong>No birthdays yet.</strong></p>
        <p>Type a name above, choose the month, and click Add.</p>
      </template>
      <p v-else-if="search">No one matches this search.</p>
      <template v-else-if="view.group && !inView.length">
        <p><strong>No one is in {{ view.group }} on the birthday list yet.</strong></p>
        <p>Click “Choose people for {{ view.group }}” to add them.</p>
      </template>
      <p v-else-if="view.group">No one in {{ view.group }} here.</p>
      <p v-else>No birthdays in {{ MONTHS[view.bMonth - 1] }} yet.</p>
    </div>
  </section>
</template>
