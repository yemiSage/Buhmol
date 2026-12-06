<script setup lang="ts">
import { ref } from 'vue'

import { BButton } from '@/components/ui'

import DsSection from '../DsSection.vue'
import DsSpecimen from '../DsSpecimen.vue'

const curves = [
  {
    name: 'out-practical',
    token: '--ds-easing-out-practical',
    use: 'Things entering: menus, toasts, modals',
  },
  { name: 'in-practical', token: '--ds-easing-in-practical', use: 'Things leaving' },
  {
    name: 'inout-bold',
    token: '--ds-easing-inout-bold',
    use: 'Large surfaces: modal blanket, panels',
  },
  {
    name: 'out-quart',
    token: '--ds-easing-out-quart',
    use: 'Things sliding into place: tab indicator, switch thumb',
  },
]
// Mirrors --ds-duration-* in tokens.css.
const durations = [
  { name: 'instant', ms: 0, use: 'State that must not lag, like selection' },
  { name: 'xxshort', ms: 50, use: 'Hover colour changes' },
  { name: 'xshort', ms: 100, use: 'Press scale, checkbox tick' },
  { name: 'short', ms: 150, use: 'Tooltips, small fades, buttons' },
  { name: 'medium', ms: 200, use: 'Menus, switches, tab indicator' },
  { name: 'long', ms: 250, use: 'Modals and toasts entering' },
  { name: 'xlong', ms: 400, use: 'Large panels, bottom sheets' },
  { name: 'xxlong', ms: 600, use: 'Rare. Long, deliberate moves' },
]
const played = ref(false)
</script>

<template>
  <DsSection
    id="motion"
    title="Motion"
    description="Motion explains a change, it never decorates. Short, practical curves from Atlassian, with Affect UI's micro-interactions on top. Everything respects reduced motion."
  >
    <DsSpecimen
      title="Easing"
      note="Press play to compare. With reduced motion on, the boxes jump straight to the end."
    >
      <div class="flex flex-col gap-4">
        <div
          v-for="c in curves"
          :key="c.name"
          class="grid items-center gap-2 md:grid-cols-[14rem_1fr]"
        >
          <div class="flex flex-col">
            <code class="text-code text-default">{{ c.name }}</code>
            <span class="text-body-sm text-subtlest">{{ c.use }}</span>
          </div>
          <div class="relative h-8 rounded-md bg-neutral">
            <span
              class="absolute top-1 left-1 size-6 rounded-sm bg-brand-bold transition-transform duration-600"
              :style="{
                transitionTimingFunction: `var(${c.token})`,
                transform: played ? 'translateX(calc(min(60vw, 40rem) - 2rem))' : 'none',
              }"
            />
          </div>
        </div>
        <div>
          <BButton icon-before="video" @click="played = !played">{{
            played ? 'Reset' : 'Play'
          }}</BButton>
        </div>
      </div>
    </DsSpecimen>

    <DsSpecimen title="Duration">
      <ul class="grid gap-3 sm:grid-cols-4">
        <li
          v-for="d in durations"
          :key="d.name"
          class="flex flex-col gap-0.5 rounded-md bg-neutral p-3"
        >
          <code class="text-code text-default">{{ d.name }} · {{ d.ms }}ms</code>
          <span class="text-body-sm text-subtle">{{ d.use }}</span>
        </li>
      </ul>
    </DsSpecimen>
  </DsSection>
</template>
