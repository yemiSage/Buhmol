<script setup lang="ts">
import { computed, ref, watch } from 'vue'

import { BButton, BModal, BSectionMessage, BTextarea } from '@/components/ui'
import { useMutation } from '@/composables/useMutation'
import { formatNaira } from '@/lib/money'
import { api, type CancellationTerms } from '@/services'
import type { Booking } from '@/types/domain'

/**
 * Confirms a cancellation and states the refund first, so it is never a surprise (PRD 4.4).
 * The refund comes from the server's terms, never from a calculation here.
 */
const props = defineProps<{ booking: Booking; terms: CancellationTerms }>()
const emit = defineEmits<{ cancelled: [booking: Booking] }>()
const open = defineModel<boolean>('open', { default: false })

const reason = ref('')
const cancel = useMutation(() => api.bookings.cancel(props.booking.id, reason.value.trim()), {
  onSuccess: (booking) => {
    open.value = false
    emit('cancelled', booking)
  },
})

watch(open, (isOpen) => {
  if (!isOpen) return
  reason.value = ''
  cancel.reset()
})

const refundText = computed(() => {
  const { refund, refundRule } = props.terms
  if (props.booking.paymentStatus === 'unpaid') {
    return "Nothing has been paid yet, so there's nothing to refund. Your held slots go back on sale."
  }
  if (refund === 0 || refundRule === 'none') {
    return "This booking isn't refundable, so you won't get money back."
  }
  if (refund >= props.booking.total) {
    return `You'll get ${formatNaira(refund)} back, the full amount you paid.`
  }
  const share = Math.round((refund / props.booking.total) * 100)
  return `You'll get ${formatNaira(refund)} back, ${share}% of the ${formatNaira(props.booking.total)} you paid.`
})
</script>

<template>
  <BModal
    v-model:open="open"
    danger
    size="sm"
    title="Cancel this booking?"
    :description="`${booking.locationName}, ${booking.reference}. Your slots are released and this can't be undone.`"
  >
    <div class="flex flex-col gap-4 pb-2">
      <p class="rounded-lg bg-surface-sunken p-3 text-body text-default">{{ refundText }}</p>
      <BTextarea
        v-model="reason"
        label="Reason"
        optional
        :rows="3"
        :maxlength="300"
        placeholder="For example, our campaign dates moved"
        hint="Saved with the booking, so your team can see why."
      />
      <BSectionMessage v-if="cancel.error.value" appearance="error">
        {{ cancel.error.value.message }}
      </BSectionMessage>
    </div>
    <template #footer>
      <BButton :disabled="cancel.isPending.value" @click="open = false">Keep booking</BButton>
      <BButton appearance="danger" :loading="cancel.isPending.value" @click="cancel.run()">
        Cancel booking
      </BButton>
    </template>
  </BModal>
</template>
