<script setup lang="ts">
import { BIcon } from '@/components/ui'

import BillboardPoster from '../scene/BillboardPoster.vue'
import { creatives } from '../scene/scene-data'

/**
 * OPEN: placeholder quote. Kola Foods is a fictional company from the mock data. Replace with a
 * real customer's words, and their permission, before launch.
 */
</script>

<template>
  <section aria-label="What advertisers say" class="pb-16 lg:pb-24">
    <div class="ds-container">
      <div class="grid gap-4 lg:grid-cols-5">
        <div class="aspect-4/3 overflow-hidden rounded-2xl lg:col-span-2 lg:aspect-auto">
          <BillboardPoster
            :creative="creatives.kola"
            label="Illustration: a Kola Foods ad on a billboard at night."
          />
        </div>

        <figure
          class="flex flex-col justify-between gap-10 rounded-2xl bg-accent-green-bolder p-8 text-inverse sm:p-10 lg:col-span-3 lg:p-14"
        >
          <BIcon name="quote" variant="bold" :size="32" class="opacity-60" />
          <blockquote class="text-heading-md font-medium text-pretty sm:text-heading-xl">
            We booked two slots on Admiralty Way on a Tuesday night and our ad was approved two days
            later. Seeing the booking move from review to live took the guesswork out of it.
          </blockquote>
          <figcaption class="flex items-center gap-3">
            <span
              class="grid size-10 place-items-center rounded-full bg-accent-green-subtler text-heading-xs text-accent-green"
              aria-hidden="true"
            >
              TB
            </span>
            <div>
              <p class="text-heading-sm">Tunde Bakare</p>
              <p class="text-body opacity-75">Owner, Kola Foods</p>
            </div>
          </figcaption>
        </figure>
      </div>
    </div>
  </section>
</template>
