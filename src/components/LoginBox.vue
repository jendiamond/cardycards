<script setup>
import { login, session } from '../store/cards.js';
</script>

<template>
  <section id="login" class="login" aria-labelledby="loginTitle">
    <h2 id="loginTitle">Log in</h2>
    <p>Your card list is private. Log in with your Google account to see it.</p>
    <button id="loginBtn" type="button" class="btn main" @click="login">Log in with Google</button>
    <p v-show="session.loginMessage" id="loginMsg" role="alert">{{ session.loginMessage }}</p>
  </section>
</template>
