<script setup lang="ts">
import { ref } from 'vue'
import { z } from 'zod'

import {
  BButton,
  BCheckbox,
  BRadioGroup,
  BSegmentedControl,
  BSectionMessage,
  BSelect,
  BSwitch,
  BTextarea,
  BTextField,
} from '@/components/ui'
import { useForm } from '@/composables/useForm'
import { apiError } from '@/lib/errors'
import { useToastStore } from '@/stores/toasts'

import DsSection from '../DsSection.vue'
import DsSpecimen from '../DsSpecimen.vue'

const toasts = useToastStore()

const schema = z.object({
  name: z.string().trim().min(2, 'Enter the name of the person we should contact'),
  email: z.email('Enter an email address like name@company.com'),
  phone: z
    .string()
    .regex(/^0?[789][01]\d{8}$/, 'Enter a Nigerian mobile number, like 0803 123 4567'),
  packageCode: z.string().min(1, 'Choose a slot package'),
  brief: z.string().max(280, 'Keep the brief under 280 characters').optional(),
  agree: z.boolean().refine((v) => v, 'Confirm you have read the advertising policy'),
})

const form = useForm(schema, {
  name: '',
  email: '',
  phone: '',
  packageCode: '',
  brief: '',
  agree: false,
})

const packages = [
  { value: 'full', label: 'Full loop · 8 slots' },
  { value: 'half', label: 'Half loop · 4 slots' },
  { value: 'quarter', label: 'Quarter loop · 2 slots' },
  { value: 'single', label: 'Single slot' },
]

function onSubmit() {
  return form.submit(async (values) => {
    await new Promise((resolve) => setTimeout(resolve, 900))
    // Shows how server validation errors land on fields.
    if (values.email.toLowerCase() === 'taken@example.com') {
      throw apiError('VALIDATION_ERROR', 'Check the highlighted fields.', {
        email: 'An account already uses this email. Sign in instead.',
      })
    }
    toasts.success({
      title: 'Enquiry sent',
      description: `We'll reply to ${values.email} within one working day.`,
    })
    form.reset()
  })
}

const audience = ref(['Commuters', 'Shoppers'])
const placement = ref<'automatic' | 'manual' | ''>('automatic')
const period = ref<'day' | 'week' | 'month' | 'quarter'>('month')
const slots = ref<'1' | '2' | '4' | '8'>('2')
</script>

<template>
  <DsSection
    id="forms"
    title="Forms"
    description="Labels above fields, always visible. Errors appear after a field is left, or on submit, and say how to fix the problem. Submit stays enabled."
  >
    <DsSpecimen
      title="Validated form"
      note="Uses useForm with a zod schema. Submit it empty to see errors and focus moving to the first one. Use taken@example.com to see a server error land on its field."
    >
      <form class="grid max-w-2xl gap-5 md:grid-cols-2" novalidate @submit.prevent="onSubmit">
        <BSectionMessage v-if="form.formError.value" appearance="error" class="md:col-span-2">
          {{ form.formError.value }}
        </BSectionMessage>
        <BTextField
          v-model="form.values.name"
          name="name"
          label="Contact name"
          autocomplete="name"
          required
          :error="form.errors.value.name"
          @blur="form.touch('name')"
        />
        <BTextField
          v-model="form.values.email"
          name="email"
          type="email"
          label="Work email"
          autocomplete="email"
          required
          :error="form.errors.value.email"
          @blur="form.touch('email')"
        />
        <BTextField
          v-model="form.values.phone"
          name="phone"
          type="tel"
          label="Phone number"
          prefix="+234"
          autocomplete="tel-national"
          required
          :error="form.errors.value.phone"
          @blur="form.touch('phone')"
        />
        <BSelect
          v-model="form.values.packageCode"
          name="packageCode"
          label="Slot package"
          placeholder="Choose a package"
          required
          :options="packages"
          :error="form.errors.value.packageCode"
          @blur="form.touch('packageCode')"
        />
        <div class="md:col-span-2">
          <BTextarea
            v-model="form.values.brief"
            name="brief"
            label="Campaign brief"
            optional
            hint="What you're promoting and when. This helps us suggest a location."
            :maxlength="280"
            :error="form.errors.value.brief"
            @blur="form.touch('brief')"
          />
        </div>
        <div class="md:col-span-2">
          <BCheckbox
            v-model="form.values.agree"
            name="agree"
            label="I've read the advertising policy"
            description="Ads that break the policy are rejected and refunded."
            :error="form.errors.value.agree"
          />
        </div>
        <div class="flex gap-3 md:col-span-2">
          <BButton type="submit" appearance="primary" :loading="form.submitting.value"
            >Send enquiry</BButton
          >
          <BButton appearance="subtle" @click="form.reset()">Clear</BButton>
        </div>
      </form>
    </DsSpecimen>

    <DsSpecimen title="Field states">
      <div class="grid max-w-2xl gap-5 md:grid-cols-2">
        <BTextField label="Default" placeholder="Lekki Phase 1" />
        <BTextField
          label="With hint"
          hint="Shown on invoices and receipts."
          model-value="Kola Foods Ltd"
        />
        <BTextField
          label="Error"
          model-value="kola@"
          error="Enter an email address like name@company.com"
        />
        <BTextField label="Disabled" model-value="BHM-24A7K2" disabled />
        <BTextField label="Password" type="password" model-value="Password123!" />
        <BTextField
          label="Search"
          type="search"
          icon-before="search"
          placeholder="Search bookings"
          clearable
        />
        <BTextField label="Amount" prefix="₦" model-value="520,000" />
        <BTextField label="Read only" model-value="1920 × 640" readonly />
      </div>
    </DsSpecimen>

    <DsSpecimen
      title="Choices"
      note="Checkboxes for independent options, radios for one of a few, switches for settings that apply at once."
    >
      <div class="grid gap-8 md:grid-cols-3">
        <fieldset class="flex flex-col gap-3">
          <legend class="mb-2 text-body font-medium text-default">Audience</legend>
          <BCheckbox v-model="audience" value="Commuters" label="Commuters" />
          <BCheckbox v-model="audience" value="Shoppers" label="Shoppers" />
          <BCheckbox v-model="audience" value="Students" label="Students" />
          <BCheckbox label="Disabled" disabled />
          <BCheckbox label="Indeterminate" indeterminate />
        </fieldset>
        <BRadioGroup
          v-model="placement"
          label="Review mode"
          name="review-mode"
          :options="[
            {
              value: 'automatic',
              label: 'Automatic',
              description: 'Approve when the screening score is high enough',
            },
            { value: 'manual', label: 'Manual', description: 'An admin reviews every ad' },
          ]"
        />
        <div class="flex flex-col gap-4">
          <BSwitch label="Email me when an ad is approved" :model-value="true" />
          <BSwitch label="Weekly summary" />
          <BSwitch label="Disabled" disabled />
        </div>
      </div>
      <div class="mt-8 flex flex-wrap items-end gap-8">
        <BSegmentedControl
          v-model="period"
          label="Length of booking"
          show-label
          :options="[
            { value: 'day', label: '1 day' },
            { value: 'week', label: '1 week' },
            { value: 'month', label: '1 month' },
            { value: 'quarter', label: '3 months' },
          ]"
        />
        <BSegmentedControl
          v-model="slots"
          label="Slots per loop"
          show-label
          size="sm"
          :options="[
            { value: '1', label: '1' },
            { value: '2', label: '2' },
            { value: '4', label: '4' },
            { value: '8', label: '8' },
          ]"
        />
      </div>
    </DsSpecimen>
  </DsSection>
</template>
