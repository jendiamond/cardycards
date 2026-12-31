<script setup>
// A simple numbered list for the front page, such as "January Birthdays".
import FamilyName from './FamilyName.vue';
import { birthdayText } from '../../lib/birthdays.js';

const props = defineProps({ title: String, people: Array, hint: String, lastFirst: Boolean });
const when = v => (v.day || props.lastFirst && v.month ? ' – ' + birthdayText(v) : ''); // under a month's own title, the month alone would say nothing new
</script>

<template>
  <tr v-if="people.length" class="wk">
    <td colspan="2">
      <div class="weeks">
        <h3>{{ title }}</h3>
        <ol><li v-for="v in people" :key="v.name"><FamilyName :v="v" :last-first="lastFirst" />{{ when(v) }}</li></ol>
        <p v-if="hint">{{ hint }}</p>
      </div>
    </td>
  </tr>
</template>
