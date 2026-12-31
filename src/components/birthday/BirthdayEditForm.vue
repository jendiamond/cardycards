<script setup>
import { onMounted } from 'vue';
import AnniversaryFields from './AnniversaryFields.vue';
import BirthdaySelects from './BirthdaySelects.vue';
import GroupChecks from '../shared/GroupChecks.vue';
import NoteField from '../shared/NoteField.vue';
import { B_STEPS, bDid, withCheck } from '../../lib/birthdays.js';
import { items } from '../../store/cards.js';
import { cancelBirthdayEdit, deleteBirthday, saveBirthday } from '../../store/birthdays.js';
import { bDraft, focusOn, view } from '../../store/view.js';

const d = bDraft.value; // changes stay here until Save
onMounted(() => focusOn('#beName', d.isNew));

const setCheck = (step, on) => { d.done = withCheck(d, step, on, view.bYear).done; };
</script>

<template>
  <tr>
    <td colspan="2">
      <form id="bEditor" class="editor" @submit.prevent="saveBirthday" @keydown.esc="cancelBirthdayEdit">
        <b v-if="d.isNew" class="wide">Copy of {{ items.get(d.after)?.name || 'this person' }}: change the name, then save</b>
        <label>First name<input id="beName" v-model="d.first" type="text" autocomplete="off"></label>
        <label>Last name<input id="beLast" v-model="d.last" type="text" autocomplete="off"></label>
        <div>
          <b style="font-size:14px">Birthday</b>
          <div class="when" style="margin-top:4px"><BirthdaySelects v-model:month="d.month" v-model:day="d.day" month-id="beMon" day-id="beDay" may-be-blank /></div>
        </div>
        <label>Age they turn in {{ view.bYear }}<input id="beAge" v-model="d.age" type="text" inputmode="numeric" maxlength="3" placeholder="Optional" autocomplete="off"></label>
        <label class="wide">Address<textarea id="beAddress" v-model="d.address" rows="3" autocomplete="off"></textarea></label>
        <label class="wide">Facebook<input id="beFb" v-model="d.facebook" type="text" inputmode="url" placeholder="Paste their Facebook address" autocomplete="off" autocapitalize="off" spellcheck="false"></label>
        <NoteField id="beNote" v-model="d.note" />
        <AnniversaryFields :d="d" />
        <GroupChecks v-model="d.groups" id-prefix="be-g" />
        <div class="wide">
          <b style="font-size:14px">{{ d.married && d.annCard ? 'Birthday card checks' : 'Checks' }} for {{ view.bYear }}</b>
          <div class="checks">
            <label v-for="(label, step) in B_STEPS" :key="step"><input :id="'be-' + step" type="checkbox" :checked="bDid(d, step, view.bYear)" @change="setCheck(step, $event.target.checked)">{{ label }}</label>
          </div>
        </div>
        <div class="acts wide">
          <button type="submit" class="btn main">Save</button>
          <button id="beCancel" type="button" class="btn ghost" @click="cancelBirthdayEdit">Cancel</button>
          <button v-if="!d.isNew" id="beDelete" type="button" class="btn del" @click="deleteBirthday">Delete</button>
        </div>
      </form>
    </td>
  </tr>
</template>
