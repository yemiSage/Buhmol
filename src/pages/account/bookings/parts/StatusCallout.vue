<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

import { BButton, BSectionMessage } from '@/components/ui'
import { usePlannedRoute } from '@/composables/usePlannedRoute'
import { homeSection } from '@/layouts/public/site'
import { formatDate } from '@/lib/dates'
import { formatNaira, formatNumber } from '@/lib/money'
import { SLOT_PACKAGES } from '@/lib/pricing'
import { PAYMENT_STATUS } from '@/lib/booking-status'
import type { Booking } from '@/types/domain'

/**
 * One message under the header that says what this status means for the customer right now, and
 * what to do next when there is something to do. Statuses that need no explanation show nothing.
 */
const props = defineProps<{ booking: Booking }>()
const bookAgain = usePlannedRoute()('/book', homeSection('#locations'))

const now = ref(Date.now())
let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => (timer = setInterval(() => (now.value = Date.now()), 15_000)))
onBeforeUnmount(() => clearInterval(timer))

const holdTime = computed(() => {
  const at = props.booking.holdExpiresAt
  if (!at) return null
  const minutes = Math.max(0, Math.ceil((Date.parse(at) - now.value) / 60_000))
  const clock = new Intl.DateTimeFormat('en-NG', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'Africa/Lagos',
  }).format(new Date(at))
  return { minutes, clock }
})

const plays = computed(
  () => SLOT_PACKAGES.find((p) => p.code === props.booking.packageCode)?.playsPerDay ?? null,
)

type Message = {
  appearance: 'information' | 'success' | 'warning' | 'error'
  title: string
  body: string
  note?: string
  bookAgain?: boolean
}

const message = computed<Message | null>(() => {
  const b = props.booking
  switch (b.status) {
    case 'pending_payment':
      return {
        appearance: 'warning',
        title: `Pay ${formatNaira(b.total)} to keep your slots`,
        body: holdTime.value
          ? `Your slots are held until ${holdTime.value.clock} (${holdTime.value.minutes} min left). After that they go back on sale.`
          : 'Your slots are held for a short time. After that they go back on sale.',
      }
    case 'awaiting_review':
      return {
        appearance: 'information',
        title: 'Your ad is being reviewed',
        body: "Every ad is checked before it plays. This page updates when there's a decision.",
      }
    case 'rejected':
      return {
        appearance: 'error',
        title: b.rejectionReason ?? 'Your ad was not approved',
        body: `Upload a replacement before ${formatDate(b.startDate)} to keep your dates. Your payment and slots are unchanged.`,
        note: b.rejectionNote ?? undefined,
      }
    case 'live':
      return {
        appearance: 'success',
        title: 'Playing now',
        body: plays.value
          ? `Your ad is in the loop about ${formatNumber(plays.value)} times a day until ${formatDate(b.endDate)}.`
          : `Your ad is in the loop until ${formatDate(b.endDate)}.`,
      }
    case 'cancelled':
      return {
        appearance: 'information',
        title: 'This booking was cancelled',
        body:
          b.paymentStatus === 'unpaid'
            ? 'Nothing was paid, so there was nothing to refund.'
            : `Payment: ${PAYMENT_STATUS[b.paymentStatus].label.toLowerCase()}.`,
        note: b.cancellationReason ? `Reason: ${b.cancellationReason}` : undefined,
      }
    case 'expired':
      return {
        appearance: 'information',
        title: 'This hold expired',
        body: "Payment wasn't completed in time, so the slots were released. Nothing was charged.",
        bookAgain: true,
      }
    default:
      return null
  }
})
</script>

<template>
  <BSectionMessage v-if="message" :appearance="message.appearance" :title="message.title">
    <p>{{ message.body }}</p>
    <p v-if="message.note" class="mt-1 text-subtle">{{ message.note }}</p>
    <template v-if="message.bookAgain" #actions>
      <BButton size="sm" :to="bookAgain">Book again</BButton>
    </template>
  </BSectionMessage>
</template>
