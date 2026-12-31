<script setup>
import { computed } from 'vue';
import BirthdayAddForm from './BirthdayAddForm.vue';
import BirthdayCards from './BirthdayCards.vue';
import BirthdayRow from './BirthdayRow.vue';
import BirthdayEditForm from './BirthdayEditForm.vue';
import CardsToSend from './CardsToSend.vue';
import MonthChips from './MonthChips.vue';
import NameList from './NameList.vue';
import GroupBar from '../shared/GroupBar.vue';
import { MONTHS, NONE, byDay, cardsFor, monthName, monthOf, weeksByMonth } from '../../lib/birthdays.js';
import { byLast } from '../../lib/names.js';
import { birthdays, detailed, front, inView, search } from '../../store/birthdays.js';
import { bDraft, focusOn, leaveEdit, view } from '../../store/view.js';

const everyone = computed(() => inView.value.map(([, v]) => v));
const cards = computed(() => cardsFor(everyone.value)); // birthday cards and anniversary cards
const weeks = computed(() => weeksByMonth(cards.value, view.bYear));

// Under the front page's lists, a month's page is a stack of sections. Sorted by birthday there is one for each month; sorted by last name there is just one.
const sections = computed(() => {
  if (front.value || view.bSort === 'last') return [{ month: view.bMonth, heading: '', parts: [{ rows: detailed.value }] }];
  // On a month's page, people who are there only for their anniversary go under their own heading.
  const here = view.bMonth && view.bMonth !== NONE ? view.bMonth : 0;
  const also = here ? detailed.value.filter(([, v]) => monthOf(v) !== here).sort(([, a], [, b]) => (a.annDay || 99) - (b.annDay || 99) || byLast(a, b)) : [];
  const born = detailed.value.filter(row => !also.includes(row));
  const months = new Set(born.map(([, v]) => monthOf(v)));
  // When one month is picked, its cards to send are shown even if no one's birthday is in it.
  if (also.length || !search.value && weeks.value.has(view.bMonth)) months.add(view.bMonth);
  return [...months].sort((a, b) => a - b)
    .map(month => ({ month, heading: monthName(month), parts: [
      { rows: born.filter(([, v]) => monthOf(v) === month) },
      { heading: `${monthName(month)} Anniversaries`, rows: month === here ? also : [] },
    ] }));
});
const noDay = month => cards.value.filter(v => v.month === month && !v.day).sort(byDay);
const showWeeks = month => !search.value && month && month !== NONE;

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
    <BirthdayCards v-if="front && view.bSort === 'date'" :people="everyone" />
    <table>
      <tbody id="bRows">
        <template v-for="s in sections" :key="s.month">
          <tr v-if="s.heading"><th class="sec" scope="rowgroup" colspan="2">{{ s.heading }}</th></tr>
          <NameList v-if="front && view.bSort === 'last'" :title="`${view.group || 'Everyone'} by last name`" :people="[...everyone].sort(byLast)" last-first />
          <CardsToSend v-else-if="showWeeks(s.month)" :weeks="weeks.get(s.month) || []" :no-day="noDay(s.month)" />
          <template v-for="part in s.parts" :key="part.heading">
            <tr v-if="part.heading && part.rows.length"><th class="sec" scope="rowgroup" colspan="2">{{ part.heading }}</th></tr>
            <template v-for="[id, v] in part.rows" :key="id">
              <BirthdayEditForm v-if="bDraft?.id === id" />
              <BirthdayRow v-else :id="id" :v="v" />
              <BirthdayEditForm v-if="bDraft?.after === id" />
            </template>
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
