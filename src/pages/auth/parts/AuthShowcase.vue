<script setup lang="ts">
import { BLozenge } from '@/components/ui'
import BillboardPoster from '@/pages/home/scene/BillboardPoster.vue'
import { creatives } from '@/pages/home/scene/scene-data'

/**
 * The right half of the auth overlay: the product, not a stock photo. A billboard at night with
 * the house ad, and a booking summary like the one customers get. Decorative, so hidden from
 * screen readers; the form carries everything that matters.
 */
const SLOTS = 8
const booked = new Set([3, 4])
</script>

<template>
  <aside class="relative flex-col overflow-hidden rounded-xl" aria-hidden="true">
    <BillboardPoster :creative="creatives.house" label="" class="absolute! inset-0" />

    <div class="relative flex flex-col gap-3 p-8 xl:p-10">
      <p class="text-body-sm font-semibold tracking-wide text-inverse/70 uppercase">
        Digital billboards · Lagos
      </p>
      <p class="max-w-sm text-heading-xl text-balance text-inverse">
        Book a screen in minutes. Watch your ad go live the same week.
      </p>
    </div>

    <div
      class="relative mt-auto mr-auto mb-8 ml-8 flex w-[min(22rem,calc(100%-4rem))] flex-col gap-4 rounded-xl bg-surface p-5 shadow-overlay xl:mb-10 xl:ml-10"
    >
      <div class="flex items-start justify-between gap-3">
        <div class="flex min-w-0 flex-col">
          <p class="text-heading-xs text-default">Admiralty Way, Lekki</p>
          <p class="text-body-sm text-subtlest">BHM-4K7Q2M · 7 days</p>
        </div>
        <BLozenge appearance="success" pulse>Live</BLozenge>
      </div>
      <div class="flex flex-col gap-2">
        <div class="grid grid-cols-8 gap-1">
          <span
            v-for="slot in SLOTS"
            :key="slot"
            :class="[
              'h-2 rounded-full',
              booked.has(slot) ? 'bg-accent-green-bolder' : 'bg-accent-gray-subtlest',
            ]"
          />
        </div>
        <p class="text-body-sm text-subtle">
          2 of 8 slots in every 2-minute loop · about 1,440 plays a day
        </p>
      </div>
    </div>
  </aside>
</template>
