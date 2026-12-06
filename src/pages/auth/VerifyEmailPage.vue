<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

import { BButton, BSectionMessage, BSpinner } from '@/components/ui'
import { useMutation } from '@/composables/useMutation'
import { isApiError, toUserMessage } from '@/lib/errors'
import { api } from '@/services'
import { useSessionStore } from '@/stores/session'

import AuthHeading from './parts/AuthHeading.vue'
import { DevEmailLink } from './parts/devEmail'
import { useAuthLinks } from './parts/useAuthLinks'

/**
 * Two jobs on one URL:
 *  - /verify-email?token=...  the landing page of the emailed link: confirming, confirmed, expired
 *  - /verify-email            "check your inbox" after sign-up, with resend
 * Confirming works signed out too: people often open the email on another device.
 */
const route = useRoute()
const session = useSessionStore()
const { linkTo, destinationFor } = useAuthLinks()

const token = computed(() => (typeof route.query.token === 'string' ? route.query.token : ''))
type State = 'loading' | 'verified' | 'invalid' | 'failed' | 'pending' | 'signed-out'
const state = ref<State>('loading')
const failure = ref('')
const stamp = ref(0)

async function confirm(value: string) {
  state.value = 'loading'
  try {
    const user = await api.auth.verifyEmail(value)
    session.updateUser(user)
    state.value = 'verified'
  } catch (error) {
    await session.ensureLoaded()
    if (isApiError(error) && error.code === 'TOKEN_INVALID') {
      // An old link for an address that is already confirmed is not a problem worth showing.
      state.value = session.user?.emailVerified ? 'verified' : 'invalid'
    } else {
      failure.value = toUserMessage(error)
      state.value = 'failed'
    }
  }
}

async function showInbox() {
  state.value = 'loading'
  await session.ensureLoaded()
  if (!session.user) state.value = 'signed-out'
  else state.value = session.user.emailVerified ? 'verified' : 'pending'
}

watch(token, (value) => (value ? confirm(value) : showInbox()), { immediate: true })

// Resend, at most once a minute (the API says so too, with RATE_LIMITED).
const COOLDOWN = 60
const wait = ref(0)
let timer: ReturnType<typeof setInterval> | undefined
function startCooldown() {
  wait.value = COOLDOWN
  clearInterval(timer)
  timer = setInterval(() => {
    wait.value -= 1
    if (wait.value <= 0) clearInterval(timer)
  }, 1000)
}
onBeforeUnmount(() => clearInterval(timer))

const resend = useMutation(() => api.auth.resendVerification(), {
  onSuccess: () => {
    stamp.value++
    startCooldown()
  },
  onError: (error) => {
    if (error.code === 'RATE_LIMITED') startCooldown()
  },
})

// A rate limit already shows as the countdown on the button.
const resendError = computed(() =>
  resend.error.value && resend.error.value.code !== 'RATE_LIMITED'
    ? toUserMessage(resend.error.value)
    : null,
)
const resendLabel = (idle: string) => (wait.value > 0 ? `You can resend in ${wait.value}s` : idle)

const continueTo = computed(() => (session.user ? destinationFor(session.user) : linkTo('sign-in')))
</script>

<template>
  <div v-if="state === 'loading'" class="flex flex-col items-center gap-4 py-16 text-center">
    <BSpinner :size="32" />
    <p class="text-body-lg text-subtle" role="status">
      {{ token ? 'Confirming your email…' : 'Loading…' }}
    </p>
    <h1 id="auth-heading" data-auth-heading tabindex="-1" class="sr-only">Confirm your email</h1>
  </div>

  <div v-else-if="state === 'verified'" class="flex flex-col gap-8">
    <AuthHeading
      title="Your email is confirmed"
      icon="success"
      tone="success"
      :description="
        session.user
          ? 'You can book a screen whenever you are ready.'
          : 'Sign in to book your first screen.'
      "
    />
    <BButton :to="continueTo" replace appearance="bold" size="lg" full-width>
      {{ session.user ? 'Go to your dashboard' : 'Sign in' }}
    </BButton>
  </div>

  <div v-else-if="state === 'invalid'" class="flex flex-col gap-8">
    <AuthHeading
      title="This link has expired"
      icon="warning"
      tone="danger"
      :description="
        session.user
          ? 'Confirmation links work once, for 24 hours. Send yourself a new one.'
          : 'Confirmation links work once, for 24 hours. Sign in to get a new one.'
      "
    />
    <template v-if="session.user">
      <BSectionMessage v-if="resendError" appearance="error">{{ resendError }}</BSectionMessage>
      <BButton
        appearance="bold"
        size="lg"
        full-width
        :loading="resend.isPending.value"
        :disabled="wait > 0"
        @click="resend.run()"
      >
        {{ resendLabel('Send a new link') }}
      </BButton>
      <component :is="DevEmailLink" v-if="DevEmailLink" kind="verify_email" :stamp="stamp" />
    </template>
    <BButton
      v-else
      :to="linkTo('sign-in', { redirect: '/verify-email' })"
      replace
      appearance="bold"
      size="lg"
      full-width
    >
      Sign in
    </BButton>
  </div>

  <div v-else-if="state === 'failed'" class="flex flex-col gap-8">
    <AuthHeading title="We couldn't confirm your email" icon="error" tone="danger">
      {{ failure }}
    </AuthHeading>
    <BButton appearance="bold" size="lg" full-width @click="confirm(token)">Try again</BButton>
  </div>

  <div v-else-if="state === 'signed-out'" class="flex flex-col gap-8">
    <AuthHeading
      title="Confirm your email"
      icon="email"
      description="Open the link in the email we sent you. To get a new one, sign in first."
    />
    <BButton
      :to="linkTo('sign-in', { redirect: '/verify-email' })"
      replace
      appearance="bold"
      size="lg"
      full-width
    >
      Sign in
    </BButton>
  </div>

  <div v-else class="flex flex-col gap-8">
    <AuthHeading title="Check your inbox" icon="email">
      We sent a link to
      <strong class="font-semibold text-default">{{ session.user?.email }}</strong
      >. Open it to confirm your address. You'll need to before your first booking.
    </AuthHeading>
    <div class="flex flex-col gap-3">
      <BButton :to="continueTo" replace appearance="bold" size="lg" full-width>
        Continue to your dashboard
      </BButton>
      <BButton
        appearance="subtle"
        size="lg"
        full-width
        :loading="resend.isPending.value"
        :disabled="wait > 0"
        @click="resend.run()"
      >
        {{ resendLabel('Resend email') }}
      </BButton>
    </div>
    <BSectionMessage v-if="resendError" appearance="error">{{ resendError }}</BSectionMessage>
    <component :is="DevEmailLink" v-if="DevEmailLink" kind="verify_email" :stamp="stamp" />
  </div>
</template>
