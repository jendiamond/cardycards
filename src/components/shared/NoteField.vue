<script setup>
// The Note box in both edit forms. Pasting a link copied from a web page keeps its address: it goes in as [words](address).
const note = defineModel({ type: String });
defineProps({ id: String });

function paste(e) {
  const html = e.clipboardData?.getData('text/html');
  if (!html) return;
  const body = new DOMParser().parseFromString(html, 'text/html').body, a = body.querySelectorAll('a[href]');
  if (a.length !== 1 || !/^https?:/i.test(a[0].getAttribute('href'))) return;
  const flat = x => x.textContent.replace(/[\[\]\s]+/g, ' ').trim(), words = flat(a[0]);
  if (!words || words !== flat(body) || /^(https?:|www\.)/i.test(words)) return;
  e.preventDefault();
  const address = a[0].getAttribute('href').trim().replace(/\(/g, '%28').replace(/\)/g, '%29').replace(/\s/g, '%20');
  const box = e.target;
  box.setRangeText(`[${words}](${address})`, box.selectionStart, box.selectionEnd, 'end');
  note.value = box.value;
}
</script>

<template>
  <label class="wide">Note<textarea :id="id" v-model="note" rows="2" placeholder="Paste a web address here and it becomes a link" autocomplete="off" @paste="paste"></textarea></label>
</template>
