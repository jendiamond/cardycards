<script setup>
// A name in the simple lists. Family stands out in bold capitals; the saved name isn't changed.
import { inGroup } from '../../lib/groups.js';
import { lastFirst as flip } from '../../lib/names.js';

defineProps({ v: Object, lastFirst: Boolean });
</script>

<template>
  <b v-if="inGroup(v, 'Family')" class="fam">{{ lastFirst ? flip(v) : v.name }}</b>
  <template v-else>{{ lastFirst ? flip(v) : v.name }}</template>
</template>
