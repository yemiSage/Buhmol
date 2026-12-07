<script setup lang="ts">
import { BIcon } from '@/components/ui'
import { homeSection } from '@/layouts/public/site'

import ArrowLink from '../parts/ArrowLink.vue'
import SectionHeading from '../parts/SectionHeading.vue'

const weekdays = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
const days = Array.from({ length: 21 }, (_, index) => index + 1)
</script>

<template>
  <section aria-labelledby="why-title" class="bg-surface-sunken py-24">
    <div class="ds-container">
      <SectionHeading id="why-title" eyebrow="Why Buhmol" title="Billboard booking, made easy">
        No calls, no quotes, no weeks of waiting. Find your screen, see the price and book online.
        Everything you need, in one sitting.
        <template #action>
          <ArrowLink :to="homeSection('#how-it-works')">See how booking works</ArrowLink>
        </template>
      </SectionHeading>

      <ul class="benefit-grid mt-12 grid gap-5 md:grid-cols-3 lg:mt-16 lg:gap-6">
        <li class="benefit-card">
          <div class="benefit-visual" aria-hidden="true">
            <div class="mini-window calendar-preview">
              <div class="mini-header">
                <BIcon name="calendar" :size="16" class="text-accent-purple" />
                <span>Choose your dates</span>
                <span class="status-dot" />
              </div>
              <div class="mini-calendar">
                <span v-for="(day, index) in weekdays" :key="`weekday-${index}`" class="weekday">{{
                  day
                }}</span>
                <span
                  v-for="day in days"
                  :key="day"
                  :class="[
                    'calendar-day',
                    day >= 8 && day <= 14 && 'selected-day',
                    (day === 3 || day === 18) && 'unavailable-day',
                  ]"
                  >{{ day }}</span
                >
              </div>
              <div class="availability-note">
                <span class="status-dot" /> Available for your next big idea
              </div>
            </div>
          </div>
          <div class="benefit-copy">
            <h3 class="text-heading-md text-default">Live availability</h3>
            <p class="mt-3 text-body text-pretty text-subtle">
              See which dates have free slots on every screen. Pick the ones that work for you.
            </p>
          </div>
        </li>

        <li class="benefit-card">
          <div class="benefit-visual" aria-hidden="true">
            <div class="mini-window pricing-preview">
              <div class="mini-header">
                <BIcon name="receipt" :size="16" class="text-accent-purple" />
                <span>Your booking, at a glance</span>
                <span class="mini-square" />
              </div>
              <div class="quote-lines">
                <div><span>Admiralty Way, Lekki</span><BIcon name="location" :size="12" /></div>
                <div><span>Duration</span><strong>7 days</strong></div>
                <div><span>Slots per loop</span><strong>1 slot</strong></div>
              </div>
              <div class="quote-total"><span>Total</span><strong>₦520,000</strong></div>
              <div class="preview-cta">See your price <BIcon name="arrowRight" :size="16" /></div>
            </div>
          </div>
          <div class="benefit-copy">
            <h3 class="text-heading-md text-default">Prices on the page</h3>
            <p class="mt-3 text-body text-pretty text-subtle">
              Know the cost before you commit. Your dates, your slots, one clear total. No chasing
              quotes.
            </p>
          </div>
        </li>

        <li class="benefit-card">
          <div class="benefit-visual" aria-hidden="true">
            <div class="mini-window payment-preview">
              <div class="mini-header">
                <BIcon name="lock" :size="16" class="text-accent-purple" />
                <span>Choose how to pay</span>
                <span class="mini-square" />
              </div>
              <div class="payment-options">
                <div class="payment-option active-payment">
                  <BIcon name="payment" :size="16" /><span>Debit or credit card</span
                  ><BIcon name="success" :size="16" variant="bold" />
                </div>
                <div class="payment-option">
                  <BIcon name="company" :size="16" /><span>Bank transfer</span
                  ><span class="radio-circle" />
                </div>
                <div class="payment-option">
                  <BIcon name="phone" :size="16" /><span>USSD</span><span class="radio-circle" />
                </div>
              </div>
              <div class="payment-note">
                <BIcon name="security" :size="12" /> A few taps. You're all set.
              </div>
            </div>
          </div>
          <div class="benefit-copy">
            <h3 class="text-heading-md text-default">Pay your way</h3>
            <p class="mt-3 text-body text-pretty text-subtle">
              Pay online by card, bank transfer or USSD. Choose what’s easiest and finish your
              booking.
            </p>
          </div>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.benefit-card {
  min-width: 0;
  padding: 6px;
  border-radius: 30px;
  background: var(--ds-surface);
  box-shadow: 0 12px 32px -24px rgb(25 24 45 / 0.2);
}
.benefit-visual {
  display: flex;
  height: 256px;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border-radius: 24px;
  background: var(--ds-background-accent-purple-subtlest);
  padding: 24px 20px;
}
.benefit-copy {
  padding: 24px 20px 30px;
  text-align: center;
}
.mini-window {
  width: 100%;
  max-width: 280px;
  border: 1px solid var(--ds-border);
  border-radius: 16px;
  background: var(--ds-surface);
  color: var(--ds-text);
  box-shadow: 0 12px 24px -14px rgb(50 35 85 / 0.22);
  font-size: 11px;
}
.mini-header {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 14px 12px;
  border-bottom: 1px solid var(--ds-border);
  font-weight: 600;
}
.mini-header > :last-child {
  margin-left: auto;
}
.status-dot {
  width: 6px;
  height: 6px;
  flex-shrink: 0;
  border-radius: 50%;
  background: var(--ds-text-accent-green);
}
.mini-square {
  width: 11px;
  height: 11px;
  border-radius: 4px;
  background: var(--ds-background-accent-purple-subtlest);
}
.mini-calendar {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  padding: 10px 12px 6px;
  text-align: center;
  row-gap: 3px;
}
.weekday {
  padding-bottom: 5px;
  color: var(--ds-text-subtlest);
  font-size: 9px;
}
.calendar-day {
  display: grid;
  height: 24px;
  place-items: center;
}
.selected-day {
  color: var(--ds-text-inverse);
  background: var(--ds-background-accent-green-bolder);
}
.selected-day:nth-child(15) {
  border-radius: 6px 0 0 6px;
}
.selected-day:nth-child(21) {
  border-radius: 0 6px 6px 0;
}
.unavailable-day {
  color: var(--ds-text-disabled);
  text-decoration: line-through;
}
.availability-note {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 12px 14px;
  color: var(--ds-text-subtle);
  font-size: 9px;
}
.quote-lines {
  display: grid;
  gap: 9px;
  padding: 12px;
  color: var(--ds-text-subtle);
  font-size: 10px;
}
.quote-lines > div,
.quote-total {
  display: flex;
  justify-content: space-between;
  gap: 6px;
}
.quote-lines strong {
  font-weight: 500;
  color: var(--ds-text);
}
.quote-total {
  align-items: center;
  margin: 0 12px;
  padding: 10px 0;
  border-top: 1px dashed var(--ds-border);
}
.quote-total strong {
  font-size: 18px;
  letter-spacing: -0.5px;
}
.preview-cta {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin: 0 10px 10px;
  padding: 9px;
  border-radius: 8px;
  background: var(--ds-background-accent-green-bolder);
  color: var(--ds-text-inverse);
  font-weight: 500;
}
.payment-options {
  display: grid;
  gap: 7px;
  padding: 12px;
}
.payment-option {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 8px;
  border: 1px solid var(--ds-border);
  border-radius: 8px;
  font-size: 10px;
}
.payment-option > :last-child {
  margin-left: auto;
}
.active-payment {
  border-color: var(--ds-text-accent-green);
  background: var(--ds-background-accent-green-subtlest);
  color: var(--ds-text-accent-green);
}
.radio-circle {
  width: 12px;
  height: 12px;
  border: 1px solid var(--ds-border);
  border-radius: 50%;
}
.payment-note {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 0 10px 12px;
  font-size: 9px;
  color: var(--ds-text-subtle);
}
@media (min-width: 64rem) {
  .payment-preview {
    transform: rotate(3deg);
  }
  .calendar-preview {
    transform: rotate(-2deg);
  }
}
</style>
