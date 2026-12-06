<script setup lang="ts">
import { computed } from 'vue'

import { BButton } from '@/components/ui'
import { usePlannedRoute } from '@/composables/usePlannedRoute'
import { homeSection } from '@/layouts/public/site'
import { formatNaira } from '@/lib/money'
import type { Location } from '@/types/domain'

import HeroScene from '../scene/HeroScene.vue'

const props = defineProps<{ locations: Location[] | null }>()

const planned = usePlannedRoute()

/** "2 screens live in Lagos · 1 coming soon", from the API. Generic until it loads. */
const status = computed(() => {
  if (!props.locations?.length) return 'Digital billboards in Lagos'
  const live = props.locations.filter((location) => location.status === 'active').length
  const soon = props.locations.filter((location) => location.status === 'coming_soon').length
  const liveText = `${live} ${live === 1 ? 'screen' : 'screens'} live in Lagos`
  return soon ? `${liveText} · ${soon} coming soon` : liveText
})

const fromPrice = computed(() => {
  const prices = (props.locations ?? [])
    .filter((location) => location.status === 'active')
    .map((location) => location.fromPricePerMonth)
  return prices.length ? Math.min(...prices) : null
})
</script>

<template>
  <section aria-labelledby="hero-title" class="pt-8 pb-16 md:pt-12 lg:pb-24">
    <div class="ds-container flex flex-col items-center text-center">
      <p
        class="inline-flex items-center gap-2 rounded-full border border-canvas bg-surface/60 px-3 py-1 text-body-sm font-medium text-subtle motion-safe:animate-rise-in"
      >
        <span class="relative flex size-2">
          <span
            class="absolute inset-0 rounded-full bg-success-bold opacity-60 motion-safe:animate-ping"
          />
          <span class="relative size-2 rounded-full bg-success-bold" />
        </span>
        {{ status }}
      </p>

      <h1
        id="hero-title"
        class="mt-5 max-w-3xl text-heading-xxl text-balance text-default sm:text-display-md lg:text-display-lg"
      >
        Put your ad on the busiest roads in Lagos
      </h1>
      <p class="mt-4 max-w-2xl text-body-lg text-pretty text-subtle">
        Book screen time on a digital billboard in one sitting. Pick a screen and your dates, upload
        your ad and pay online. We check every ad and tell you when yours goes live.
      </p>

      <div class="mt-7 flex flex-wrap justify-center gap-3">
        <BButton
          :to="planned('/locations', homeSection('#locations'))"
          appearance="bold"
          size="lg"
          icon-after="arrowRight"
        >
          Book a slot
        </BButton>
        <BButton :to="homeSection('#pricing')" size="lg">See pricing</BButton>
      </div>
      <p v-if="fromPrice" class="mt-3 text-body-sm text-subtlest">
        Slots from {{ formatNaira(fromPrice) }} a month. No calls or quotes needed.
      </p>
    </div>

    <div class="ds-container mt-10 lg:mt-12">
      <HeroScene />
    </div>
  </section>
</template>
