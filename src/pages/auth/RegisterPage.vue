<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRouter } from 'vue-router'

import { BButton, BCheckbox, BSectionMessage, BSegmentedControl, BTextField } from '@/components/ui'
import { useForm } from '@/composables/useForm'
import { useRouteExists } from '@/composables/usePlannedRoute'
import { registerSchema } from '@/services/contracts/schemas'
import { useSessionStore } from '@/stores/session'

import AuthHeading from './parts/AuthHeading.vue'
import AuthSwitch from './parts/AuthSwitch.vue'
import { useAuthLinks } from './parts/useAuthLinks'

/**
 * Sign up as a person or a company (PRD 3.1). A company account makes the person its owner, so
 * they can invite colleagues later. After sign-up they are signed in and asked to confirm their
 * email; they can look around before they do.
 */
const router = useRouter()
const session = useSessionStore()
const routeExists = useRouteExists()
const { linkTo } = useAuthLinks()

const form = useForm(registerSchema, {
  accountType: 'individual',
  name: '',
  companyName: '',
  email: '',
  phone: '',
  password: '',
  acceptTerms: false,
})
const isCompany = computed(() => form.values.accountType === 'company')

const accountTypes = [
  { value: 'individual' as const, label: 'Individual' },
  { value: 'company' as const, label: 'Company' },
]

const policies = [
  { label: 'Terms and conditions', path: '/terms' },
  { label: 'Advertising policy', path: '/advertising-policy' },
  { label: 'Privacy policy', path: '/privacy' },
]

function onSubmit() {
  return form.submit(async (values) => {
    await session.register(values)
    await router.replace(linkTo('verify-email'))
  })
}
</script>

<template>
  <div class="flex flex-col gap-8">
    <AuthHeading
      title="Create your account"
      description="Book screens across Lagos, upload your ad and see when it plays."
    />

    <form class="flex flex-col gap-5" novalidate @submit.prevent="onSubmit">
      <BSectionMessage v-if="form.formError.value" appearance="error">
        {{ form.formError.value }}
      </BSectionMessage>

      <div class="flex flex-col gap-2">
        <BSegmentedControl
          v-model="form.values.accountType"
          :options="accountTypes"
          label="Account type"
          show-label
          full-width
        />
        <p class="text-body-sm text-subtlest">
          {{
            isCompany
              ? 'Bookings belong to the company. You can invite colleagues later.'
              : 'For yourself or your own brand. Bookings belong to you.'
          }}
        </p>
      </div>

      <BTextField
        v-if="isCompany"
        v-model="form.values.companyName"
        label="Company name"
        name="companyName"
        autocomplete="organization"
        :error="form.errors.value.companyName"
        @blur="form.touch('companyName')"
      />
      <BTextField
        v-model="form.values.name"
        label="Full name"
        name="name"
        autocomplete="name"
        :error="form.errors.value.name"
        @blur="form.touch('name')"
      />
      <BTextField
        v-model="form.values.email"
        :label="isCompany ? 'Work email' : 'Email'"
        type="email"
        name="email"
        autocomplete="email"
        :error="form.errors.value.email"
        @blur="form.touch('email')"
      />
      <BTextField
        v-model="form.values.phone"
        label="Phone number"
        type="tel"
        name="phone"
        autocomplete="tel-national"
        inputmode="tel"
        prefix="+234"
        placeholder="803 123 4567"
        hint="Only for questions about your bookings."
        :error="form.errors.value.phone"
        @blur="form.touch('phone')"
      />
      <BTextField
        v-model="form.values.password"
        label="Password"
        type="password"
        name="password"
        autocomplete="new-password"
        hint="At least 8 characters, with a letter and a number."
        :error="form.errors.value.password"
        @blur="form.touch('password')"
      />

      <div class="flex flex-col gap-2">
        <BCheckbox
          v-model="form.values.acceptTerms"
          name="acceptTerms"
          label="I agree to Buhmol's terms and advertising policy"
          :error="form.errors.value.acceptTerms"
        />
        <p class="pl-6 text-body-sm text-subtlest">
          <template v-for="(policy, index) in policies" :key="policy.path">
            <RouterLink
              v-if="routeExists(policy.path)"
              :to="policy.path"
              target="_blank"
              class="text-link hover:underline"
            >
              {{ policy.label }}
            </RouterLink>
            <span v-else>{{ policy.label }}</span>
            <span v-if="index < policies.length - 1" aria-hidden="true"> · </span>
          </template>
        </p>
      </div>

      <BButton
        type="submit"
        appearance="bold"
        size="lg"
        full-width
        :loading="form.submitting.value"
      >
        Create account
      </BButton>
    </form>

    <AuthSwitch prompt="Already have an account?" label="Sign in" :to="linkTo('sign-in')" />
  </div>
</template>
