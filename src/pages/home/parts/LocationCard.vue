<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'

import { BIcon, BLozenge } from '@/components/ui'
import { useRouteExists } from '@/composables/usePlannedRoute'
import { LOCATION_STATUS } from '@/lib/location-status'
import { formatNaira, formatNumber } from '@/lib/money'
import type { Location } from '@/types/domain'

/**
 * A location on the home page. The whole card opens the location page once that page exists
 * (Phase 1, Location detail). Coming soon locations say they can't be booked yet (BC-03).
 */
const props = defineProps<{ location: Location }>()

const routeExists = useRouteExists()
const href = computed(() => `/locations/${props.location.slug}`)
const linked = computed(() => routeExists(href.value))
const status = computed(() => LOCATION_STATUS[props.location.status])
const photo = computed(() => props.location.photos[0])
</script>

<template>
  <article
    class="group relative flex flex-col overflow-hidden rounded-xl border border-canvas bg-surface transition-shadow duration-200 has-[a:hover]:shadow-overlay"
  >
    <div class="relative aspect-3/2 bg-neutral">
      <img
        v-if="photo"
        :src="photo.url"
        :alt="photo.alt"
        loading="lazy"
        decoding="async"
        class="size-full object-cover"
      />
      <BLozenge :appearance="status.appearance" class="absolute top-3 left-3">
        {{ status.label }}
      </BLozenge>
    </div>

    <div class="flex flex-1 flex-col p-5">
      <h3 class="text-heading-md text-default">
        <RouterLink
          v-if="linked"
          :to="href"
          class="rounded-xs after:absolute after:inset-0 after:content-['']"
        >
          {{ location.name }}
        </RouterLink>
        <template v-else>{{ location.name }}</template>
      </h3>
      <p class="mt-1 flex items-center gap-1.5 text-body text-subtle">
        <BIcon name="location" :size="16" class="text-icon-subtlest" />
        {{ location.area }}
      </p>

      <dl class="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-default pt-4 text-body">
        <div>
          <dt class="text-body-sm text-subtlest">Screen</dt>
          <dd class="mt-0.5 text-default">{{ location.screenSize }}, {{ location.orientation }}</dd>
        </div>
        <div>
          <dt class="text-body-sm text-subtlest">Audience</dt>
          <dd class="mt-0.5 text-default">
            {{
              location.estimatedDailyAudience
                ? `About ${formatNumber(location.estimatedDailyAudience)} a day`
                : 'Not measured yet'
            }}
          </dd>
        </div>
      </dl>

      <div class="mt-auto flex items-end justify-between gap-4 pt-5">
        <p v-if="location.status === 'active'" class="text-body-sm text-subtlest">
          From
          <span class="block text-metric-sm text-default tabular-nums">
            {{ formatNaira(location.fromPricePerMonth) }}
          </span>
          per slot, per month
        </p>
        <p v-else class="text-body text-subtle">Opens for booking when the screen goes live.</p>
        <BIcon
          v-if="linked"
          name="arrowRight"
          :size="20"
          class="shrink-0 text-icon-subtle transition-transform duration-150 group-has-[a:hover]:translate-x-0.5"
        />
      </div>
    </div>
  </article>
</template>
