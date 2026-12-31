<script setup>
// One round check, such as Written or Sent. It only reports the tap; the list decides what happens.
defineProps({ label: String, on: Boolean, red: Boolean, describe: String });
defineEmits(['check']);
</script>

<template>
  <div class="step">
    <span aria-hidden="true">{{ label }}</span>
    <button type="button" class="tick" :class="{ r: red }" :aria-pressed="on" :aria-label="describe" @click="$emit('check')">✓</button>
  </div>
</template>
