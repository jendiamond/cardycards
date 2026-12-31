<script setup>
import { computed } from 'vue';
import { B_FIRST, YEARS } from '../lib/years.js';
import { chooseYear, view } from '../store/view.js';

const years = computed(() => (view.bday ? YEARS.filter(y => y >= B_FIRST) : YEARS));
const chosen = computed(() => (view.bday ? view.bYear : view.year));
</script>

<template>
  <div id="tabs" class="tabs" role="tablist">
    <button v-for="y in years" :key="y" type="button" class="tab" role="tab" :data-y="y" :aria-selected="y === chosen" @click="chooseYear(y)">{{ y }}</button>
  </div>
</template>
