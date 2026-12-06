<script setup lang="ts">
import { usePlannedRoute } from '@/composables/usePlannedRoute'

import ArrowLink from '../parts/ArrowLink.vue'
import BookingSteps from '../parts/BookingSteps.vue'
import CheckList from '../parts/CheckList.vue'

const planned = usePlannedRoute()
</script>

<template>
  <section id="how-it-works" aria-labelledby="how-title" class="scroll-mt-20 pb-16 lg:pb-24">
    <div class="ds-container">
      <div
        class="grid items-center gap-12 rounded-2xl bg-accent-purple-subtlest px-6 py-10 sm:px-10 lg:grid-cols-2 lg:gap-16 lg:p-16"
      >
        <div class="order-last lg:order-first">
          <BookingSteps />
        </div>
        <div>
          <p class="flex items-center gap-2 text-body-sm font-semibold text-accent-green">
            <span class="size-1.5 rounded-full bg-current" aria-hidden="true" />
            How booking works
          </p>
          <h2 id="how-title" class="mt-3 text-heading-xl text-balance text-default">
            From upload to on air, you can see every step
          </h2>
          <p class="mt-3 max-w-md text-body-lg text-subtle">
            Pick a location, choose your dates, upload your ad and pay. Your booking then shows
            exactly where it is, from screening to the day it goes live.
          </p>
          <div class="mt-8">
            <CheckList
              :items="[
                'Every ad is screened before it plays',
                'If an ad is rejected, you see why and can upload a new one',
                'Emails when your ad is approved and when it goes live',
              ]"
            />
          </div>
          <div class="mt-8">
            <ArrowLink :to="planned('/ad-specifications')">Read the ad specifications</ArrowLink>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
