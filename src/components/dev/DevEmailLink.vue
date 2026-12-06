<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'

import { devLatestEmail } from '@/services/mock'

/**
 * Development only. The mock backend sends no email, so this shows the link that would be in the
 * inbox. `stamp` changes after each send, to read the newest one.
 */
const props = defineProps<{ kind: 'verify_email' | 'reset_password'; stamp?: number }>()

const email = computed(() => {
  void props.stamp
  return devLatestEmail(props.kind)
})
const to = computed(() =>
  email.value
    ? {
        name: props.kind === 'verify_email' ? 'verify-email' : 'reset-password',
        query: { token: email.value.token },
      }
    : null,
)
</script>

<template>
  <p
    v-if="to"
    class="rounded-lg border border-dashed border-bold px-3 py-2 text-body-sm text-subtle"
  >
    Dev only: the mock sends no email.
    <RouterLink :to="to" replace class="font-medium text-link hover:underline">
      Open the link sent to {{ email?.email }}
    </RouterLink>
  </p>
</template>
