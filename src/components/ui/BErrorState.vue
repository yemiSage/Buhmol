<script setup lang="ts">
import { computed } from 'vue'

import { toUserMessage, type ApiError } from '@/lib/errors'

import BButton from './BButton.vue'
import BEmptyState from './BEmptyState.vue'

/**
 * A failed load. Explains what happened in plain words and offers a retry when retrying can help.
 * The request id is shown small, so support can trace it.
 */
const props = withDefaults(
  defineProps<{
    error: ApiError
    title?: string
    size?: 'compact' | 'default'
    retrying?: boolean
  }>(),
  { title: "We couldn't load this", size: 'default' },
)
defineEmits<{ retry: [] }>()

const description = computed(() => toUserMessage(props.error))
</script>

<template>
  <div role="alert">
    <BEmptyState :title="title" :description="description" icon="error" tone="danger" :size="size">
      <BButton
        v-if="error.isRetryable"
        icon-before="refresh"
        :loading="retrying"
        @click="$emit('retry')"
      >
        Try again
      </BButton>
      <slot />
    </BEmptyState>
    <p v-if="error.requestId" class="-mt-4 pb-4 text-center text-body-sm text-subtlest">
      Reference: {{ error.requestId }}
    </p>
  </div>
</template>
