<script setup>
import { onMounted } from 'vue';
import GroupChecks from '../shared/GroupChecks.vue';
import NoteField from '../shared/NoteField.vue';
import { KINDS, did, stepsFor, withStep } from '../../lib/christmas.js';
import { deletePerson, endEdit, saveEdit } from '../../store/christmas.js';
import { draft, focusOn } from '../../store/view.js';

const d = draft.value; // changes stay here until Save
onMounted(() => focusOn('#edName'));

const setType = (k, on) => { d.types = on ? [...d.types, k] : d.types.filter(x => x !== k); }; // shows or hides that type's checks
const setStep = (k, step, on) => { d.done = withStep(d, k, step, on).done; };
</script>

<template>
  <tr>
    <td colspan="2">
      <form id="editor" class="editor" @submit.prevent="saveEdit" @keydown.esc="endEdit">
        <label class="wide">Name<input id="edName" v-model="d.name" type="text" autocomplete="off"></label>
        <div class="wide kinds">
          <b style="font-size:14px">Types</b>
          <div v-for="(label, k) in KINDS" :key="k" class="row checks">
            <label><input :id="`ed-${k}`" type="checkbox" :checked="d.types.includes(k)" @change="setType(k, $event.target.checked)">{{ label }}</label>
            <template v-if="d.types.includes(k)">
              <label v-for="[step, name] in stepsFor(k, d.year)" :key="step"><input :id="`ed-${k}-${step}`" type="checkbox" :aria-label="`${label}: ${name}`" :checked="did(d, k, step)" @change="setStep(k, step, $event.target.checked)">{{ name }}</label>
            </template>
          </div>
        </div>
        <label class="wide">Address<textarea id="edAddress" v-model="d.address" rows="3" autocomplete="off"></textarea></label>
        <NoteField id="edNote" v-model="d.note" />
        <GroupChecks v-model="d.groups" id-prefix="ed-g" />
        <div class="acts wide">
          <button id="edSave" type="submit" class="btn main">Save</button>
          <button id="edCancel" type="button" class="btn ghost" @click="endEdit">Cancel</button>
          <button id="edDelete" type="button" class="btn del" @click="deletePerson">Delete</button>
        </div>
      </form>
    </td>
  </tr>
</template>
