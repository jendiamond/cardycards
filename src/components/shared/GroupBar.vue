<script setup>
// The row of group buttons, and the form for choosing who is in a group. Works on whichever list is showing.
import GroupPicker from './GroupPicker.vue';
import { allGroups, groupSize, openPicker, toggleGroup } from '../../store/groups.js';
import { picking, view } from '../../store/view.js';
</script>

<template>
  <div id="groups" class="groups">
    <span>Groups</span>
    <button v-for="g in allGroups" :key="g" type="button" class="chip" :data-g="g" :aria-pressed="g === view.group" @click="toggleGroup(g)">{{ g }} ({{ groupSize(g) }})</button>
    <button v-if="view.group" id="pickPeople" type="button" class="link" @click="openPicker(view.group)">Choose people for {{ view.group }}</button>
    <button id="newGroup" type="button" class="link" @click="openPicker('')">New group</button>
  </div>
  <GroupPicker v-if="picking" :name="picking.name" />
</template>
