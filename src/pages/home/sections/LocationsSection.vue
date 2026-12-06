<script setup lang="ts">
import { computed, toRef } from 'vue'

import { BEmptyState, BErrorState, BSkeleton } from '@/components/ui'
import { useDelayedFlag } from '@/composables/useDebounced'
import type { QueryStatus } from '@/composables/useQuery'
import type { ApiError } from '@/lib/errors'
import type { Location } from '@/types/domain'

import LocationCard from '../parts/LocationCard.vue'
import SectionHeading from '../parts/SectionHeading.vue'

const props = defineProps<{
  locations: Location[] | null
  status: QueryStatus
  error: ApiError | null
}>()
defineEmits<{ retry: [] }>()

const loading = computed(() => props.status === 'loading' && props.locations === null)
// Skeletons only after 150ms, so a fast response never flashes them (INTERACTION_GUIDELINES.md).
const showSkeletons = useDelayedFlag(toRef(() => loading.value))
</script>

<template>
  <section id="locations" aria-labelledby="locations-title" class="scroll-mt-20 pb-16 lg:pb-24">
    <div class="ds-container">
      <SectionHeading id="locations-title" eyebrow="Locations" title="Where your ad can play">
        Each screen runs 24 hours a day on a busy Lagos road. Active screens can be booked now.
        Coming soon screens open for booking once they go live.
      </SectionHeading>

      <div class="mt-12" :aria-busy="loading || undefined">
        <BErrorState
          v-if="status === 'error' && error && !locations"
          :error="error"
          title="We couldn't load the locations"
          @retry="$emit('retry')"
        />

        <BEmptyState
          v-else-if="locations && locations.length === 0"
          icon="screen"
          title="No screens to show yet"
          description="Our first screens are being set up. Check back soon."
        />

        <ul v-else-if="locations" class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <li v-for="location in locations" :key="location.id" class="flex">
            <LocationCard :location="location" class="w-full" />
          </li>
        </ul>

        <ul v-else-if="showSkeletons" class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <li
            v-for="index in 3"
            :key="index"
            class="overflow-hidden rounded-xl border border-canvas bg-surface"
          >
            <div class="aspect-3/2">
              <BSkeleton height="100%" class="h-full" />
            </div>
            <div class="space-y-3 p-5">
              <BSkeleton width="70%" height="1.25rem" />
              <BSkeleton width="40%" />
              <div class="grid grid-cols-2 gap-4 pt-4">
                <BSkeleton height="2rem" />
                <BSkeleton height="2rem" />
              </div>
              <BSkeleton width="50%" height="2.5rem" class="mt-2" />
            </div>
          </li>
        </ul>
        <!-- Under 150ms: hold the space so the page doesn't jump when cards arrive. -->
        <div v-else class="min-h-96" />
      </div>
    </div>
  </section>
</template>
