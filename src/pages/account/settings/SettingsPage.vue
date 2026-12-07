<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import {
  BAvatar,
  BButton,
  BIcon,
  BSectionMessage,
  BSwitch,
  BTabs,
  BTextField,
} from '@/components/ui'
import { useForm } from '@/composables/useForm'
import { toUserMessage } from '@/lib/errors'
import { api } from '@/services'
import { changePasswordSchema, updateProfileSchema } from '@/services/contracts/schemas'
import { useSessionStore } from '@/stores/session'
import { useToastStore } from '@/stores/toasts'

const session = useSessionStore()
const toasts = useToastStore()
const tab = ref<'general' | 'security' | 'notifications'>('general')
const tabs = [
  { value: 'general' as const, label: 'General settings' },
  { value: 'security' as const, label: 'Privacy & security' },
  { value: 'notifications' as const, label: 'Notifications' },
]
const profile = useForm(updateProfileSchema, {
  name: session.user?.name ?? '',
  phone: session.user?.phone ?? '',
})
const password = useForm(changePasswordSchema, {
  currentPassword: '',
  password: '',
  confirmPassword: '',
})
const notifications = reactive({
  bookingUpdates: session.user?.notifications?.bookingUpdates ?? true,
  productUpdates: session.user?.notifications?.productUpdates ?? false,
})
const savingNotifications = ref(false)
const notificationError = ref('')
const userType = computed(() =>
  session.user?.accountType === 'company' ? 'Company account' : 'Individual account',
)
function saveProfile() {
  return profile.submit(async (values) => {
    session.updateUser(await api.auth.updateProfile(values))
    toasts.success({ title: 'Profile updated' })
  })
}
function savePassword() {
  return password.submit(async (values) => {
    await api.auth.changePassword(values)
    password.reset()
    toasts.success({
      title: 'Password changed',
      description: 'Other sessions for this account have been signed out.',
    })
  })
}
async function saveNotification(key: keyof typeof notifications, value: boolean) {
  if (savingNotifications.value) return
  const previous = notifications[key]
  notifications[key] = value
  savingNotifications.value = true
  notificationError.value = ''
  try {
    session.updateUser(await api.auth.updateProfile({ notifications: { ...notifications } }))
  } catch (caught) {
    notifications[key] = previous
    notificationError.value = toUserMessage(caught)
  } finally {
    savingNotifications.value = false
  }
}
</script>

