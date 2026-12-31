<script setup>
// Month and day menus beside someone whose birthday isn't known yet.
import { computed } from 'vue';
import BirthdaySelects from './BirthdaySelects.vue';
import { setBirthday } from '../../store/birthdays.js';
import { bPicked } from '../../store/view.js';

const props = defineProps({ id: String, name: String });
const picked = computed(() => bPicked.get(props.id) || { month: 0, day: 0 });
const part = key => computed({ get: () => picked.value[key], set: n => bPicked.set(props.id, { ...picked.value, [key]: n }) });
const month = part('month'), day = part('day');
</script>

<template>
  <div class="setb">
    <BirthdaySelects v-model:month="month" v-model:day="day" :month-id="'sm-' + id" :day-id="'sd-' + id" :about="': ' + name" may-be-blank />
    <button type="button" class="btn ghost" :data-ss="id" :aria-label="`Save birthday: ${name}`" @click="setBirthday(id)">Save</button>
  </div>
</template>
