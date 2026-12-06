<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

import { BButton, BSectionMessage, BTextField } from '@/components/ui'
import { useForm } from '@/composables/useForm'
import { isApiError } from '@/lib/errors'
import { api } from '@/services'
import { resetPasswordSchema } from '@/services/contracts/schemas'

import AuthHeading from './parts/AuthHeading.vue'
import { useAuthLinks } from './parts/useAuthLinks'

/** Opened from the reset email: /reset-password?token=... */
const route = useRoute()
const { linkTo } = useAuthLinks()

const token = computed(() => (typeof route.query.token === 'string' ? route.query.token : ''))
const state = ref<'form' | 'done' | 'invalid'>('form')

const form = useForm(resetPasswordSchema, { token: token.value, password: '' })

// A newer link opened in the same tab.
watch(token, (next) => {
  form.values.token = next
  state.value = 'form'
})

function onSubmit() {
  return form.submit(async (values) => {
    try {
      await api.auth.resetPassword(values)
      state.value = 'done'
    } catch (error) {
      if (isApiError(error) && error.code === 'TOKEN_INVALID') state.value = 'invalid'
      else throw error
    }
  })
}
</script>

<template>
  <div v-if="!token || state === 'invalid'" class="flex flex-col gap-8">
    <AuthHeading
      title="This link has expired"
      icon="warning"
      tone="danger"
      description="Reset links work once, for 1 hour. Ask for a new one and use the newest email."
    />
    <BButton :to="linkTo('forgot-password')" replace appearance="bold" size="lg" full-width>
      Send a new link
    </BButton>
  </div>

  <div v-else-if="state === 'done'" class="flex flex-col gap-8">
    <AuthHeading
      title="Password updated"
      icon="success"
      tone="success"
      description="You've been signed out everywhere else. Sign in with your new password."
    />
    <BButton :to="linkTo('sign-in')" replace appearance="bold" size="lg" full-width>
      Sign in
    </BButton>
  </div>

  <div v-else class="flex flex-col gap-8">
    <AuthHeading
      title="Set a new password"
      description="Choose a password you don't use anywhere else."
    />
    <form class="flex flex-col gap-5" novalidate @submit.prevent="onSubmit">
      <BSectionMessage v-if="form.formError.value" appearance="error">
        {{ form.formError.value }}
      </BSectionMessage>
      <BTextField
        v-model="form.values.password"
        label="New password"
        type="password"
        name="password"
        autocomplete="new-password"
        autofocus
        hint="At least 8 characters, with a letter and a number."
        :error="form.errors.value.password"
        @blur="form.touch('password')"
      />
      <BButton
        type="submit"
        appearance="bold"
        size="lg"
        full-width
        :loading="form.submitting.value"
      >
        Update password
      </BButton>
    </form>
  </div>
</template>
