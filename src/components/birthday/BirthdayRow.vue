<script setup>
import { computed } from 'vue';
import CheckCircle from '../shared/CheckCircle.vue';
import NoteText from '../shared/NoteText.vue';
import SetBirthday from './SetBirthday.vue';
import { groupsOf, inGroup } from '../../lib/groups.js';
import { ANN_STEPS, B_STEPS, ageIn, anniversaryCard, bDid, birthdayText, sendBy, sendsAnniversary } from '../../lib/birthdays.js';
import { fbLink } from '../../lib/links.js';
import { lastFirst } from '../../lib/names.js';
import { bCheck, duplicate, startBirthdayEdit } from '../../store/birthdays.js';
import { today, view } from '../../store/view.js';

const props = defineProps({ id: String, v: Object });
const send = computed(() => sendBy(props.v, view.bYear, today.value));
const anniversary = computed(() => (sendsAnniversary(props.v) ? anniversaryCard(props.v) : null));
const annSend = computed(() => anniversary.value && sendBy(anniversary.value, view.bYear, today.value));
const facebook = computed(() => fbLink(props.v.facebook));
</script>

<template>
  <tr :data-id="id">
    <td>
      <span class="nm" :class="{ fam: inGroup(v, 'Family') }">{{ view.bSort === 'last' ? lastFirst(v) : v.name }}</span>
      <span v-if="v.month" class="kind">{{ birthdayText(v) }}</span>
      <span v-if="ageIn(v, view.bYear)" class="kind">Turns {{ ageIn(v, view.bYear) }}</span>
      <span v-for="g in groupsOf(v)" :key="g" class="kind grp">{{ g }}</span>
      <p v-if="v.married" class="sendby">Married{{ v.spouse ? ' to ' + v.spouse : '' }}{{ v.annMonth ? ' – anniversary ' + birthdayText({ month: v.annMonth, day: v.annDay }) : '' }}</p>
      <p v-if="send" class="sendby" :class="{ due: send.due }">{{ anniversary ? 'Birthday card: send by' : 'Send by' }} <b>{{ send.text }}</b>{{ send.due ? ' – send now' : '' }}</p>
      <p v-if="annSend" class="sendby" :class="{ due: annSend.due }">Anniversary card: send by <b>{{ annSend.text }}</b>{{ annSend.due ? ' – send now' : '' }}</p>
      <p v-else-if="anniversary" class="sendby">Anniversary card: use Edit to add the {{ v.annMonth ? 'day' : 'date' }}</p>
      <p v-if="v.address" class="addr">{{ v.address }}</p>
      <p v-if="facebook" class="fb"><a :href="facebook" target="_blank" rel="noopener noreferrer" :aria-label="`Facebook: ${v.name}`">Facebook</a></p>
      <template v-if="v.note">{{ ' ' }}<NoteText :text="v.note" /></template>
      <div>
        <button type="button" class="edit" :data-be="id" :aria-label="`Edit ${v.name}`" @click="startBirthdayEdit(id)">Edit</button>
        <button type="button" class="edit" :data-bdup="id" :aria-label="`Duplicate ${v.name}`" @click="duplicate(id)">Duplicate</button>
      </div>
    </td>
    <td class="c">
      <div v-if="v.month" class="type">
        <b v-if="anniversary">Birthday</b>
        <CheckCircle v-for="(label, step) in B_STEPS" :key="step" :data-step="step" :label="label" :on="bDid(v, step, view.bYear)" :describe="`${label}: ${v.name}`" @check="bCheck(id, step)" />
      </div>
      <SetBirthday v-else :id="id" :name="v.name" />
      <div v-if="anniversary" class="type ann">
        <b>Anniversary</b>
        <CheckCircle v-for="(label, step) in ANN_STEPS" :key="step" :data-ann="step" :label="label" :on="bDid(v, step, view.bYear, 'annDone')" :describe="`Anniversary card ${label}: ${v.name}`" @check="bCheck(id, step, 'annDone')" />
      </div>
    </td>
  </tr>
</template>

<style scoped>
/* No FB for an anniversary card: leave its space empty, so Written and Sent line up with the birthday ones. */
.ann{padding-inline-end:82px}
@media(max-width:600px){.ann{padding-inline-end:78px}}
</style>
