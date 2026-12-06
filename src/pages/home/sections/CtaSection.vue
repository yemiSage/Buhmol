<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'

import { BIcon } from '@/components/ui'
import { useRouteExists } from '@/composables/usePlannedRoute'
import { homeSection } from '@/layouts/public/site'
import type { Location } from '@/types/domain'

import BillboardPoster from '../scene/BillboardPoster.vue'
import { creatives } from '../scene/scene-data'

/**
 * Closing call to action: pick a screen and go straight to its availability. Until location pages
 * exist (Phase 1), it scrolls to the locations section instead.
 */
const props = defineProps<{ locations: Location[] | null }>()

const router = useRouter()
const routeExists = useRouteExists()

const bookable = computed(() => (props.locations ?? []).filter((l) => l.status === 'active'))
const slug = ref('')
watch(
  bookable,
  (list) => {
    if (!list.some((l) => l.slug === slug.value)) slug.value = list[0]?.slug ?? ''
  },
  { immediate: true },
)

function checkAvailability() {
  const path = `/locations/${slug.value}`
  void router.push(slug.value && routeExists(path) ? path : homeSection('#locations'))
}
</script>

<template>
  <section aria-labelledby="cta-title" class="pb-16 lg:pb-24">
    <div class="ds-container">
      <div
        class="grid items-center gap-10 overflow-hidden rounded-2xl bg-accent-gray-subtlest p-6 sm:p-10 lg:grid-cols-2 lg:gap-16 lg:p-14"
      >
        <div>
          <h2 id="cta-title" class="text-heading-xxl text-balance text-default lg:text-display-md">
            Your ad could be on a Lagos screen next week
          </h2>
          <p class="mt-4 max-w-md text-body-lg text-subtle">
            Choose a screen to see which days are free. Booking takes a few minutes, and you only
            pay once your dates and total are confirmed.
          </p>

          <form
            class="mt-8 flex max-w-lg flex-col gap-2 rounded-2xl bg-surface p-1.5 shadow-raised sm:flex-row sm:items-center sm:rounded-full"
            @submit.prevent="checkAvailability"
          >
            <label class="relative flex min-w-0 flex-1 items-center">
              <span class="sr-only">Location</span>
              <BIcon
                name="location"
                :size="20"
                class="pointer-events-none absolute left-3.5 text-icon-subtle"
              />
              <select
                v-model="slug"
                :disabled="!bookable.length"
                class="h-11 w-full min-w-0 cursor-pointer appearance-none rounded-full bg-transparent pr-10 pl-11 text-body-lg text-default outline-none focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-focused disabled:cursor-not-allowed disabled:text-subtlest"
              >
                <option v-if="!bookable.length" value="">Loading screens…</option>
                <option v-for="location in bookable" :key="location.id" :value="location.slug">
                  {{ location.name }}
                </option>
              </select>
              <BIcon
                name="chevronDown"
                :size="12"
                class="pointer-events-none absolute right-4 text-icon-subtle"
              />
            </label>
            <button
              type="submit"
              class="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-neutral-bold px-5 text-body-lg font-medium text-inverse transition-colors duration-150 hover:bg-neutral-bold-hovered active:bg-neutral-bold-pressed motion-safe:active:scale-[0.97]"
            >
              Check availability
            </button>
          </form>
        </div>

        <div class="aspect-4/3 overflow-hidden rounded-xl">
          <BillboardPoster
            :creative="creatives.house"
            label="Illustration: a billboard at night showing “This slot could be yours”."
          />
        </div>
      </div>
    </div>
  </section>
</template>
