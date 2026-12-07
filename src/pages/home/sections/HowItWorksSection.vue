<script setup lang="ts">
import { BIcon, type IconName } from '@/components/ui'
import { usePlannedRoute } from '@/composables/usePlannedRoute'

import ArrowLink from '../parts/ArrowLink.vue'

const planned = usePlannedRoute()
const steps: { title: string; body: string; icon: IconName }[] = [
  {
    title: 'Find your screen',
    body: 'Explore billboard locations across Lagos. Choose the screen on the roads your audience travels.',
    icon: 'location',
  },
  {
    title: 'Choose your dates and slots',
    body: 'Check live availability, pick your dates and choose your share of the loop. See your total straight away.',
    icon: 'calendar',
  },
  {
    title: 'Upload your ad and pay',
    body: 'Add your artwork or video, then pay online by card, bank transfer or USSD to complete your booking.',
    icon: 'upload',
  },
  {
    title: 'We check your ad',
    body: 'Every ad is screened before it plays. We email you when it is approved, or explain what to change so you can upload again.',
    icon: 'security',
  },
  {
    title: 'See your campaign go live',
    body: 'Your ad starts playing on your booked dates. We email you when it goes live, and you can follow its status in your dashboard.',
    icon: 'screen',
  },
]
</script>

<template>
  <section id="how-it-works" aria-labelledby="how-title" class="process-section scroll-mt-20 py-24">
    <div class="ds-container">
      <div class="process-panel">
        <div class="mx-auto max-w-xl text-center">
          <p class="process-eyebrow"><span aria-hidden="true" /> The process</p>
          <h2
            id="how-title"
            class="mt-5 text-display-md text-balance text-default lg:text-display-lg"
          >
            How it works
          </h2>
          <p class="mx-auto mt-4 max-w-md text-body-lg text-pretty text-subtle">
            From your first click to your first play. A few simple steps to put your business on the
            busiest roads in Lagos.
          </p>
        </div>

        <ol class="process-timeline">
          <li
            v-for="(step, index) in steps"
            :key="step.title"
            :class="['process-step', index % 2 === 1 && 'step-reversed']"
          >
            <div class="step-visual" aria-hidden="true">
              <span :class="['step-icon', index === 0 && 'first-step-icon']">
                <BIcon :name="step.icon" :size="24" />
              </span>
              <span class="step-number">{{ String(index + 1).padStart(2, '0') }}</span>
            </div>
            <span :class="['timeline-dot', index === 0 && 'first-dot']" aria-hidden="true" />
            <div class="step-copy">
              <span class="mobile-step-number" aria-hidden="true">{{
                String(index + 1).padStart(2, '0')
              }}</span>
              <h3 class="text-heading-sm text-default">{{ step.title }}</h3>
              <p class="mt-2 text-body text-pretty text-subtle">{{ step.body }}</p>
            </div>
          </li>
        </ol>

        <div class="mt-10 text-center">
          <ArrowLink :to="planned('/ad-specifications')">Read the ad specifications</ArrowLink>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.process-section {
  background: var(--ds-background-neutral-bold);
}
.process-panel {
  padding: 64px 24px;
  border-radius: 40px;
  background: var(--ds-surface);
}
.process-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: 1px solid var(--ds-border);
  border-radius: 999px;
  padding: 5px 10px;
  color: var(--ds-text-subtle);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.process-eyebrow span {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: currentColor;
}
.process-timeline {
  position: relative;
  max-width: 880px;
  margin: 48px auto 0;
}
.process-timeline::before {
  position: absolute;
  top: 64px;
  bottom: 64px;
  left: 20px;
  width: 2px;
  background: var(--ds-border);
  content: '';
}
.process-step {
  position: relative;
  display: grid;
  grid-template-columns: 40px minmax(0, 1fr);
  align-items: center;
  gap: 20px;
  min-height: 144px;
  padding: 24px 0;
}
.step-visual {
  position: relative;
  z-index: 1;
  grid-column: 1;
  grid-row: 1;
}
.step-icon {
  display: grid;
  width: 40px;
  height: 40px;
  place-items: center;
  border: 1px solid var(--ds-border);
  border-radius: 13px;
  background: var(--ds-surface-sunken);
  color: var(--ds-text);
  box-shadow: inset 0 0 0 4px var(--ds-surface);
}
.first-step-icon {
  background: var(--ds-background-neutral-bold);
  color: var(--ds-text-inverse);
}
.step-number,
.timeline-dot {
  display: none;
}
.step-copy {
  grid-column: 2;
  grid-row: 1;
}
.mobile-step-number {
  display: block;
  margin-bottom: 6px;
  color: var(--ds-text-subtlest);
  font-size: 10px;
  font-variant-numeric: tabular-nums;
}
@media (min-width: 48rem) {
  .process-panel {
    padding: 80px 40px;
    border-radius: 48px;
  }
  .process-timeline {
    margin-top: 56px;
  }
  .process-timeline::before {
    left: calc(50% - 1px);
    background: linear-gradient(
      var(--ds-background-accent-purple-subtler),
      var(--ds-border) 25%,
      var(--ds-border)
    );
  }
  .process-step {
    grid-template-columns: minmax(0, 1fr) 64px minmax(0, 1fr);
    gap: 0;
    padding: 24px 32px;
  }
  .process-step:first-child {
    border-radius: 28px;
    background: var(--ds-surface-sunken);
  }
  .step-visual {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 12px;
    padding-right: 12px;
  }
  .step-icon {
    width: 52px;
    height: 52px;
    border-radius: 17px;
  }
  .step-number {
    display: grid;
    width: 24px;
    height: 24px;
    place-items: center;
    border-radius: 7px;
    background: var(--ds-surface-sunken);
    color: var(--ds-text-subtle);
    font-size: 10px;
    font-variant-numeric: tabular-nums;
  }
  .process-step:first-child .step-number {
    background: var(--ds-surface);
  }
  .timeline-dot {
    z-index: 1;
    display: block;
    grid-column: 2;
    grid-row: 1;
    justify-self: center;
    width: 12px;
    height: 12px;
    border: 2px solid var(--ds-border);
    border-radius: 50%;
    background: var(--ds-surface);
  }
  .first-dot {
    border-color: var(--ds-text-accent-purple);
    box-shadow: 0 0 0 5px var(--ds-background-accent-purple-subtlest);
  }
  .step-copy {
    grid-column: 3;
    padding-left: 12px;
  }
  .step-reversed .step-visual {
    grid-column: 3;
    flex-direction: row-reverse;
    justify-content: flex-end;
    padding-right: 0;
    padding-left: 12px;
  }
  .step-reversed .step-copy {
    grid-column: 1;
    padding-right: 12px;
    padding-left: 0;
    text-align: right;
  }
  .mobile-step-number {
    display: none;
  }
}
</style>
