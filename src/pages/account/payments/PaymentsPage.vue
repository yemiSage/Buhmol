<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import {
  BButton,
  BEmptyState,
  BErrorState,
  BLozenge,
  BModal,
  BPagination,
  BSectionMessage,
  BTable,
  type IconName,
  BIcon,
} from '@/components/ui'
import { useQuery } from '@/composables/useQuery'
import { PAYMENT_STATUS } from '@/lib/booking-status'
import { formatDate, formatDateRange } from '@/lib/dates'
import { toUserMessage } from '@/lib/errors'
import { formatNaira } from '@/lib/money'
import { api } from '@/services'
import { useToastStore } from '@/stores/toasts'
import type { Booking, PaymentMethod } from '@/types/domain'

const route = useRoute()
const router = useRouter()
const toasts = useToastStore()
const page = ref(1)
const query = useQuery((p: number) => api.bookings.list({ page: p, pageSize: 10 }), {
  params: page,
})
const bookingId = computed(() =>
  typeof route.query.booking === 'string' ? route.query.booking : '',
)
const selected = useQuery((id: string) => api.bookings.get(id), {
  params: computed(() => bookingId.value || null),
})
const checkoutOpen = ref(false)
watch(
  bookingId,
  (id) => {
    checkoutOpen.value = !!id
  },
  { immediate: true },
)
watch(checkoutOpen, (open) => {
  if (!open && bookingId.value) void router.replace({ path: route.path })
})
const method = ref<PaymentMethod>('card')
const paying = ref(false)
const error = ref('')
const transactionOpen = ref(false)
const transaction = ref<Booking | null>(null)
function showTransaction(booking: Booking) {
  transaction.value = booking
  transactionOpen.value = true
}
async function payTransaction() {
  const booking = transaction.value
  transactionOpen.value = false
  await new Promise((resolve) => setTimeout(resolve, 200))
  if (booking) openCheckout(booking)
}
const demo = import.meta.env.VITE_API_MODE !== 'http'
const now = ref(Date.now())
const timer = setInterval(() => {
  now.value = Date.now()
}, 1000)
onBeforeUnmount(() => clearInterval(timer))
const secondsLeft = computed(
  () =>
    Math.max(
      0,
      Math.ceil((Date.parse(selected.data.value?.holdExpiresAt ?? '') - now.value) / 1000),
    ) || 0,
)
const holdLabel = computed(
  () => `${Math.floor(secondsLeft.value / 60)}:${String(secondsLeft.value % 60).padStart(2, '0')}`,
)
const canPay = (booking: Booking) =>
  booking.paymentStatus !== 'paid' &&
  booking.status === 'pending_payment' &&
  !!booking.holdExpiresAt &&
  Date.parse(booking.holdExpiresAt) > now.value &&
  booking.designRequest?.fee !== null
const methods: { value: PaymentMethod; title: string; description: string; icon: IconName }[] = [
  {
    value: 'card',
    title: 'Debit or credit card',
    description: 'Pay through secure hosted checkout.',
    icon: 'payment',
  },
  {
    value: 'bank_transfer',
    title: 'Bank transfer',
    description: 'Get transfer instructions at checkout.',
    icon: 'company',
  },
  {
    value: 'ussd',
    title: 'USSD',
    description: 'Use your bank’s USSD service at checkout.',
    icon: 'phone',
  },
]
function openCheckout(booking: Booking) {
  error.value = ''
  void router.replace({ query: { booking: booking.id } })
}
async function pay() {
  if (!selected.data.value || !canPay(selected.data.value) || paying.value) return
  paying.value = true
  error.value = ''
  try {
    const result = await api.payments.checkout(selected.data.value.id, method.value)
    if (result.redirectUrl) {
      const url = new URL(result.redirectUrl)
      if (url.protocol !== 'https:')
        throw new Error('The checkout link is invalid. Please try again.')
      window.location.assign(url.toString())
      return
    }
    if (result.booking.paymentStatus !== 'paid')
      throw new Error('Payment is not confirmed yet. Please check its status before trying again.')
    checkoutOpen.value = false
    toasts.success({
      title: demo ? 'Demo payment complete' : 'Payment received',
      description: `${result.booking.reference} is paid. You can follow its progress in My bookings.`,
    })
    await query.refresh()
  } catch (caught) {
    error.value = toUserMessage(caught)
  } finally {
    paying.value = false
  }
}
const downloading = ref('')
async function downloadReceipt(booking: Booking) {
  downloading.value = booking.id
  try {
    const receipt = await api.bookings.getReceipt(booking.id)
    const link = document.createElement('a')
    link.href = receipt.url
    link.download = receipt.fileName
    link.click()
  } catch (caught) {
    toasts.error({ title: 'Could not download receipt', description: toUserMessage(caught) })
  } finally {
    downloading.value = ''
  }
}
const columns = [
  { key: 'booking', label: 'Booking' },
  { key: 'createdAt', label: 'Created', hideBelow: 'lg' as const },
  { key: 'amount', label: 'Amount', align: 'end' as const },
  { key: 'payment', label: 'Payment' },
  { key: 'action', label: 'Action', align: 'end' as const },
]
</script>

