<script setup>
import BirthdaySelects from './BirthdaySelects.vue';
import { addBirthday, fillFromChristmas, suggestions } from '../../store/birthdays.js';
import { focusOn, newBirthday } from '../../store/view.js';

function add() {
  addBirthday();
  focusOn('#bName');
}
</script>

<template>
  <form id="bAdd" class="add" @submit.prevent="add">
    <input id="bName" v-model="newBirthday.first" type="text" list="bNames" placeholder="First name" aria-label="First name" autocomplete="off" @change="fillFromChristmas">
    <input id="bLast" v-model="newBirthday.last" type="text" placeholder="Last name" aria-label="Last name" autocomplete="off" @change="fillFromChristmas">
    <datalist id="bNames"><option v-for="name in suggestions" :key="name" :value="name"></option></datalist>
    <BirthdaySelects v-model:month="newBirthday.month" v-model:day="newBirthday.day" month-id="bMon" day-id="bDay" />
    <textarea id="bAddr" v-model="newBirthday.address" rows="2" placeholder="Address (optional)" aria-label="Address (optional)" autocomplete="off"></textarea>
    <button class="btn main" type="submit">Add</button>
  </form>
</template>
