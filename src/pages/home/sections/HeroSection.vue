<script setup lang="ts">
import { LOOP } from '@/lib/pricing'

import BillboardFilm from '../hero3d/BillboardFilm.vue'
import type { BillboardCopy } from '../hero3d/screen-content'

/**
 * Hero: a full-frame film of a Buhmol billboard on a Lagos street, shot on photographs. The page on
 * the screen is the headline, so the same words sit in the DOM for screen readers and search.
 * Visible text and calls to action over the film come in a later pass.
 */
const copy: BillboardCopy = {
  eyebrow: 'Book screen time online',
  lines: ['Put your ad on the', 'busiest roads in Lagos'],
  nav: ['Locations', 'Pricing', 'How it works', 'FAQ'],
  cta: 'Book a slot',
  stats: [
    { label: ['Plays a day,', 'per slot'], value: String(LOOP.loopsPerDay) },
    { label: ['Slots in', 'every loop'], value: String(LOOP.slotsPerLoop) },
    { label: ['Seconds', 'per play'], value: String(LOOP.slotSeconds) },
    { label: ['Screens', 'across'], value: 'Lagos' },
  ],
}
</script>

<template>
  <section aria-labelledby="hero-title" class="relative">
    <h1 id="hero-title" class="sr-only">{{ copy.lines.join(' ') }}</h1>
    <p class="sr-only">
      Book screen time on a digital billboard in one sitting. Pick a screen and your dates, upload
      your ad and pay online.
    </p>
    <div class="h-[min(78svh,125vw)] min-h-105 sm:h-[min(86svh,62vw)] sm:min-h-130">
      <BillboardFilm
        :copy="copy"
        label="A Buhmol digital billboard above the shops on a busy Lagos street at sunset, with yellow danfo buses and people walking past. The screen shows the headline: put your ad on the busiest roads in Lagos."
      />
    </div>
  </section>
</template>
