<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'

import { BButton } from '@/components/ui'
import { formatNaira, formatNumber } from '@/lib/money'
import type { Kobo, SlotPackage } from '@/types/domain'

/** One slot package with its rate for the chosen length. `featured` is the dark, full-screen card. */
defineProps<{
  pkg: SlotPackage
  price: Kobo
  per: string
  to: RouteLocationRaw
  featured?: boolean
}>()
</script>

<template>
  <article
    :class="[
      'flex flex-col rounded-xl p-6',
      featured
        ? 'bg-accent-green-bolder text-inverse'
        : 'border border-canvas bg-surface text-default',
    ]"
  >
    <div class="flex items-center justify-between gap-2">
      <h3 class="text-heading-md">{{ pkg.name }}</h3>
      <span
        v-if="featured"
        class="rounded-full bg-accent-green-subtler px-2 py-0.5 text-body-sm font-semibold text-accent-green"
      >
        Whole screen
      </span>
    </div>
    <p :class="['mt-1 text-body', featured ? 'opacity-75' : 'text-subtle']">
      {{ pkg.slots }} {{ pkg.slots === 1 ? 'slot' : 'slots' }} ·
      {{ Math.round(pkg.share * 1000) / 10 }}% of screen time
    </p>

    <p class="mt-6 text-metric-lg tabular-nums">{{ formatNaira(price) }}</p>
    <p :class="['text-body', featured ? 'opacity-75' : 'text-subtlest']">for {{ per }}</p>

    <ul
      :class="[
        'mt-6 space-y-2 border-t pt-5 text-body',
        featured ? 'border-inverse/20' : 'border-default',
      ]"
    >
      <li>About {{ formatNumber(pkg.playsPerDay) }} plays a day</li>
      <li>
        {{
          pkg.slots === 8
            ? 'On screen all day, every day'
            : pkg.slots === 1
              ? 'Plays once every 2 minutes'
              : `Plays ${pkg.slots} times every 2 minutes`
        }}
      </li>
    </ul>

    <BButton :to="to" :appearance="featured ? 'default' : 'bold'" full-width class="mt-8">
      Book {{ pkg.name.toLowerCase() }}
    </BButton>
  </article>
</template>
