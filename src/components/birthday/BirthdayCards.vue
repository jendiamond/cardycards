<script setup>
// The front page: a card for each month with birthdays in it. Clicking a card opens that month.
import { computed } from 'vue';
import FamilyName from './FamilyName.vue';
import SimpleCard from '../shared/SimpleCard.vue';
import { MONTHS, NONE, birthdayHash, birthdayText, byDay, monthOf } from '../../lib/birthdays.js';
import { byLast } from '../../lib/names.js';
import { view } from '../../store/view.js';

const props = defineProps({ people: Array });
const born = month => props.people.filter(v => monthOf(v) === month);
const months = computed(() => MONTHS.map((name, i) => ({ month: i + 1, name, list: born(i + 1).sort(byDay) })).filter(m => m.list.length));
const unknown = computed(() => born(NONE).sort(byLast));
</script>

<template>
  <div class="cards">
    <SimpleCard v-for="m in months" :key="m.month" :title="`${m.name} Birthdays`" :url="birthdayHash(view.bYear, m.month)">
      <ol><li v-for="v in m.list" :key="v.name"><FamilyName :v="v" /><template v-if="v.day"> – <span class="day">{{ birthdayText(v) }}</span></template></li></ol>
    </SimpleCard>
    <SimpleCard v-if="unknown.length" class="wide" title="Still need a birthday" :url="birthdayHash(view.bYear, NONE)">
      <p>Click to add their birthdays.</p>
      <ol><li v-for="v in unknown" :key="v.name"><FamilyName :v="v" /></li></ol>
    </SimpleCard>
  </div>
</template>

<style scoped>
/* Three across when there is room, then two, then one. */
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,280px),1fr));gap:20px;margin:20px 0}
.day{white-space:nowrap}
.wide{grid-column:1/-1;min-height:0}
.wide ol{columns:240px;column-gap:24px}
.wide li{break-inside:avoid}
</style>
