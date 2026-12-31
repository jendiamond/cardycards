<script setup>
// A simple numbered list: everyone by last name, when the front page is sorted that way.
import FamilyName from './FamilyName.vue';
import { birthdayText } from '../../lib/birthdays.js';

const props = defineProps({ title: String, people: Array, lastFirst: Boolean });
const when = v => (v.day || props.lastFirst && v.month ? ' – ' + birthdayText(v) : ''); // under a month's own title, the month alone would say nothing new
</script>

<template>
  <tr v-if="people.length" class="wk">
    <td colspan="2">
      <div class="weeks">
        <h3>{{ title }}</h3>
        <ol><li v-for="v in people" :key="v.name"><FamilyName :v="v" :last-first="lastFirst" />{{ when(v) }}</li></ol>
      </div>
    </td>
  </tr>
</template>
