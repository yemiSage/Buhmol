<script setup lang="ts">
import { ref } from 'vue'

import { BButton, BSectionMessage } from '@/components/ui'
import { useMutation } from '@/composables/useMutation'
import { toUserMessage } from '@/lib/errors'
import { api } from '@/services'
import { useSessionStore } from '@/stores/session'
import { useToastStore } from '@/stores/toasts'
import { DevEmailLink } from '@/pages/auth/parts/devEmail'

/**
 * Shown across the portal until the email is confirmed, because booking needs it (PRD 3.2).
 * People can still look around; the booking flow will block on it too.
 */
const session = useSessionStore()
const toasts = useToastStore()
const stamp = ref(0)

const resend = useMutation(() => api.auth.resendVerification(), {
  onSuccess: () => {
    stamp.value++
    toasts.success({
      title: 'Confirmation email sent',
      description: `Check ${session.user?.email ?? 'your inbox'}. The link works for 24 hours.`,
    })
  },
  onError: (error) =>
    error.code === 'RATE_LIMITED'
      ? toasts.info({
          title: 'We just sent one',
          description: 'Check your inbox, or try again in a minute.',
        })
      : toasts.error({ title: "Couldn't send the email", description: toUserMessage(error) }),
})
</script>

<template>
  <BSectionMessage
    v-if="session.user && !session.user.emailVerified"
    appearance="warning"
    title="Confirm your email to start booking"
  >
    We sent a link to {{ session.user.email }}. Open it to confirm your address.
    <component
      :is="DevEmailLink"
      v-if="DevEmailLink"
      kind="verify_email"
      :stamp="stamp"
      class="mt-2"
    />
    <template #actions>
      <BButton size="sm" :loading="resend.isPending.value" @click="resend.run()">
        Resend email
      </BButton>
    </template>
  </BSectionMessage>
</template>
