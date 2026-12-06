<script setup lang="ts">
import { BIcon, type IconName } from '@/components/ui'

import SectionHeading from '../parts/SectionHeading.vue'

const features: { icon: IconName; title: string; body: string }[] = [
  {
    icon: 'security',
    title: 'Screened before it plays',
    body: 'Every ad is checked by AI against our advertising policy. Anything unclear goes to a person. Nothing plays until it is approved.',
  },
  {
    icon: 'receipt',
    title: 'Prices you can see',
    body: 'Rates for every screen and length of booking are on the site. You see the total for your dates before you pay.',
  },
  {
    icon: 'loop',
    title: 'A fair share of the loop',
    body: 'Each screen plays a 2-minute loop of eight 15-second slots, so one slot shows your ad about 720 times a day.',
  },
]
</script>

<template>
  <section aria-labelledby="features-title" class="pb-16 lg:pb-24">
    <div class="ds-container">
      <SectionHeading
        id="features-title"
        eyebrow="Built for advertisers"
        title="Certainty at every step"
        centered
      />
      <ul class="mt-12 grid gap-4 md:grid-cols-3">
        <li
          v-for="feature in features"
          :key="feature.title"
          class="rounded-xl border border-canvas bg-surface p-6 lg:p-8"
        >
          <span
            class="grid size-10 place-items-center rounded-lg bg-accent-green-subtlest text-icon-accent-green"
          >
            <BIcon :name="feature.icon" :size="20" />
          </span>
          <h3 class="mt-5 text-heading-md text-default">{{ feature.title }}</h3>
          <p class="mt-2 text-body-lg text-subtle">{{ feature.body }}</p>
        </li>
      </ul>
    </div>
  </section>
</template>
