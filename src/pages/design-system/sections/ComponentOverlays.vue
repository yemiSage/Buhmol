<script setup lang="ts">
import { ref } from 'vue'

import {
  BButton,
  BEmptyState,
  BErrorState,
  BModal,
  BPagination,
  BTabs,
  BTextarea,
} from '@/components/ui'
import { ApiError, apiError } from '@/lib/errors'
import { useToastStore } from '@/stores/toasts'

import DsSection from '../DsSection.vue'
import DsSpecimen from '../DsSpecimen.vue'

const toasts = useToastStore()
const modalOpen = ref(false)
const dangerOpen = ref(false)
const reason = ref('')
const cancelling = ref(false)

const tab = ref<'all' | 'active' | 'past'>('all')
const page = ref(3)

const networkError = apiError('NETWORK_ERROR', 'Network unavailable')
const serverError = new ApiError(500, {
  code: 'SERVER_ERROR',
  message: 'Internal error',
  requestId: 'req_8f2a91c4',
})

function confirmCancel() {
  cancelling.value = true
  setTimeout(() => {
    cancelling.value = false
    dangerOpen.value = false
    toasts.success({
      title: 'Booking cancelled',
      description: 'BHM-24A7K2 is cancelled and its slots are free again.',
      action: { label: 'View booking', onClick: () => {} },
    })
  }, 1000)
}
</script>

<template>
  <DsSection
    id="overlays"
    title="Toasts, modals, navigation and empty states"
    description="Toasts confirm what just happened. Modals ask for a decision. Neither is used for form errors."
  >
    <DsSpecimen
      title="Toasts"
      note="Bottom left, three at most. The timer pauses on hover, on focus and while the tab is hidden. Errors and warnings stay 8 seconds."
    >
      <div class="flex flex-wrap gap-3">
        <BButton
          @click="
            toasts.success({
              title: 'Location saved',
              description: 'Lekki Phase 1 is live on the site.',
            })
          "
          >Success</BButton
        >
        <BButton
          @click="
            toasts.info({
              title: 'Prices updated',
              description: 'New rates apply to bookings made from today.',
            })
          "
          >Information</BButton
        >
        <BButton
          @click="
            toasts.warning({
              title: 'Your session ends in 5 minutes',
              description: 'Save your work to avoid losing it.',
            })
          "
          >Warning</BButton
        >
        <BButton
          @click="
            toasts.error({
              title: 'Payment failed',
              description: 'Your card was declined. Try another card or pay by transfer.',
              action: { label: 'Try again', onClick: () => {} },
            })
          "
          >Error</BButton
        >
      </div>
    </DsSpecimen>

    <DsSpecimen
      title="Modals"
      note="Esc and the close button always work. On phones they become bottom sheets. Danger modals focus the safe action and ignore backdrop clicks."
    >
      <div class="flex flex-wrap gap-3">
        <BButton @click="modalOpen = true">Open modal</BButton>
        <BButton appearance="danger" @click="dangerOpen = true">Cancel booking</BButton>
      </div>

      <BModal
        v-model:open="modalOpen"
        title="Ad specifications"
        description="Example content. Real specifications are an open item with Buhmol."
      >
        <ul class="flex list-disc flex-col gap-2 pl-5 text-body text-default">
          <li>1920 × 640 pixels, landscape</li>
          <li>MP4 (H.264) up to 15 seconds, or JPG and PNG images</li>
          <li>No sound. Screens play without audio</li>
          <li>50 MB maximum</li>
        </ul>
        <template #footer>
          <BButton appearance="primary" @click="modalOpen = false">Got it</BButton>
        </template>
      </BModal>

      <BModal
        v-model:open="dangerOpen"
        danger
        size="sm"
        title="Cancel BHM-24A7K2?"
        description="Your ad won't play and the slots go back on sale. Any refund follows the cancellation policy."
      >
        <BTextarea v-model="reason" label="Reason" optional :rows="2" />
        <template #footer>
          <BButton appearance="subtle" @click="dangerOpen = false">Keep booking</BButton>
          <BButton appearance="danger" :loading="cancelling" @click="confirmCancel"
            >Cancel booking</BButton
          >
        </template>
      </BModal>
    </DsSpecimen>

    <DsSpecimen
      title="Tabs and pagination"
      note="Arrow keys move between tabs. The indicator slides."
    >
      <div class="flex flex-col gap-8">
        <BTabs
          v-model="tab"
          label="Booking filters"
          id-prefix="ds-tabs"
          :tabs="[
            { value: 'all', label: 'All', count: 42 },
            { value: 'active', label: 'Active', count: 9 },
            { value: 'past', label: 'Past' },
          ]"
        />
        <BPagination
          :meta="{ page, pageSize: 10, totalItems: 124, totalPages: 13 }"
          label="Bookings pages"
          @change="page = $event"
        />
      </div>
    </DsSpecimen>

    <DsSpecimen
      title="Empty and error states"
      note="Empty states say what will appear and give the next step. Errors say what happened in plain words and offer a retry when it can help."
    >
      <div class="grid gap-6 lg:grid-cols-3">
        <div class="rounded-lg border border-default">
          <BEmptyState
            icon="calendar"
            size="compact"
            title="No bookings yet"
            description="Your bookings will appear here once you book a screen."
          >
            <BButton appearance="primary" size="sm" icon-before="add">Book a screen</BButton>
          </BEmptyState>
        </div>
        <div class="rounded-lg border border-default">
          <BErrorState :error="networkError" size="compact" title="You're offline" />
        </div>
        <div class="rounded-lg border border-default">
          <BErrorState :error="serverError" size="compact" />
        </div>
      </div>
    </DsSpecimen>
  </DsSection>
</template>
