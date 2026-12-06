<script setup lang="ts">
import { computed, ref, toRef, watch } from 'vue'

import { BEmptyState, BErrorState, BSegmentedControl, BSelect, BSkeleton } from '@/components/ui'
import { useDelayedFlag } from '@/composables/useDebounced'
import { usePlannedRoute } from '@/composables/usePlannedRoute'
import { useQuery, type QueryStatus } from '@/composables/useQuery'
import { homeSection } from '@/layouts/public/site'
import type { ApiError } from '@/lib/errors'
import { api } from '@/services'
import type { DurationTier, Id, Location } from '@/types/domain'

import PackageCard from '../parts/PackageCard.vue'
import SectionHeading from '../parts/SectionHeading.vue'

/**
 * Pricing teaser (BC-01): the slot packages at one location, for a chosen booking length.
 * Prices are set per location by admins, so they come from the API, never from constants.
 */
const props = defineProps<{
  locations: Location[] | null
  locationsStatus: QueryStatus
  locationsError: ApiError | null
}>()
const emit = defineEmits<{ retryLocations: [] }>()

const planned = usePlannedRoute()

const bookable = computed(() => (props.locations ?? []).filter((l) => l.status === 'active'))
const locationId = ref<Id | ''>('')
watch(
  bookable,
  (list) => {
    if (!list.some((l) => l.id === locationId.value)) locationId.value = list[0]?.id ?? ''
  },
  { immediate: true },
)
const location = computed(() => bookable.value.find((l) => l.id === locationId.value))

const pricing = useQuery((id: Id) => api.pricing.getForLocation(id), {
  params: () => locationId.value || null,
})

const tierLabels: Record<DurationTier, { option: string; per: string }> = {
  day: { option: '1 day', per: '1 day' },
  week: { option: '1 week', per: '1 week' },
  month: { option: '1 month', per: '1 month' },
  quarter: { option: '3 months', per: '3 months' },
}
const tier = ref<DurationTier>('month')
const tierOptions = computed(() =>
  (pricing.data.value?.durations ?? []).map((d) => ({
    value: d.tier,
    label: tierLabels[d.tier].option,
  })),
)
const duration = computed(() => pricing.data.value?.durations.find((d) => d.tier === tier.value))

const packages = computed(() => {
  const data = pricing.data.value
  if (!data || !duration.value) return []
  // Rate card only (PRD 4.2: a package costs its slots × the per-slot rate). Totals for real
  // dates always come from api.pricing.quote.
  return [...data.packages]
    .sort((a, b) => a.slots - b.slots)
    .map((pkg) => ({ pkg, price: pkg.slots * duration.value!.pricePerSlot }))
})

const bookRoute = computed(() =>
  planned(
    location.value ? `/locations/${location.value.slug}` : '/locations',
    homeSection('#locations'),
  ),
)

const firstLoad = computed(
  () =>
    (props.locationsStatus === 'loading' && !props.locations) ||
    (pricing.status.value === 'loading' && !pricing.data.value),
)
const showSkeletons = useDelayedFlag(toRef(() => firstLoad.value))
</script>

<template>
  <section id="pricing" aria-labelledby="pricing-title" class="scroll-mt-20 pb-16 lg:pb-24">
    <div class="ds-container">
      <SectionHeading
        id="pricing-title"
        eyebrow="Pricing"
        title="Pay for the share of the screen you need"
      >
        Each slot is 15 seconds of a 2-minute loop. Prices are set per location, and your price
        summary shows the exact total for your dates before you pay.
      </SectionHeading>

      <div class="mt-12">
        <BErrorState
          v-if="locationsStatus === 'error' && locationsError && !locations"
          :error="locationsError"
          title="We couldn't load prices"
          size="compact"
          @retry="emit('retryLocations')"
        />

        <BEmptyState
          v-else-if="locations && bookable.length === 0"
          icon="receipt"
          title="Prices appear when the first screen opens"
          description="No screen can be booked yet. Check back soon."
          size="compact"
        />

        <template v-else>
          <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div class="w-full sm:max-w-72">
              <BSelect
                v-model="locationId"
                label="Location"
                :options="bookable.map((l) => ({ value: l.id, label: l.name }))"
                :disabled="!bookable.length"
              />
            </div>
            <BSegmentedControl
              v-if="tierOptions.length"
              v-model="tier"
              :options="tierOptions"
              label="Length of booking"
            />
          </div>

          <BErrorState
            v-if="pricing.status.value === 'error' && pricing.error.value"
            class="mt-8"
            :error="pricing.error.value"
            title="We couldn't load prices for this location"
            size="compact"
            @retry="pricing.refresh"
          />

          <ul
            v-else-if="packages.length"
            :class="[
              'mt-8 grid gap-4 transition-opacity duration-150 sm:grid-cols-2 lg:grid-cols-4',
              pricing.isLoading.value && 'opacity-60',
            ]"
            :aria-busy="pricing.isLoading.value || undefined"
          >
            <li v-for="{ pkg, price } in packages" :key="pkg.code" class="flex">
              <PackageCard
                :pkg="pkg"
                :price="price"
                :per="tierLabels[tier].per"
                :to="bookRoute"
                :featured="pkg.code === 'full'"
                class="w-full"
              />
            </li>
          </ul>

          <ul v-else-if="showSkeletons" class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <li
              v-for="index in 4"
              :key="index"
              class="space-y-4 rounded-xl border border-canvas bg-surface p-6"
            >
              <BSkeleton width="50%" height="1.25rem" />
              <BSkeleton width="70%" />
              <BSkeleton width="60%" height="2rem" class="pt-4" />
              <BSkeleton height="2.5rem" class="pt-8" />
            </li>
          </ul>
          <div v-else class="mt-8 min-h-96" />
        </template>
      </div>
    </div>
  </section>
</template>
