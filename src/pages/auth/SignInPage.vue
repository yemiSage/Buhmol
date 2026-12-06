<script setup lang="ts">
import { RouterLink } from 'vue-router'

import { BButton, BSectionMessage, BTextField } from '@/components/ui'
import { useForm } from '@/composables/useForm'
import { signInSchema } from '@/services/contracts/schemas'
import { useSessionStore } from '@/stores/session'

import AuthHeading from './parts/AuthHeading.vue'
import AuthSwitch from './parts/AuthSwitch.vue'
import { useAuthLinks } from './parts/useAuthLinks'

const session = useSessionStore()
const { redirect, linkTo, finish } = useAuthLinks()

const form = useForm(
  signInSchema,
  { email: '', password: '' },
  {
    // These two messages are written for this form, unlike the generic "session ended" one.
    errorMessage: (error) =>
      error.code === 'UNAUTHENTICATED' || error.code === 'ACCOUNT_SUSPENDED' ? error.message : null,
  },
)

function onSubmit() {
  return form.submit(async (values) => {
    const user = await session.signIn(values)
    await finish(user)
  })
}
</script>

<template>
  <div class="flex flex-col gap-8">
    <AuthHeading title="Welcome back">
      {{
        redirect
          ? 'Sign in to continue where you left off.'
          : 'Sign in to manage your bookings, ads and payments.'
      }}
    </AuthHeading>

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
      <div class="flex flex-col gap-2">
        <BTextField
          v-model="form.values.password"
          label="Password"
          type="password"
          name="password"
          autocomplete="current-password"
          :error="form.errors.value.password"
          @blur="form.touch('password')"
        />
        <RouterLink
          :to="linkTo('forgot-password')"
          replace
          class="self-end rounded-xs text-body font-medium text-link underline-offset-2 hover:underline"
        >
          Forgot password?
        </RouterLink>
      </div>

      <BButton
        type="submit"
        appearance="bold"
        size="lg"
        full-width
        :loading="form.submitting.value"
      >
        Sign in
      </BButton>
    </form>

    <AuthSwitch prompt="New to Buhmol?" label="Create an account" :to="linkTo('register')" />
  </div>
</template>
