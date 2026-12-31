<script setup>
import { computed } from 'vue';
import { MONTHS, NONE, monthName, monthOf } from '../../lib/birthdays.js';
import { chooseMonth, inView, someMissing } from '../../store/birthdays.js';
import { view } from '../../store/view.js';

const months = computed(() => [...MONTHS.keys()].map(i => i + 1).concat(someMissing.value ? [NONE] : []));
const count = m => inView.value.filter(([, v]) => monthOf(v) === m).length;
</script>

<template>
  <div id="bMonths" class="chips months">
    <button type="button" class="chip" data-m="0" :aria-pressed="!view.bMonth" @click="chooseMonth(0)">All months</button>
    <button v-for="m in months" :key="m" type="button" class="chip" :data-m="m" :aria-pressed="view.bMonth === m" @click="chooseMonth(m)">{{ monthName(m) }} ({{ count(m) }})</button>
  </div>
</template>
