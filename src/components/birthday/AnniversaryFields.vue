<script setup>
// The Married part of the edit form. The rest of it shows only when Married is checked.
import BirthdaySelects from './BirthdaySelects.vue';
import { ANN_STEPS, bDid, withCheck } from '../../lib/birthdays.js';
import { view } from '../../store/view.js';

const props = defineProps({ d: Object }); // the entry being edited; nothing is saved until Save
const d = props.d;
// v-model needs a value to start from, and people added earlier don't have these fields yet.
for (const [key, blank] of Object.entries({ married: false, spouse: '', annMonth: 0, annDay: 0 })) d[key] ??= blank;

function setMarried(on) {
  d.married = on;
  if (on) d.annCard ??= true; // the first time, assume you want to send a card
}
const setCheck = (step, on) => { d.annDone = withCheck(d, step, on, view.bYear, 'annDone').annDone; };
</script>

<template>
  <div class="wide checks">
    <label><input id="beMarried" type="checkbox" :checked="d.married" @change="setMarried($event.target.checked)">Married</label>
  </div>
  <template v-if="d.married">
    <label>Spouse<input id="beSpouse" v-model="d.spouse" type="text" autocomplete="off"></label>
    <div>
      <b style="font-size:14px">Anniversary</b>
      <div class="when" style="margin-top:4px"><BirthdaySelects v-model:month="d.annMonth" v-model:day="d.annDay" what="Anniversary" month-id="beAnnMon" day-id="beAnnDay" may-be-blank /></div>
    </div>
    <div class="wide">
      <div class="checks"><label><input id="beAnnCard" v-model="d.annCard" type="checkbox">Send an anniversary card</label></div>
      <p class="tip">If their spouse is on your list too, check this for only one of them.</p>
    </div>
    <div v-if="d.annCard" class="wide">
      <b style="font-size:14px">Anniversary card checks for {{ view.bYear }}</b>
      <div class="checks">
        <label v-for="(label, step) in ANN_STEPS" :key="step"><input :id="'be-ann-' + step" type="checkbox" :checked="bDid(d, step, view.bYear, 'annDone')" @change="setCheck(step, $event.target.checked)">{{ label }}</label>
      </div>
    </div>
  </template>
</template>

<style scoped>
.tip{margin:0;font-size:14px;color:var(--mute)}
</style>
