<script setup>
// The Groups checkboxes in both edit forms.
import { allGroups } from '../../store/groups.js';

const groups = defineModel({ type: Array, default: () => [] });
defineProps({ idPrefix: String });
</script>

<template>
  <div class="wide">
    <b style="font-size:14px">Groups</b>
    <div class="checks">
      <label v-for="(g, i) in allGroups" :key="g"><input :id="idPrefix + i" v-model="groups" type="checkbox" :value="g">{{ g }}</label>
    </div>
  </div>
</template>
