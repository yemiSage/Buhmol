<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'

import {
  BButton,
  BEmptyState,
  BErrorState,
  BIcon,
  BLozenge,
  BSkeleton,
  BStatusLozenge,
} from '@/components/ui'
import { useDelayedFlag } from '@/composables/useDebounced'
import { useMutation } from '@/composables/useMutation'
import { useQuery } from '@/composables/useQuery'
import { BOOKING_STATUS_GROUPS, PAYMENT_STATUS } from '@/lib/booking-status'
import { daysInclusive, formatDate, formatDateRange, formatDateTime } from '@/lib/dates'
import { toUserMessage } from '@/lib/errors'
import { formatNaira, formatNumber } from '@/lib/money'
import { SLOT_PACKAGES } from '@/lib/pricing'
import { api } from '@/services'
import { useSessionStore } from '@/stores/session'
import { useToastStore } from '@/stores/toasts'
import type { Booking } from '@/types/domain'

import AccountPanel from '../parts/AccountPanel.vue'
import AdPreview from './parts/AdPreview.vue'
import CancelDialog from './parts/CancelDialog.vue'
import StatusCallout from './parts/StatusCallout.vue'
import StatusTimeline from './parts/StatusTimeline.vue'

/**
 * One booking (PRD 3.5): what's happening with it, the ad, its history, the money, and the two
 * actions a customer has here: download the receipt and cancel.
 */
const route = useRoute()
const session = useSessionStore()
const toasts = useToastStore()

const id = computed(() => String(route.params.id))
const query = useQuery(
  async (bookingId: string) => {
    const [booking, terms, ads] = await Promise.all([
      api.bookings.get(bookingId),
      api.bookings.getCancellationTerms(bookingId),
      api.bookings.listAds(bookingId),
    ])
    return { booking, terms, ads }
  },
  { params: id },
)

const data = computed(() => query.data.value)
const booking = computed(() => data.value?.booking ?? null)
const showSkeleton = useDelayedFlag(
  computed(() => query.status.value === 'loading' && !query.data.value),
)
const notFound = computed(() => query.error.value?.code === 'NOT_FOUND')

/** Back to the list with its filters, when that's where the customer came from. */
const backTo = computed(() => {
  const previous = typeof window === 'undefined' ? null : window.history.state?.back
  return typeof previous === 'string' && /^\/account\/bookings(\?|$)/.test(previous)
    ? previous
    : '/account/bookings'
})

const pkg = computed(() => SLOT_PACKAGES.find((p) => p.code === booking.value?.packageCode))
const isFinished = computed(() =>
  BOOKING_STATUS_GROUPS.find((g) => g.key === 'done')!.statuses.includes(
    booking.value?.status ?? 'completed',
  ),
)
const hasReceipt = computed(() =>
  ['paid', 'refunded', 'partially_refunded'].includes(booking.value?.paymentStatus ?? ''),
)

const receipt = useMutation((bookingId: string) => api.bookings.getReceipt(bookingId), {
  onSuccess: ({ url, fileName }) => {
    const link = document.createElement('a')
    link.href = url
    link.download = fileName
    link.click()
  },
  onError: (error) =>
    toasts.error({ title: "We couldn't get your receipt", description: toUserMessage(error) }),
})

const cancelOpen = ref(false)
function onCancelled(updated: Booking) {
  toasts.success({
    title: 'Booking cancelled',
    description: `${updated.reference} is cancelled and its slots are released.`,
  })
  void query.refresh()
}
</script>

