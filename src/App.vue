<script setup>
import { computed, watchEffect } from 'vue';
import AppHeader from './components/AppHeader.vue';
import LoginBox from './components/LoginBox.vue';
import ToastMessage from './components/ToastMessage.vue';
import ChristmasList from './components/christmas/ChristmasList.vue';
import BirthdayList from './components/birthday/BirthdayList.vue';
import { session } from './store/cards.js';
import { view } from './store/view.js';

const title = computed(() => (view.bday ? 'Birthday List' : 'Christmas List'));

// The parts of the page outside this app: the tab's title and icon, and the pink colors.
watchEffect(() => {
  document.title = title.value;
  document.body.classList.toggle('pink', view.bday);
  document.body.classList.toggle('out', !session.loggedIn);
  const icon = view.bday ? '/birthday' : '/favicon'; // a present or the tree
  document.querySelector('#icoIcon').setAttribute('href', icon + '.ico');
  document.querySelector('#svgIcon').setAttribute('href', icon + '.svg');
});
</script>

<template>
  <AppHeader :title="title" />
  <main class="band">
    <div class="wrap">
      <LoginBox v-if="session.ready && !session.loggedIn" />
      <template v-if="session.loggedIn">
        <BirthdayList v-if="view.bday" />
        <ChristmasList v-else />
      </template>
      <p id="status" class="note-line">{{ session.status }}</p>
    </div>
  </main>
  <ToastMessage />
</template>