<template>
  <div class="flex flex-1 flex-col gap-6">
    <header class="portal-page-header">
      <h1 class="text-display-md font-normal! tracking-tight">Settings</h1>
      <p class="mt-2 text-body text-subtle">Manage your profile, security and preferences.</p>
    </header>
    <BTabs
      v-model="tab"
      :tabs="tabs"
      label="Settings sections"
      id-prefix="account-settings"
      class="settings-tabs"
    />
    <div
      v-show="tab === 'general'"
      id="account-settings-panel-general"
      role="tabpanel"
      aria-labelledby="account-settings-tab-general"
      tabindex="0"
      class="grid gap-4 outline-none"
    >
      <section class="settings-row" aria-labelledby="profile-summary-title">
        <div class="settings-description">
          <h2 id="profile-summary-title"><BIcon name="profile" :size="16" />Your profile</h2>
          <p>Your identity across your Buhmol account.</p>
        </div>
        <div class="settings-fields">
          <div class="flex items-center gap-4 bg-surface">
            <BAvatar :name="session.user?.name ?? ''" :size="48" />
            <div>
              <p class="text-heading-sm">{{ session.user?.name }}</p>
              <p class="mt-1 text-body-sm text-subtle">{{ session.user?.email }}</p>
              <p class="mt-1 text-body-sm text-subtlest">{{ userType }}</p>
            </div>
          </div>
        </div>
      </section>
      <section class="settings-row" aria-labelledby="account-information-title">
        <div class="settings-description">
          <h2 id="account-information-title">
            <BIcon name="document" :size="16" />Account information
          </h2>
          <p>Keep your name and contact details up to date.</p>
        </div>
        <form class="settings-fields space-y-5" novalidate @submit.prevent="saveProfile">
          <BSectionMessage v-if="profile.formError.value" appearance="error">{{
            profile.formError.value
          }}</BSectionMessage
          ><BTextField
            v-model="profile.values.name"
            label="Full name"
            autocomplete="name"
            :error="profile.errors.value.name"
            @blur="profile.touch('name')"
          /><BTextField
            v-model="profile.values.phone"
            label="Phone number"
            type="tel"
            autocomplete="tel"
            :error="profile.errors.value.phone"
            @blur="profile.touch('phone')"
          />
          <div>
            <p class="text-body font-medium">Email address</p>
            <div
              class="mt-2 flex items-center gap-2 rounded-md border border-default bg-surface px-3 py-2 text-body text-subtle"
            >
              <BIcon name="email" :size="16" />{{ session.user?.email }}
            </div>
            <p class="mt-2 text-body-sm text-subtlest">This is the address you use to sign in.</p>
          </div>
          <div class="flex justify-end border-t border-default pt-5">
            <BButton type="submit" appearance="bold" :loading="profile.submitting.value"
              >Save changes</BButton
            >
          </div>
        </form>
      </section>
      <section class="settings-row" aria-labelledby="regional-settings-title">
        <div class="settings-description">
          <h2 id="regional-settings-title"><BIcon name="clock" :size="16" />Regional settings</h2>
          <p>Booking dates, schedules and payments follow the location of our screens.</p>
        </div>
        <dl class="settings-fields grid gap-5">
          <div>
            <dt class="text-body font-medium">Time zone</dt>
            <dd
              class="mt-2 rounded-md border border-default bg-surface px-3 py-2 text-body text-subtle"
            >
              Africa/Lagos · West Africa Time (UTC+01:00)
            </dd>
          </div>
          <div>
            <dt class="text-body font-medium">Currency</dt>
            <dd
              class="mt-2 rounded-md border border-default bg-surface px-3 py-2 text-body text-subtle"
            >
              Nigerian naira (₦)
            </dd>
          </div>
        </dl>
      </section>
    </div>
    <div
      v-show="tab === 'security'"
      id="account-settings-panel-security"
      role="tabpanel"
      aria-labelledby="account-settings-tab-security"
      tabindex="0"
      class="grid gap-4 outline-none"
    >
      <section class="settings-row" aria-labelledby="password-title">
        <div class="settings-description">
          <h2 id="password-title"><BIcon name="security" :size="16" />Password</h2>
          <p>Choose a strong password that you don't use anywhere else.</p>
        </div>
        <form class="settings-fields space-y-5" novalidate @submit.prevent="savePassword">
          <BSectionMessage v-if="password.formError.value" appearance="error">{{
            password.formError.value
          }}</BSectionMessage
          ><BTextField
            v-model="password.values.currentPassword"
            label="Current password"
            type="password"
            autocomplete="current-password"
            :error="password.errors.value.currentPassword"
            @blur="password.touch('currentPassword')"
          /><BTextField
            v-model="password.values.password"
            label="New password"
            type="password"
            autocomplete="new-password"
            hint="Use at least 8 characters, including a letter and a number."
            :error="password.errors.value.password"
            @blur="password.touch('password')"
          /><BTextField
            v-model="password.values.confirmPassword"
            label="Confirm new password"
            type="password"
            autocomplete="new-password"
            :error="password.errors.value.confirmPassword"
            @blur="password.touch('confirmPassword')"
          />
          <div class="flex justify-end border-t border-default pt-5">
            <BButton type="submit" appearance="bold" :loading="password.submitting.value"
              >Update password</BButton
            >
          </div>
        </form>
      </section>
      <section class="settings-row" aria-labelledby="connected-accounts-title">
        <div class="settings-description">
          <h2 id="connected-accounts-title"><BIcon name="people" :size="16" />Multiple accounts</h2>
          <p>Manage different individual or company accounts from the same browser.</p>
        </div>
        <div class="settings-fields">
          <p class="text-body text-subtle">
            Open your account menu at the bottom of the sidebar to add another account or switch
            between accounts you have signed in to.
          </p>
        </div>
      </section>
    </div>
    <div
      v-show="tab === 'notifications'"
      id="account-settings-panel-notifications"
      role="tabpanel"
      aria-labelledby="account-settings-tab-notifications"
      tabindex="0"
      class="grid gap-4 outline-none"
    >
      <section class="settings-row" aria-labelledby="email-notifications-title">
        <div class="settings-description">
          <h2 id="email-notifications-title">
            <BIcon name="notification" :size="16" />Email notifications
          </h2>
          <p>Choose which updates you want to receive. Changes are saved automatically.</p>
        </div>
        <div class="settings-fields space-y-6">
          <BSectionMessage v-if="notificationError" appearance="error">{{
            notificationError
          }}</BSectionMessage
          ><BSwitch
            :model-value="notifications.bookingUpdates"
            label="Campaign updates"
            description="Ad review outcomes and when your campaign goes live."
            trailing
            :disabled="savingNotifications"
            @update:model-value="saveNotification('bookingUpdates', $event)"
          />
          <hr class="border-default" />
          <BSwitch
            :model-value="notifications.productUpdates"
            label="Product news and offers"
            description="New screens, product improvements and occasional offers."
            trailing
            :disabled="savingNotifications"
            @update:model-value="saveNotification('productUpdates', $event)"
          />
          <p class="text-body-sm text-subtlest">
            Payment receipts, account security and essential service messages are always sent.
          </p>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.settings-row {
  display: grid;
  gap: 20px;
  border-radius: 12px;
  background: var(--ds-surface-sunken);
  padding: 24px;
}
.settings-description h2 {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 500;
  color: var(--ds-text);
}
.settings-description p {
  max-width: 260px;
  margin-top: 10px;
  color: var(--ds-text-subtle);
  font-size: 14px;
  line-height: 1.5;
}
.settings-fields {
  min-width: 0;
  border-radius: 8px;
  padding: 20px;
  background: var(--ds-surface);
}
.settings-tabs :deep([aria-selected='true']) {
  color: var(--ds-text);
}
.settings-tabs :deep(> span) {
  background: var(--ds-text);
}
@media (min-width: 64rem) {
  .settings-row {
    grid-template-columns: minmax(180px, 1fr) minmax(0, 3fr);
    gap: 32px;
  }
}
</style>
