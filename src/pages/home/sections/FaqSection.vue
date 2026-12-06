<script setup lang="ts">
import { BIcon } from '@/components/ui'
import { usePlannedRoute } from '@/composables/usePlannedRoute'

import ArrowLink from '../parts/ArrowLink.vue'

/**
 * Answers from the PRD. Where Buhmol hasn't decided yet (cancellation deadline, refund amounts,
 * ad specifications), the answer says what the person can rely on without promising specifics.
 */
const planned = usePlannedRoute()

const questions = [
  {
    q: 'How does booking work?',
    a: 'Pick a location, choose how many slots you want and your dates, upload your ad and pay online. Your ad is then screened. You get an email when it is approved and again when it goes live.',
  },
  {
    q: 'What is a slot?',
    a: 'Each screen plays a 2-minute loop split into eight 15-second slots. One slot shows your ad once per loop, about 720 times a day. A 30-second ad uses two slots.',
  },
  {
    q: 'How do I pay?',
    a: 'Online, through our payment partner, by card, bank transfer or USSD. Your booking is confirmed once the payment clears, and your receipt is emailed to you and kept in your account.',
  },
  {
    q: 'Who checks my ad, and what if it is rejected?',
    a: 'Every ad is screened by AI against our advertising policy before anyone approves it. If the result is unclear, a person on our team reviews it. If your ad is rejected, you see the reason and can upload a new one for the same booking.',
  },
  {
    q: 'Can I cancel a booking?',
    a: 'Yes, from your bookings page, up to a set number of days before your start date. Refunds follow our cancellation policy and go back through the payment gateway. A booking can’t be cancelled online once it is live.',
  },
  {
    q: 'What files can I upload?',
    a: 'Each screen lists the formats, size and length it accepts. When you upload, we check your file against them straight away, so you know it will play before you pay.',
  },
  {
    q: 'Can I book a screen marked Coming soon?',
    a: 'Not yet. You can see its details now, and booking opens as soon as the screen goes live.',
  },
]
</script>

<template>
  <section id="faq" aria-labelledby="faq-title" class="scroll-mt-20 pb-16 lg:pb-24">
    <div class="ds-container grid gap-10 lg:grid-cols-5 lg:gap-16">
      <div class="lg:col-span-2">
        <p class="flex items-center gap-2 text-body-sm font-semibold text-accent-green">
          <span class="size-1.5 rounded-full bg-current" aria-hidden="true" />
          FAQ
        </p>
        <h2
          id="faq-title"
          class="mt-3 text-heading-xxl text-balance text-default lg:text-display-md"
        >
          Questions, answered
        </h2>
        <p class="mt-4 max-w-sm text-body-lg text-subtle">
          Can’t find what you need? Send us a message and we’ll get back to you.
        </p>
        <div class="mt-4">
          <ArrowLink :to="planned('/contact')">Contact us</ArrowLink>
        </div>
      </div>

      <div class="border-t border-canvas lg:col-span-3">
        <details
          v-for="(item, index) in questions"
          :key="item.q"
          name="faq"
          class="group border-b border-canvas"
          :open="index === 0"
        >
          <summary
            class="flex cursor-pointer list-none items-center justify-between gap-6 rounded-md py-5 text-heading-sm text-default [&::-webkit-details-marker]:hidden"
          >
            {{ item.q }}
            <span
              class="grid size-8 shrink-0 place-items-center rounded-full bg-surface text-icon-subtle transition-transform duration-200 ease-out-quart group-open:rotate-45"
              aria-hidden="true"
            >
              <BIcon name="add" :size="16" />
            </span>
          </summary>
          <p class="max-w-prose pr-14 pb-6 text-body-lg text-subtle motion-safe:animate-rise-in">
            {{ item.a }}
          </p>
        </details>
      </div>
    </div>
  </section>
</template>
