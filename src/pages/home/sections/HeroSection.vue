<script setup lang="ts">
import { RouterLink } from 'vue-router'

import { BIcon } from '@/components/ui'
import { usePlannedRoute } from '@/composables/usePlannedRoute'
import { homeSection } from '@/layouts/public/site'
import { LOOP } from '@/lib/pricing'

import BillboardFilm from '../hero3d/BillboardFilm.vue'
import type { BillboardCopy } from '../hero3d/screen-content'

/**
 * Hero: a full-screen film of a Buhmol billboard on a Lagos street, with the headline and calls to
 * action over it. The billboard shows the promise; the text over the film says how it works, so
 * the two don't repeat each other. The header floats over the top (see PublicHeader).
 */
const planned = usePlannedRoute()
const bookRoute = planned('/locations', homeSection('#locations'))
const heroText = {
  heading: 'Billboard time in Lagos,\nbooked in minutes',
  description: `Pick a screen, choose your dates, upload your ad and pay online. Your ${LOOP.slotSeconds}-second spot plays ${LOOP.loopsPerDay} times a day.`,
}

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
  <section
    aria-labelledby="hero-title"
    class="relative h-svh min-h-150 overflow-hidden bg-[#1c140e] py-24"
  >
    <div class="absolute inset-0">
      <BillboardFilm
        :copy="copy"
        :focus="0.31"
        label="A Buhmol digital billboard above the shops on a busy Lagos street at sunset, with yellow danfo buses and people walking past. The screen reads: put your ad on the busiest roads in Lagos."
      />
    </div>

    <!-- Light edge gradients support the white text while keeping the street scene visible. -->
    <div class="hero-overlay pointer-events-none absolute inset-0" aria-hidden="true" />

    <div
      class="ds-container pointer-events-none absolute inset-x-0 bottom-0 z-10 flex flex-col items-center pb-24 text-center"
    >
      <h1
        id="hero-title"
        class="max-w-full text-[clamp(2.5rem,5.6vw,5.25rem)] leading-[0.98] font-normal tracking-[-0.045em] whitespace-pre-line text-balance wrap-anywhere text-white"
      >
        {{ heroText.heading }}
      </h1>
      <p class="mt-5 max-w-[46ch] text-body-lg text-pretty text-white/75">
        {{ heroText.description }}
      </p>
      <div class="pointer-events-auto mt-8 flex flex-wrap items-center justify-center gap-3">
        <RouterLink :to="bookRoute" class="hero-cta bg-white text-[#16110d] hover:bg-white/90">
          Book a slot
          <BIcon name="arrowRight" :size="16" />
        </RouterLink>
        <RouterLink
          :to="homeSection('#how-it-works')"
          class="hero-cta border border-white/20 bg-white/10 text-white backdrop-blur-md hover:bg-white/15"
        >
          How it works
        </RouterLink>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero-overlay {
  background:
    linear-gradient(180deg, rgb(14 9 5 / 0.25), transparent 20%),
    linear-gradient(0deg, rgb(14 9 5 / 0.6), rgb(14 9 5 / 0.3) 30%, transparent 55%);
}
.hero-cta {
  display: inline-flex;
  height: 3rem;
  align-items: center;
  gap: 0.5rem;
  border-radius: 9999px;
  padding-inline: 1.5rem;
  font-size: var(--text-body);
  font-weight: 500;
  transition: background-color 150ms;
}
.hero-cta:focus-visible {
  outline: 2px solid white;
  outline-offset: 3px;
}
</style>
