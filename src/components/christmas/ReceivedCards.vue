<script setup>
import { received } from '../../store/christmas.js';
</script>

<template>
  <section v-if="received.length" id="got" class="got" aria-labelledby="gotTitle">
    <h2 id="gotTitle">Received Cards</h2>
    <ol id="gotList"><li v-for="v in received" :key="v.name">{{ v.name }}</li></ol>
  </section>
</template>
