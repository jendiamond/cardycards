<script setup>
// A card with a title and a description. The whole card is one link:
// inside the app it opens in the same tab; outside the app it opens in a new one.
//
//   <SimpleCard title="Birthdays" description="Whose birthday is next." url="#birthdays-2027" />
//   <SimpleCard title="UCLA Library" description="Books and more." url="https://www.library.ucla.edu" />
//
// To show more than plain text, such as a list, put it inside the card in place of the description:
//   <SimpleCard title="January Birthdays" url="#birthdays-2027-january"><ol>…</ol></SimpleCard>
import { computed, useId } from 'vue';
import { linkTo } from '../../lib/links.js';

const props = defineProps({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  url: { type: String, required: true },
  centerTitle: Boolean,
});
const id = useId();
const link = computed(() => linkTo(props.url));
const newTab = computed(() => (link.value?.external ? { target: '_blank', rel: 'noopener noreferrer' } : {}));
</script>

<template>
  <!-- Without a usable address it is shown as a plain card, not a broken link. -->
  <component :is="link ? 'a' : 'div'" class="simple-card" :href="link?.href" :aria-labelledby="link && `${id}-title ${id}-hint`" v-bind="newTab">
    <h3 :class="{ center: centerTitle }" :id="`${id}-title`">{{ title }}</h3>
    <slot><p v-if="description">{{ description }}</p></slot>
    <span v-if="link?.external" :id="`${id}-hint`" class="hint">(opens in a new tab)</span>
    <svg v-if="link" viewBox="0 0 24 24" aria-hidden="true">
      <path :d="link.external ? 'M6 18 18 6M8 6H18V16' : 'M3 12H20M12 4 20 12 12 20'" />
    </svg>
  </component>
</template>

<style scoped>
.simple-card{display:flex;flex-direction:column;position:relative;min-height:280px;padding:26px;border-radius:6px;background:var(--card);color:var(--ink);text-decoration:none;box-shadow:0 10px 24px rgba(0,0,0,.08);transition:box-shadow .15s,transform .15s}
h3{font:500 26px/1.5 Inter,system-ui,sans-serif;margin:0;overflow-wrap:anywhere}
.center{text-align:center}
p,:slotted(p){margin:10px 0 0;color:var(--mute);white-space:pre-line;overflow-wrap:anywhere}
:slotted(ol){margin:10px 0 0;padding-inline-start:26px;overflow-wrap:anywhere}
svg{width:24px;height:24px;margin:auto 6px 6px auto;flex:none;fill:none;stroke:currentColor;stroke-width:1.75;transition:transform .15s}
.hint{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap} /* read aloud by screen readers */
a.simple-card:hover{box-shadow:0 14px 32px rgba(0,0,0,.16)}
a.simple-card:hover h3{text-decoration:underline;text-decoration-thickness:1.5px;text-underline-offset:4px}
a.simple-card:hover svg{transform:translateX(4px)}
a.simple-card:focus-visible{outline:3px solid var(--red);outline-offset:3px}
@media(prefers-reduced-motion:reduce){.simple-card,svg{transition:none}a.simple-card:hover svg{transform:none}}
</style>
