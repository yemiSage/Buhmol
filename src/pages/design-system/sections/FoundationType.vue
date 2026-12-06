<script setup lang="ts">
import DsSection from '../DsSection.vue'
import DsSpecimen from '../DsSpecimen.vue'

const scale = [
  {
    cls: 'text-display-lg',
    name: 'display-lg',
    use: 'Public site hero only',
    sample: 'Your brand on Lagos screens',
  },
  {
    cls: 'text-display-md',
    name: 'display-md',
    use: 'Public site section heroes',
    sample: 'Book screen time in minutes',
  },
  {
    cls: 'text-heading-xxl',
    name: 'heading-xxl',
    use: 'Rare. Marketing page titles',
    sample: 'Lekki Phase 1 screen',
  },
  {
    cls: 'text-heading-xl',
    name: 'heading-xl',
    use: 'Page titles on the public site',
    sample: 'Choose your dates',
  },
  {
    cls: 'text-heading-lg',
    name: 'heading-lg',
    use: 'Page titles in the portal and admin',
    sample: 'Bookings',
  },
  {
    cls: 'text-heading-md',
    name: 'heading-md',
    use: 'Section titles, modal titles',
    sample: 'Payment summary',
  },
  {
    cls: 'text-heading-sm',
    name: 'heading-sm',
    use: 'Card titles, sub-sections',
    sample: 'Half loop · 4 slots',
  },
  {
    cls: 'text-heading-xs',
    name: 'heading-xs',
    use: 'Small group titles',
    sample: 'Ad specifications',
  },
  {
    cls: 'text-heading-xxs',
    name: 'heading-xxs',
    use: 'Labels above groups',
    sample: 'Booking details',
  },
  {
    cls: 'text-body-lg',
    name: 'body-lg',
    use: 'Lead paragraphs on the public site',
    sample: 'Upload your ad, pick a slot package and go live after review.',
  },
  {
    cls: 'text-body',
    name: 'body',
    use: 'Default text and controls',
    sample: 'Your booking is awaiting review. We usually respond within one working day.',
  },
  {
    cls: 'text-body-sm',
    name: 'body-sm',
    use: 'Hints, metadata, table secondary text',
    sample: 'Created 12 Mar 2026, 14:05',
  },
  {
    cls: 'text-metric-lg',
    name: 'metric-lg',
    use: 'Dashboard headline numbers',
    sample: '₦4,250,000',
  },
  { cls: 'text-metric-md', name: 'metric-md', use: 'Summary numbers', sample: '42 bookings' },
  { cls: 'text-code font-mono', name: 'code', use: 'References and IDs', sample: 'BHM-24A7K2' },
]
</script>

<template>
  <DsSection
    id="type"
    title="Typography"
    description="Inter Variable stands in for Atlassian Sans, which is not licensed for use outside Atlassian. Each token sets size, line height and weight together, so text never needs extra font utilities."
  >
    <DsSpecimen title="Type scale">
      <dl class="flex flex-col divide-y divide-(--ds-border)">
        <div
          v-for="item in scale"
          :key="item.name"
          class="grid gap-2 py-4 first:pt-0 last:pb-0 md:grid-cols-[12rem_1fr] md:gap-6"
        >
          <dt class="flex flex-col gap-0.5">
            <code class="text-code text-default">{{ item.name }}</code>
            <span class="text-body-sm text-subtlest">{{ item.use }}</span>
          </dt>
          <dd :class="[item.cls, 'min-w-0 text-default']">{{ item.sample }}</dd>
        </div>
      </dl>
    </DsSpecimen>
  </DsSection>
</template>
