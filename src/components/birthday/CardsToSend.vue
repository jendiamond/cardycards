<script setup>
// A month's cards to send, week by week.
import { computed } from 'vue';
import FamilyName from './FamilyName.vue';
import { bDid, longDate, sunday } from '../../lib/birthdays.js';
import { today, view } from '../../store/view.js';

defineProps({ weeks: Array, noDay: Array }); // birthday cards and anniversary cards together
const thisWeek = computed(() => +sunday(today.value));
</script>

<template>
  <tr v-if="weeks.length || noDay.length" class="wk">
    <td colspan="2">
      <div class="weeks">
        <h3>Cards to send</h3>
        <template v-for="w in weeks" :key="+w.from">
          <h4>{{ longDate(w.from) }}<span v-if="+w.from === thisWeek">This week</span></h4>
          <ul>
            <template v-for="{ send, v } in w.cards" :key="v.name + !!v.anniversary">
              <li v-if="bDid(v, 'sent', view.bYear)" class="gone"><s>{{ v.name }}{{ v.anniversary ? ' (anniversary)' : '' }}</s> – sent</li>
              <li v-else><FamilyName :v="v" />{{ v.anniversary ? ' (anniversary)' : '' }} – {{ longDate(send) }}</li>
            </template>
          </ul>
        </template>
        <p v-if="noDay.length">Still need the day of their birthday{{ noDay.some(v => v.anniversary) ? ' or anniversary' : '' }}: {{ noDay.map(v => v.name).join(', ') }}</p>
      </div>
    </td>
  </tr>
</template>
