<script setup>
import { onMounted, ref, useTemplateRef } from 'vue';
import { inGroup } from '../../lib/groups.js';
import { byName } from '../../lib/names.js';
import { people, saveGroup } from '../../store/groups.js';
import { focusOn, picking } from '../../store/view.js';

const props = defineProps({ name: String }); // '' for a new group
const listed = [...people.value].sort(([, a], [, b]) => byName(a, b));
const chosen = ref(new Set(props.name ? listed.filter(([, v]) => inGroup(v, props.name)).map(([id]) => id) : []));
const newName = ref('');

const form = useTemplateRef('form');
onMounted(() => {
  form.value.scrollIntoView({ block: 'nearest' });
  form.value.querySelector(props.name ? '#pkList input' : '#pkName').focus();
});

async function save() {
  const name = props.name || newName.value.trim().replace(/\s+/g, ' ');
  if (await saveGroup(!props.name, name, listed, chosen.value) === false) focusOn('#pkName');
}
</script>

<template>
  <form id="picker" ref="form" class="picker" @submit.prevent="save">
    <h2 id="pkTitle">{{ name ? `Who is in ${name}?` : 'New group' }}</h2>
    <label v-if="!name" class="new">Group name<input id="pkName" v-model="newName" type="text" placeholder="e.g. Neighbors" autocomplete="off"></label>
    <div id="pkList" class="pklist">
      <label v-for="[id, v] in listed" :key="id"><input v-model="chosen" type="checkbox" :value="id">{{ v.name }}</label>
    </div>
    <div class="acts">
      <button type="submit" class="btn main">Save group</button>
      <button id="pkCancel" type="button" class="btn ghost" @click="picking = null">Cancel</button>
    </div>
  </form>
</template>