<template>
  <div class="flex flex-col gap-6">
    <header class="portal-page-header flex flex-col gap-4">
      <RouterLink
        :to="backTo"
        class="inline-flex w-fit items-center gap-1 rounded-xs text-body-sm text-subtle hover:text-default"
      >
        <BIcon name="arrowLeft" :size="16" />
        All bookings
      </RouterLink>
      <div v-if="booking && data" class="flex flex-wrap items-start justify-between gap-4">
        <div class="flex min-w-0 flex-col gap-1">
          <div class="flex flex-wrap items-center gap-3">
            <h1 class="text-heading-xl text-default">{{ booking.locationName }}</h1>
            <BStatusLozenge :status="booking.status" />
          </div>
          <p class="text-body text-subtle">
            <span class="font-mono text-code">{{ booking.reference }}</span>
            · {{ formatDateRange(booking.startDate, booking.endDate) }}
          </p>
        </div>
        <div class="flex flex-wrap gap-2">
          <BButton
            :to="{ path: '/account/preview', query: { booking: booking.id } }"
            icon-before="show"
            >View mockup</BButton
          >
          <BButton
            v-if="booking.status === 'pending_payment' && booking.paymentStatus !== 'paid'"
            :to="{ path: '/account/payments', query: { booking: booking.id } }"
            appearance="bold"
            >Pay now</BButton
          >
          <BButton
            v-if="hasReceipt"
            icon-before="receipt"
            :loading="receipt.isPending.value"
            @click="receipt.run(booking.id)"
          >
            Download receipt
          </BButton>
          <BButton v-if="data.terms.allowed" appearance="danger" @click="cancelOpen = true">
            Cancel booking
          </BButton>
        </div>
      </div>
    </header>

    <section
      v-if="notFound"
      aria-label="Booking not found"
      class="rounded-xl border border-dashed border-bold"
    >
      <BEmptyState
        icon="calendar"
        title="We can't find this booking"
        description="It may belong to another account, or the link is wrong."
        class="py-14"
      >
        <BButton to="/account/bookings">Go to my bookings</BButton>
      </BEmptyState>
    </section>

    <BErrorState
      v-else-if="query.status.value === 'error' && query.error.value"
      :error="query.error.value"
      title="We couldn't load this booking"
      :retrying="query.isLoading.value"
      class="rounded-xl border border-default py-16"
      @retry="query.refresh()"
    />

    <div v-else-if="showSkeleton || !data" aria-busy="true" aria-label="Loading booking">
      <template v-if="showSkeleton">
        <div class="flex flex-col gap-3">
          <BSkeleton width="16rem" height="2rem" />
          <BSkeleton width="10rem" text />
        </div>
        <div class="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <BSkeleton height="22rem" radius="lg" />
          <BSkeleton height="22rem" radius="lg" />
        </div>
      </template>
    </div>

    <template v-else-if="booking">
      <StatusCallout :booking="booking" />

      <div class="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div class="flex min-w-0 flex-col gap-6">
          <AdPreview :booking="booking" :ads="data.ads" />
          <AccountPanel
            v-if="booking.designRequest"
            id="design-request"
            title="Design assistance"
            icon="image"
          >
            <div class="space-y-4 p-4">
              <div class="flex justify-between gap-3 text-body">
                <span>Design fee</span
                ><strong>{{
                  booking.designRequest.fee !== null
                    ? formatNaira(booking.designRequest.fee)
                    : 'Awaiting quote'
                }}</strong>
              </div>
              <div>
                <p class="text-body-sm text-subtlest">Your brief</p>
                <p class="mt-2 text-body whitespace-pre-wrap wrap-anywhere">
                  {{ booking.designRequest.brief }}
                </p>
              </div>
            </div>
          </AccountPanel>
          <StatusTimeline :booking="booking" :viewer-id="session.user?.id" />
        </div>

        <AccountPanel id="booking-summary" title="Booking" icon="document">
          <dl class="flex flex-col divide-y divide-(--ds-border) px-4">
            <div class="flex flex-col gap-0.5 py-3">
              <dt class="text-body-sm text-subtlest">Dates</dt>
              <dd class="text-body text-default">
                {{ formatDateRange(booking.startDate, booking.endDate) }}
                <span class="text-subtle">
                  ({{ daysInclusive(booking.startDate, booking.endDate) }}
                  {{ daysInclusive(booking.startDate, booking.endDate) === 1 ? 'day' : 'days' }})
                </span>
              </dd>
            </div>
            <div class="flex flex-col gap-0.5 py-3">
              <dt class="text-body-sm text-subtlest">Package</dt>
              <dd class="text-body text-default">
                {{ pkg?.name ?? booking.packageCode }} · {{ booking.slots }} of 8 slots
              </dd>
              <dd v-if="pkg" class="text-body-sm text-subtle">
                About {{ formatNumber(pkg.playsPerDay) }} plays a day
              </dd>
            </div>
            <div v-if="booking.ownerType === 'company'" class="flex flex-col gap-0.5 py-3">
              <dt class="text-body-sm text-subtlest">Booked by</dt>
              <dd class="text-body text-default">
                {{ booking.createdBy === session.user?.id ? 'You' : booking.createdByName }}
              </dd>
            </div>
            <div class="flex flex-col gap-0.5 py-3">
              <dt class="text-body-sm text-subtlest">Booked on</dt>
              <dd class="text-body text-default">{{ formatDateTime(booking.createdAt) }}</dd>
            </div>
            <div class="flex items-end justify-between gap-3 py-3">
              <div class="flex flex-col gap-0.5">
                <dt class="text-body-sm text-subtlest">Amount</dt>
                <dd class="text-heading-sm text-default tabular-nums">
                  {{ formatNaira(booking.total) }}
                </dd>
              </div>
              <dd>
                <BLozenge :appearance="PAYMENT_STATUS[booking.paymentStatus].appearance">
                  {{ PAYMENT_STATUS[booking.paymentStatus].label }}
                </BLozenge>
              </dd>
            </div>
            <div v-if="!isFinished" class="flex flex-col gap-0.5 py-3">
              <dt class="text-body-sm text-subtlest">Cancellation</dt>
              <dd class="text-body text-default">
                {{
                  data.terms.allowed
                    ? `You can cancel until ${formatDate(data.terms.lastDay)}.`
                    : data.terms.blockedReason
                }}
              </dd>
            </div>
          </dl>
        </AccountPanel>
      </div>

      <CancelDialog
        v-if="data.terms.allowed"
        v-model:open="cancelOpen"
        :booking="booking"
        :terms="data.terms"
        @cancelled="onCancelled"
      />
    </template>
  </div>
</template>
