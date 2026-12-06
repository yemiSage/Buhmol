<script setup lang="ts">
import { ref } from 'vue'

import { BButton, BSectionMessage, BTextField } from '@/components/ui'
import { useForm } from '@/composables/useForm'
import { api } from '@/services'
import { forgotPasswordSchema } from '@/services/contracts/schemas'

import AuthHeading from './parts/AuthHeading.vue'
import AuthSwitch from './parts/AuthSwitch.vue'
import { DevEmailLink } from './parts/devEmail'
import { useAuthLinks } from './parts/useAuthLinks'

/**
 * Asks for a reset link. The answer is the same whether or not the email has an account, so the
 * screen can't be used to find out who uses Buhmol.
 */
const { linkTo } = useAuthLinks()
const sentTo = ref<string | null>(null)
const stamp = ref(0)

const form = useForm(forgotPasswordSchema, { email: '' })

function onSubmit() {
  return form.submit(async (values) => {
    await api.auth.requestPasswordReset(values)
    sentTo.value = values.email
    stamp.value++
  })
}

function useAnotherEmail() {
  sentTo.value = null
  form.reset()
}
</script>

<template>
  <div v-if="sentTo" class="flex flex-col gap-8">
    <AuthHeading title="Check your email" icon="email">
      If <strong class="font-semibold text-default">{{ sentTo }}</strong> has a Buhmol account,
      we've sent it a link to set a new password. The link works for 1 hour.
    </AuthHeading>
    <div class="flex flex-col gap-3">
      <BButton :to="linkTo('sign-in')" replace appearance="bold" size="lg" full-width>
        Back to sign in
      </BButton>
      <BButton appearance="subtle" size="lg" full-width @click="useAnotherEmail">
        Use a different email
      </BButton>
    </div>
    <p class="text-body-sm text-subtlest">
      No email after a few minutes? Check your spam folder, then try again.
    </p>
    <component :is="DevEmailLink" v-if="DevEmailLink" kind="reset_password" :stamp="stamp" />
  </div>

  <div v-else class="flex flex-col gap-8">
    <AuthHeading
      title="Reset your password"
      description="Enter the email you signed up with and we'll send you a link to set a new password."
    />
    <form class="flex flex-col gap-5" novalidate @submit.prevent="onSubmit">
      <BSectionMessage v-if="form.formError.value" appearance="error">
        {{ form.formError.value }}
      </BSectionMessage>
      <BTextField
        v-model="form.values.email"
        label="Email"
        type="email"
        name="email"
        autocomplete="email"
        autofocus
        :error="form.errors.value.email"
        @blur="form.touch('email')"
      />
      <BButton
        type="submit"
        appearance="bold"
        size="lg"
        full-width
        :loading="form.submitting.value"
      >
        Send reset link
      </BButton>
    </form>
    <AuthSwitch prompt="Remembered it?" label="Back to sign in" :to="linkTo('sign-in')" />
  </div>
</template>