<template>
  <div class="flex min-h-0 flex-1 flex-col gap-6">
    <header class="portal-page-header flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-heading-xl">Payments</h1>
        <p class="mt-1 text-body text-subtle">
          Pay for your bookings, check payment status and download receipts.
        </p>
      </div>
      <BButton to="/book" appearance="bold" icon-before="add">Book a screen</BButton>
    </header>
    <BSectionMessage v-if="demo" title="Demo checkout"
      >Payments on this preview are simulated. No money is charged and no bank or card details are
      collected.</BSectionMessage
    >
    <BErrorState v-if="query.error.value" :error="query.error.value" @retry="query.refresh()" />
    <div
      v-else
      class="flex min-h-80 flex-1 flex-col overflow-hidden rounded-xl border border-default bg-surface"
    >
      <div class="flex flex-1 flex-col px-4 md:hidden">
        <p
          v-if="query.isInitialLoading.value"
          role="status"
          class="py-8 text-center text-body text-subtle"
        >
          Loading payments…
        </p>
        <BEmptyState
          v-else-if="!query.data.value?.items.length"
          icon="wallet"
          title="No payments yet"
          description="Your bookings and payment status will appear here."
        />
        <ul v-else class="divide-y divide-(--ds-border)" aria-label="Transaction history">
          <li v-for="booking in query.data.value?.items" :key="booking.id">
            <button
              type="button"
              class="flex w-full items-center gap-3 py-5 text-left"
              :aria-label="`View payment details for ${booking.reference}`"
              @click="showTransaction(booking)"
            >
              <span class="grid size-10 shrink-0 place-items-center rounded-full bg-surface-sunken"
                ><BIcon
                  :name="booking.paymentStatus === 'refunded' ? 'arrowLeft' : 'payment'"
                  :size="20" /></span
              ><span class="flex min-w-0 flex-1 flex-col gap-1"
                ><span class="text-body font-medium">{{ booking.locationName }}</span
                ><span class="text-body-sm text-subtlest">{{
                  formatDate(booking.createdAt.slice(0, 10))
                }}</span
                ><span class="text-body-sm text-subtlest">{{ booking.reference }}</span></span
              ><span class="flex shrink-0 flex-col items-end gap-2"
                ><span class="text-body font-semibold tabular-nums">{{
                  formatNaira(booking.total)
                }}</span
                ><BLozenge :appearance="PAYMENT_STATUS[booking.paymentStatus].appearance">{{
                  PAYMENT_STATUS[booking.paymentStatus].label
                }}</BLozenge></span
              ><BIcon name="chevronRight" :size="12" class="shrink-0 text-icon-subtlest" />
            </button>
          </li>
        </ul>
      </div>
      <div class="hidden flex-1 overflow-x-auto px-4 md:block">
        <BTable
          :columns="columns"
          :rows="query.data.value?.items ?? []"
          row-key="id"
          caption="Booking payments"
          :loading="query.isInitialLoading.value"
          :busy="query.isLoading.value && !query.isInitialLoading.value"
        >
          <template #cell-booking="{ row }"
            ><div class="flex min-w-32 flex-col py-1">
              <RouterLink
                :to="`/account/bookings/${row.id}`"
                class="rounded-xs font-medium hover:underline"
                >{{ row.locationName }}</RouterLink
              ><span class="mt-1 text-body-sm text-subtlest">{{ row.reference }}</span>
            </div></template
          >
          <template #cell-createdAt="{ row }">{{
            formatDate(row.createdAt.slice(0, 10))
          }}</template>
          <template #cell-amount="{ row }"
            ><span class="font-medium tabular-nums whitespace-nowrap">{{
              formatNaira(row.total)
            }}</span
            ><span v-if="row.designRequest?.fee" class="mt-1 block text-body-sm text-subtlest"
              >Includes design</span
            ></template
          >
          <template #cell-payment="{ row }"
            ><BLozenge :appearance="PAYMENT_STATUS[row.paymentStatus].appearance">{{
              PAYMENT_STATUS[row.paymentStatus].label
            }}</BLozenge></template
          >
          <template #cell-action="{ row }"
            ><BButton v-if="canPay(row)" size="sm" appearance="bold" @click="openCheckout(row)"
              >Pay now</BButton
            ><BButton
              v-else-if="['paid', 'refunded', 'partially_refunded'].includes(row.paymentStatus)"
              size="sm"
              icon-before="receipt"
              :loading="downloading === row.id"
              @click="downloadReceipt(row)"
              >Receipt</BButton
            ><span v-else class="text-body-sm text-subtlest">{{
              row.designRequest?.fee === null
                ? 'Awaiting quote'
                : row.status === 'expired'
                  ? 'Hold expired'
                  : 'No payment due'
            }}</span></template
          >
          <template #empty
            ><BEmptyState
              icon="wallet"
              title="No payments yet"
              description="Your bookings and their payment status will appear here."
              ><BButton to="/book">Book your first screen</BButton></BEmptyState
            ></template
          >
        </BTable>
      </div>
      <BPagination
        v-if="query.data.value && query.data.value.meta.totalItems"
        :meta="query.data.value.meta"
        :disabled="query.isLoading.value"
        always-show
        label="Payments pages"
        class="border-t border-default px-4 py-4"
        @change="page = $event"
      />
    </div>
    <BModal
      v-model:open="transactionOpen"
      title="Payment details"
      size="sm"
      class="transaction-sheet"
    >
      <div v-if="transaction" class="space-y-5 pt-3 pb-6">
        <div class="flex items-center justify-between gap-3">
          <p class="text-heading-xl tabular-nums">{{ formatNaira(transaction.total) }}</p>
          <BLozenge :appearance="PAYMENT_STATUS[transaction.paymentStatus].appearance">{{
            PAYMENT_STATUS[transaction.paymentStatus].label
          }}</BLozenge>
        </div>
        <dl class="divide-y divide-(--ds-border) text-body">
          <div class="flex justify-between gap-6 py-3">
            <dt class="text-subtle">Booking</dt>
            <dd class="text-right">{{ transaction.locationName }}</dd>
          </div>
          <div class="flex justify-between gap-6 py-3">
            <dt class="text-subtle">Reference</dt>
            <dd class="text-right">{{ transaction.reference }}</dd>
          </div>
          <div class="flex justify-between gap-6 py-3">
            <dt class="text-subtle">Campaign dates</dt>
            <dd class="text-right">
              {{ formatDateRange(transaction.startDate, transaction.endDate) }}
            </dd>
          </div>
          <div class="flex justify-between gap-6 py-3">
            <dt class="text-subtle">Slots per loop</dt>
            <dd>{{ transaction.slots }} of 8</dd>
          </div>
          <div v-if="transaction.designRequest?.fee" class="flex justify-between gap-6 py-3">
            <dt class="text-subtle">Design assistance included</dt>
            <dd>{{ formatNaira(transaction.designRequest.fee) }}</dd>
          </div>
          <div v-if="transaction.paymentMethod" class="flex justify-between gap-6 py-3">
            <dt class="text-subtle">Method</dt>
            <dd>
              {{ methods.find((option) => option.value === transaction?.paymentMethod)?.title }}
            </dd>
          </div>
          <div class="flex justify-between gap-6 py-3">
            <dt class="text-subtle">Booking created</dt>
            <dd>{{ formatDate(transaction.createdAt.slice(0, 10)) }}</dd>
          </div>
        </dl>
        <div class="flex flex-wrap justify-between gap-3">
          <BButton :to="`/account/bookings/${transaction.id}`">View booking</BButton
          ><BButton v-if="canPay(transaction)" appearance="bold" @click="payTransaction"
            >Pay now</BButton
          ><BButton
            v-else-if="
              ['paid', 'refunded', 'partially_refunded'].includes(transaction.paymentStatus)
            "
            icon-before="receipt"
            :loading="downloading === transaction.id"
            @click="downloadReceipt(transaction)"
            >Receipt</BButton
          >
        </div>
      </div>
    </BModal>
    <BModal
      v-model:open="checkoutOpen"
      title="Complete your payment"
      size="sm"
      :close-on-backdrop="false"
    >
      <BErrorState
        v-if="selected.error.value"
        :error="selected.error.value"
        @retry="selected.refresh()"
      />
      <p v-else-if="!selected.data.value" role="status" class="py-6 text-body text-subtle">
        Loading your booking…
      </p>
      <div v-else class="flex flex-col gap-5 pt-3 pb-6">
        <div class="rounded-lg bg-surface-sunken p-4">
          <p class="text-heading-sm">{{ selected.data.value.locationName }}</p>
          <p class="mt-1 text-body-sm text-subtle">
            {{ formatDateRange(selected.data.value.startDate, selected.data.value.endDate) }} ·
            {{ selected.data.value.slots }} slots
          </p>
          <p class="mt-1 text-body-sm text-subtlest">{{ selected.data.value.reference }}</p>
          <div
            v-if="selected.data.value.designRequest?.fee"
            class="mt-4 space-y-2 border-t border-default pt-3 text-body-sm"
          >
            <div class="flex justify-between">
              <span>Screen time</span
              ><span>{{
                formatNaira(selected.data.value.total - selected.data.value.designRequest.fee)
              }}</span>
            </div>
            <div class="flex justify-between">
              <span>Design assistance</span
              ><span>{{ formatNaira(selected.data.value.designRequest.fee) }}</span>
            </div>
          </div>
          <div class="mt-4 flex items-center justify-between text-heading-md">
            <span>Total</span><span>{{ formatNaira(selected.data.value.total) }}</span>
          </div>
        </div>
        <BSectionMessage v-if="!canPay(selected.data.value)" appearance="warning">{{
          selected.data.value.paymentStatus === 'paid'
            ? 'This booking has already been paid.'
            : selected.data.value.designRequest?.fee === null
              ? 'Your design quote is not ready yet.'
              : 'This hold has expired or payment is no longer available. Start a new booking to check availability.'
        }}</BSectionMessage>
        <template v-else
          ><p role="timer" class="text-body-sm text-subtle">
            Slots held for <strong class="tabular-nums">{{ holdLabel }}</strong>
          </p>
          <fieldset class="grid gap-3">
            <legend class="mb-3 text-heading-sm">Payment method</legend>
            <label
              v-for="option in methods"
              :key="option.value"
              :class="[
                'flex cursor-pointer items-center gap-3 rounded-lg border p-3',
                method === option.value ? 'border-bold bg-accent-green-subtlest' : 'border-default',
              ]"
              ><input
                v-model="method"
                type="radio"
                name="payment-method"
                :value="option.value"
                :disabled="paying"
                class="size-4 shrink-0 accent-current"
              /><BIcon :name="option.icon" :size="20" /><span
                ><span class="block text-body font-medium">{{ option.title }}</span
                ><span class="mt-1 block text-body-sm text-subtle">{{
                  option.description
                }}</span></span
              ></label
            >
          </fieldset>
          <p v-if="demo" class="text-body-sm text-subtle">
            This is a demo. No money will be charged.
          </p>
          <BSectionMessage v-if="error" appearance="error">{{ error }}</BSectionMessage
          ><BButton appearance="bold" full-width :loading="paying" @click="pay">{{
            demo ? 'Complete demo payment' : 'Continue to secure checkout'
          }}</BButton></template
        >
      </div>
    </BModal>
  </div>
</template>

<style scoped>
@media (max-width: 63.99rem) {
  .transaction-sheet {
    margin: auto 0 0 !important;
    width: 100% !important;
    max-width: none !important;
  }
  .transaction-sheet :deep(> div) {
    border-radius: 24px 24px 0 0;
  }
}
</style>
