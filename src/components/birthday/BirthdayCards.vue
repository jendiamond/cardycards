<script setup>
// The front page: a card for each month, with its birthdays and then its anniversaries. Clicking a card opens that month.
import { computed } from 'vue';
import FamilyName from './FamilyName.vue';
import SimpleCard from '../shared/SimpleCard.vue';
import { MONTHS, NONE, anniversaryCard, birthdayHash, byDay, monthOf, sendsAnniversary, shortDate } from '../../lib/birthdays.js';
import { byLast } from '../../lib/names.js';
import { view } from '../../store/view.js';

const props = defineProps({ people: Array });
const couples = computed(() => props.people.filter(sendsAnniversary).map(anniversaryCard));
const months = computed(() => MONTHS.map((name, i) => {
  const inMonth = list => list.filter(v => v.month === i + 1).sort(byDay);
  const lists = [{ title: 'Birthdays', list: inMonth(props.people) }, { title: 'Anniversaries', list: inMonth(couples.value) }];
  return { month: i + 1, name, lists: lists.filter(l => l.list.length) };
}).filter(m => m.lists.length));
const unknown = computed(() => props.people.filter(v => monthOf(v) === NONE).sort(byLast));
</script>

<template>
  <div class="cards">
    <SimpleCard v-for="m in months" :key="m.month" :title="m.name.toUpperCase()" center-title :url="birthdayHash(view.bYear, m.month)">
      <template v-for="l in m.lists" :key="l.title">
        <h4>{{ l.title }}</h4>
        <ol><li v-for="v in l.list" :key="v.name"><FamilyName :v="v" /><template v-if="v.day"> - <span class="day">{{ shortDate(v) }}</span></template></li></ol>
      </template>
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
h4{font:600 18px/1.4 Inter,system-ui,sans-serif;margin:12px 0 0}
ol+h4{margin-top:28px}
.day{white-space:nowrap}
.wide{grid-column:1/-1;min-height:0}
.wide ol{columns:240px;column-gap:24px}
.wide li{break-inside:avoid}
</style>
