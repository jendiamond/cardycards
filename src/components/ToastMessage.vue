<script setup>
import { hideToast, toast } from '../store/toast.js';

function undo() {
  const undoIt = toast.undo;
  hideToast();
  undoIt();
}
</script>

<template>
  <div id="toast" class="toast" :class="{ on: toast.on }" role="status">
    <span id="toastMsg">{{ toast.message }}</span>
    <button v-if="toast.undo" id="undo" type="button" @click="undo">Undo</button>
  </div>
</template>
