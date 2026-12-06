<script setup lang="ts">
import { computed } from 'vue'

import { BOOKING_STATUS } from '@/lib/booking-status'
import type { BookingStatus } from '@/types/domain'

import BLozenge from './BLozenge.vue'

/** A booking's status, with the one label and colour every screen uses (PRD 6.1). */
const props = defineProps<{ status: BookingStatus }>()
const meta = computed(() => BOOKING_STATUS[props.status])
</script>

<template>
  <BLozenge
    :appearance="meta.appearance"
    :bold="meta.bold"
    :pulse="status === 'live'"
    :title="meta.description"
  >
    {{ meta.label }}
  </BLozenge>
</template>
