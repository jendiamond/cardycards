<script setup>
import { computed } from 'vue';
import YearTabs from './YearTabs.vue';
import { logout, session } from '../store/cards.js';
import { switchList, view } from '../store/view.js';
import { tally } from '../store/christmas.js';
import { bTally } from '../store/birthdays.js';

defineProps({ title: String });
const counts = computed(() => (view.bday ? bTally.value : tally.value));
</script>

<template>
  <header class="band top">
    <div class="wrap">
      <div v-if="session.loggedIn" id="account" class="who">
        <button id="switch" type="button" class="switch" @click="switchList">{{ view.bday ? 'Christmas List' : 'Birthday List' }}</button>
        <span id="who">Logged in as {{ session.who }}</span>
        <button id="logout" type="button" class="btn" @click="logout">Log out</button>
      </div>
      <h1 id="title">{{ title }}</h1>
      <p id="sub" class="sub">{{ view.bday ? 'Whose birthday is coming up, month by month.' : 'Who to send to, who you sent to, and who sent you a card, package or present.' }}</p>
      <template v-if="session.loggedIn">
        <div id="tally" class="tally">
          <div v-for="[count, label] in counts" :key="label"><b>{{ count }}</b><span>{{ label }}</span></div>
        </div>
        <YearTabs />
      </template>
    </div>
  </header>
</template>
