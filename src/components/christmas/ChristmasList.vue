<script setup>
import { computed } from 'vue';
import ChristmasAddForm from './ChristmasAddForm.vue';
import ChristmasRow from './ChristmasRow.vue';
import ChristmasEditForm from './ChristmasEditForm.vue';
import ReceivedCards from './ReceivedCards.vue';
import GroupBar from '../shared/GroupBar.vue';
import { FIRST } from '../../lib/years.js';
import { allSent, filtersFor } from '../../lib/christmas.js';
import { lastYear, rows, visible } from '../../store/christmas.js';
import { draft, focusOn, leaveEdit, view } from '../../store/view.js';

const firstSent = computed(() => (view.year > FIRST ? visible.value.findIndex(([, v]) => allSent(v)) : -1));
const narrowed = computed(() => !!(view.q.trim() || view.group)); // then the results come first, and Received Cards moves below them

function clearAll() {
  if (!leaveEdit()) return;
  Object.assign(view, { q: '', group: '', filter: 'all' });
  focusOn('#chips .chip');
}
</script>

<template>
  <div id="xmas">
    <ChristmasAddForm />
    <div class="tools">
      <input id="q" v-model="view.q" type="search" placeholder="Search names, addresses, notes" aria-label="Search">
      <div id="chips" class="chips">
        <button v-for="[f, label] in filtersFor(view.year)" :key="f" type="button" class="chip" :data-f="f" :aria-pressed="f === view.filter" @click="view.filter = f">{{ label }}</button>
      </div>
      <button v-if="view.q || view.group || view.filter !== 'all'" id="clearAll" type="button" class="btn clear" @click="clearAll">Clear all</button>
    </div>
    <GroupBar />
    <ReceivedCards v-if="!narrowed" />
    <table>
      <thead id="head"><tr><th scope="col">Name</th><th scope="col"></th></tr></thead>
      <tbody id="rows">
        <template v-for="([id, v], i) in visible" :key="id">
          <tr v-if="i === firstSent"><th class="sec" scope="rowgroup" colspan="2">Sent Cards</th></tr>
          <ChristmasEditForm v-if="draft?.id === id" />
          <ChristmasRow v-else :id="id" :v="v" />
        </template>
      </tbody>
    </table>
    <div v-if="!visible.length" id="empty" class="empty">
      <template v-if="view.group && !view.q.trim() && view.filter === 'all'">
        <p><strong>No one is in {{ view.group }} for {{ view.year }} yet.</strong></p>
        <p>Click “Choose people for {{ view.group }}” to add them.</p>
      </template>
      <p v-else-if="rows.length">No one matches this view.</p>
      <template v-else-if="view.year > FIRST">
        <p><strong>No names yet for {{ view.year }}.</strong></p>
        <p>Type a name above{{ lastYear.length ? `, or click “Add everyone from ${view.year - 1}” to start from that list` : '' }}.</p>
      </template>
      <template v-else>
        <p><strong>No names yet for {{ FIRST }}.</strong></p>
        <p>Add who you sent cards to and who sent you one last Christmas.</p>
      </template>
    </div>
    <ReceivedCards v-if="narrowed" />
  </div>
</template>
