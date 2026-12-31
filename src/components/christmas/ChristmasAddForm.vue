<script setup>
import { addPerson, copyLastYear, lastYear } from '../../store/christmas.js';
import { focusOn, newXmas, view } from '../../store/view.js';

function add() {
  addPerson();
  focusOn('#newName');
}
</script>

<template>
  <form id="add" class="add" @submit.prevent="add">
    <input id="newName" v-model="newXmas.name" type="text" placeholder="Add a name, e.g. Aunt Rose" aria-label="Name" autocomplete="off">
    <textarea id="newAddr" v-model="newXmas.address" rows="2" placeholder="Address (optional)" aria-label="Address (optional)" autocomplete="off"></textarea>
    <button class="btn main" type="submit">Add</button>
    <button v-if="lastYear.length" id="copyLast" class="btn ghost" type="button" @click="copyLastYear">Add everyone from {{ view.year - 1 }}</button>
  </form>
</template>
