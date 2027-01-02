<script setup>
import CheckCircle from '../shared/CheckCircle.vue';
import NoteText from '../shared/NoteText.vue';
import { groupsOf } from '../../lib/groups.js';
import { KINDS, did, stepsFor, typesOf } from '../../lib/christmas.js';
import { check, startEdit } from '../../store/christmas.js';

defineProps({ id: String, v: Object });
</script>

<template>
  <tr :data-id="id">
    <td>
      <span class="nm">{{ v.name }}</span>
      <span v-for="g in groupsOf(v)" :key="g" class="kind grp">{{ g }}</span>
      <p v-if="v.address" class="addr">{{ v.address }}</p>
      <template v-if="v.note">{{ ' ' }}<NoteText :text="v.note" /></template>
      <div><button type="button" class="edit" :data-e="id" :aria-label="`Edit ${v.name}`" @click="startEdit(id)">Edit</button></div>
    </td>
    <td class="c">
      <div v-for="k in typesOf(v)" :key="k" class="type">
        <b>{{ KINDS[k] }}</b>
        <CheckCircle v-for="[step, label] in stepsFor(k, v.year)" :key="step" :label="label" :on="did(v, k, step)" :red="step === 'received'"
          :describe="`${KINDS[k]} ${label}: ${v.name}`" @check="check(id, k, step)" />
      </div>
    </td>
  </tr>
</template>

<style scoped>
/* Room for a card's four checks. On a phone the type goes on its own line above them. */
@media(min-width:601px){.c{width:410px}}
@media(max-width:600px){.type{flex-wrap:wrap;gap:0 4px}.type>b{flex:1 0 100%}}
</style>
