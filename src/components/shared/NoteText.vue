<script setup>
// A saved note, with its web addresses shown as links.
import { computed } from 'vue';
import { linkParts } from '../../lib/links.js';

const props = defineProps({ text: String });
const parts = computed(() => linkParts(props.text));
</script>

<template>
  <p class="note"><b>Note:</b> <template v-for="(p, i) in parts" :key="i"><a v-if="p.href" :href="p.href" target="_blank" rel="noopener noreferrer">{{ p.text }}</a><template v-else>{{ p.text }}</template></template></p>
</template>
