<script setup lang="ts">
import { homeSection } from '@/layouts/public/site'

import ArrowLink from '../parts/ArrowLink.vue'
import BookingMockup from '../parts/BookingMockup.vue'
import CheckList from '../parts/CheckList.vue'
import SectionHeading from '../parts/SectionHeading.vue'
</script>

<template>
  <section aria-labelledby="why-title" class="pb-16 lg:pb-24">
    <div class="ds-container">
      <SectionHeading
        id="why-title"
        eyebrow="Why Buhmol"
        title="Billboard advertising without the back and forth"
      >
        Booking a billboard in Lagos usually means calls, quotes and weeks of waiting. We put the
        screens, the prices and the calendar online, so you can book in one sitting.
        <template #action>
          <ArrowLink :to="homeSection('#how-it-works')">See how booking works</ArrowLink>
        </template>
      </SectionHeading>

      <div
        class="mt-12 grid items-center gap-12 rounded-2xl bg-accent-green-subtlest px-6 py-10 sm:px-10 lg:mt-16 lg:grid-cols-2 lg:gap-16 lg:p-16"
      >
        <div>
          <h3 class="text-heading-xl text-balance text-default">Book a screen in minutes</h3>
          <p class="mt-3 max-w-md text-body-lg text-subtle">
            Every screen shows which days have free slots. Choose your dates and how much of the
            loop you want, and see the total before you pay.
          </p>
          <div class="mt-8">
            <CheckList
              :items="[
                'Live availability for every screen',
                'Prices on the page, no quotes',
                'Pay online by card, transfer or USSD',
              ]"
            />
          </div>
        </div>
        <div class="pb-5">
          <BookingMockup />
        </div>
      </div>
    </div>
  </section>
</template>
