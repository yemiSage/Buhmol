<script setup lang="ts">
import {
  BAvatar,
  BBadge,
  BLozenge,
  BSectionMessage,
  BSkeleton,
  BSpinner,
  BStatusLozenge,
} from '@/components/ui'
import { BOOKING_STATUS, BOOKING_STATUS_ORDER } from '@/lib/booking-status'

import DsSection from '../DsSection.vue'
import DsSpecimen from '../DsSpecimen.vue'
</script>

<template>
  <DsSection
    id="status"
    title="Status and feedback in place"
    description="Lozenges show status, badges show counts, section messages explain something about the page. Status always pairs colour with text, never colour alone."
  >
    <DsSpecimen
      title="Booking status"
      note="The single source is lib/booking-status.ts, so customers and admins always see the same words and colours. Live pulses."
    >
      <ul class="flex flex-col divide-y divide-(--ds-border)">
        <li
          v-for="status in BOOKING_STATUS_ORDER"
          :key="status"
          class="grid items-center gap-2 py-3 first:pt-0 last:pb-0 md:grid-cols-[12rem_1fr]"
        >
          <span><BStatusLozenge :status="status" /></span>
          <span class="text-body-sm text-subtle">{{ BOOKING_STATUS[status].description }}</span>
        </li>
      </ul>
    </DsSpecimen>

    <DsSpecimen title="Lozenges, badges and avatars">
      <div class="flex flex-col gap-5">
        <div class="flex flex-wrap items-center gap-2">
          <BLozenge
            v-for="a in ['default', 'inprogress', 'moved', 'new', 'success', 'removed'] as const"
            :key="a"
            :appearance="a"
            >{{ a }}</BLozenge
          >
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <BLozenge
            v-for="a in ['default', 'inprogress', 'moved', 'new', 'success', 'removed'] as const"
            :key="a"
            :appearance="a"
            bold
            >{{ a }}</BLozenge
          >
        </div>
        <div class="flex flex-wrap items-center gap-3">
          <BBadge :value="3" />
          <BBadge :value="12" appearance="primary" />
          <BBadge :value="140" appearance="important" />
          <span class="mx-2 h-6 w-px bg-(--ds-border)" />
          <BAvatar name="Adaeze Okafor" :size="24" />
          <BAvatar name="Seun Balogun" />
          <BAvatar name="Halima Bello" :size="40" />
          <BAvatar name="Kola Foods Ltd" kind="company" :size="48" />
        </div>
      </div>
    </DsSpecimen>

    <DsSpecimen
      title="Section messages"
      note="For page-level information. Errors and warnings are announced to screen readers."
    >
      <div class="flex flex-col gap-3">
        <BSectionMessage title="Your ad is being reviewed">
          Most ads are reviewed within one working day. We'll email you when it's approved.
        </BSectionMessage>
        <BSectionMessage appearance="success" title="Payment received">
          ₦520,000 paid for BHM-24A7K2. Your receipt is in Payments.
        </BSectionMessage>
        <BSectionMessage appearance="warning" title="Your hold expires in 4 minutes">
          Finish paying before then, or the slots go back on sale.
        </BSectionMessage>
        <BSectionMessage appearance="error" title="Your ad was rejected">
          The video is 22 seconds long. Ads must be 15 seconds or shorter. Upload a new version to
          continue.
          <template #actions>
            <a href="#forms" class="ds-link font-medium">Upload a new ad</a>
            <a href="#forms" class="ds-link font-medium">Read the ad specifications</a>
          </template>
        </BSectionMessage>
      </div>
    </DsSpecimen>

    <DsSpecimen
      title="Loading"
      note="Skeletons for content with a known shape, spinners inside controls. Both appear only if loading takes longer than 150ms."
    >
      <div class="grid gap-8 md:grid-cols-2">
        <div class="flex items-start gap-3">
          <BSkeleton width="2.5rem" height="2.5rem" radius="full" />
          <div class="flex flex-1 flex-col gap-1">
            <BSkeleton text width="60%" />
            <BSkeleton text width="85%" />
            <BSkeleton text width="40%" />
          </div>
        </div>
        <div class="flex items-center gap-4 text-icon-subtle">
          <BSpinner :size="16" />
          <BSpinner :size="20" />
          <BSpinner :size="24" label="Loading bookings" />
        </div>
      </div>
    </DsSpecimen>
  </DsSection>
</template>
