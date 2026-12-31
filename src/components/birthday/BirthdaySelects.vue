<script setup>
// The two menus for choosing a month and a day.
import { watch } from 'vue';
import { MONTHS, daysIn } from '../../lib/birthdays.js';

const month = defineModel('month', { type: Number });
const day = defineModel('day', { type: Number });
defineProps({ what: { type: String, default: 'Birthday' }, monthId: String, dayId: String, about: { type: String, default: '' }, mayBeBlank: Boolean });

watch(month, m => { if (day.value > daysIn(m)) day.value = 0; }); // no February 30
</script>

<template>
  <select :id="monthId" v-model="month" :aria-label="what + ' month' + about">
    <option v-if="mayBeBlank" :value="0">Month?</option>
    <option v-for="(name, i) in MONTHS" :key="name" :value="i + 1">{{ name }}</option>
  </select>
  <select :id="dayId" v-model="day" :aria-label="what + ' day (optional)' + about">
    <option :value="0">Day?</option>
    <option v-for="n in daysIn(month)" :key="n" :value="n">{{ n }}</option>
  </select>
</template>
