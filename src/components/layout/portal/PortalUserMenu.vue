<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useId, useTemplateRef, watch } from 'vue'
import { useRouter } from 'vue-router'

import { BAvatar, BIcon, BButton, BModal, BTextField, BSectionMessage } from '@/components/ui'
import { useForm } from '@/composables/useForm'
import { homePathFor } from '@/lib/auth-redirect'
import { toUserMessage } from '@/lib/errors'
import { api } from '@/services'
import { signInSchema } from '@/services/contracts/schemas'
import type { User } from '@/types/domain'
import { useSessionStore } from '@/stores/session'
import { useToastStore } from '@/stores/toasts'

/**
 * Account disclosure with authenticated accounts, add-account sign-in and sign-out.
 */
defineProps<{ collapsed?: boolean }>()

const session = useSessionStore()
const toasts = useToastStore()
const router = useRouter()
const open = ref(false)
const root = useTemplateRef<HTMLElement>('root')
const trigger = useTemplateRef<HTMLButtonElement>('trigger')
const panelId = useId()
const signingOut = ref(false)
const adding = ref(false)
const switching = ref(false)
const accounts = ref<User[]>([])
const form = useForm(signInSchema, { email: '', password: '' })

watch(open, async (value) => {
  if (!value) return
  try {
    accounts.value = await api.auth.listAccounts()
  } catch (error) {
    toasts.error({ title: 'Could not load accounts', description: toUserMessage(error) })
  }
})

function reloadFor(user: User) {
  // A fresh page discards queries and account-specific component state from the previous account.
  window.location.assign(homePathFor(user, router))
}

function addAccount() {
  open.value = false
  form.reset()
  adding.value = true
}

function submitAccount() {
  return form.submit(async (values) => {
    const result = await api.auth.signIn(values)
    form.values.password = ''
    reloadFor(result.user)
  })
}

async function switchAccount(account: User) {
  if (switching.value || account.id === session.user?.id) return
  switching.value = true
  try {
    reloadFor((await api.auth.switchAccount(account.id)).user)
  } catch (error) {
    switching.value = false
    toasts.error({ title: 'Could not switch accounts', description: toUserMessage(error) })
  }
}

function onPointerDown(event: PointerEvent) {
  if (open.value && !root.value?.contains(event.target as Node)) open.value = false
}
function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && open.value) {
    open.value = false
    trigger.value?.focus()
  }
}
onMounted(() => document.addEventListener('pointerdown', onPointerDown))
onBeforeUnmount(() => document.removeEventListener('pointerdown', onPointerDown))

async function signOut() {
  signingOut.value = true
  try {
    await session.signOut()
  } finally {
    signingOut.value = false
  }
  await router.replace('/')
  toasts.success({ title: "You're signed out" })
}

const item =
  'flex h-9 w-full items-center gap-2.5 rounded-md px-2.5 text-body text-default hover:bg-neutral-subtle-hovered active:bg-neutral-subtle-pressed'
</script>

<template>
  <div v-if="session.user" ref="root" class="relative" @keydown="onKeydown">
    <div
      v-show="open"
      :id="panelId"
      :class="[
        'absolute bottom-full z-(--z-popup) mb-2 flex flex-col rounded-lg bg-surface-overlay p-1 shadow-overlay motion-safe:animate-rise-in',
        collapsed ? 'left-0 w-56' : 'inset-x-0',
      ]"
    >
      <div v-if="collapsed" class="flex flex-col px-2.5 pt-1.5 pb-2">
        <span class="truncate text-body font-medium text-default">{{ session.user.name }}</span>
        <span class="truncate text-body-sm text-subtlest">{{ session.user.email }}</span>
      </div>
      <div
        v-if="accounts.length > 1"
        class="mb-1 max-h-64 overflow-y-auto border-b border-default pb-1"
      >
        <p class="px-2.5 py-2 text-body-sm text-subtlest">Your accounts</p>
        <button
          v-for="account in accounts"
          :key="account.id"
          type="button"
          class="flex min-h-14 w-full items-center gap-2 rounded-md px-2.5 py-2 text-left hover:bg-neutral-subtle-hovered"
          :disabled="switching || signingOut"
          :aria-label="`Switch to ${account.email}`"
          :aria-current="account.id === session.user.id ? 'true' : undefined"
          @click="switchAccount(account)"
        >
          <BAvatar :name="account.name" :size="24" />
          <span class="flex min-w-0 flex-1 flex-col"
            ><span class="truncate text-body font-medium">{{ account.name }}</span
            ><span class="truncate text-body-sm text-subtlest">{{ account.email }}</span></span
          >
          <BIcon
            v-if="account.id === session.user.id"
            name="success"
            :size="16"
            class="shrink-0 text-accent-green"
          />
        </button>
      </div>
      <button type="button" :class="item" :disabled="switching || signingOut" @click="addAccount">
        <BIcon name="add" :size="16" class="text-icon-subtle" />
        Add account
      </button>
      <button type="button" :class="item" :disabled="signingOut" @click="signOut">
        <BIcon name="signOut" :size="16" class="text-icon-subtle" />
        {{ signingOut ? 'Signing out…' : 'Sign out' }}
      </button>
    </div>

    <button
      ref="trigger"
      type="button"
      :aria-expanded="open"
      :aria-controls="panelId"
      :aria-label="collapsed ? `${session.user.name}, account menu` : undefined"
      :class="[
        'flex w-full items-center gap-2.5 rounded-lg text-left transition-colors duration-150 hover:bg-neutral-subtle-hovered',
        collapsed ? 'justify-center p-1' : 'p-2',
        open && 'bg-neutral-subtle-hovered',
      ]"
      @click="open = !open"
    >
      <BAvatar :name="session.user.name" :size="32" />
      <template v-if="!collapsed">
        <span class="flex min-w-0 flex-1 flex-col">
          <span class="flex items-center gap-1 text-body font-medium text-default">
            <span class="truncate">{{ session.user.name }}</span>
            <BIcon
              v-if="session.user.emailVerified"
              name="verified"
              variant="bold"
              :size="16"
              class="shrink-0 text-icon-accent-green"
              label="Email confirmed"
            />
          </span>
          <span class="truncate text-body-sm text-subtlest">{{ session.user.email }}</span>
        </span>
        <BIcon name="more" :size="16" class="shrink-0 text-icon-subtle" />
        <span class="sr-only">Account menu</span>
      </template>
    </button>
  </div>

  <BModal
    v-model:open="adding"
    title="Add account"
    description="Sign in to another account. Your current account stays signed in, and you can switch between them from this menu."
    size="sm"
    :close-on-backdrop="false"
  >
    <form class="flex flex-col gap-5 pt-3 pb-6" novalidate @submit.prevent="submitAccount">
      <BSectionMessage v-if="form.formError.value" appearance="error">{{
        form.formError.value
      }}</BSectionMessage>
      <BTextField
        v-model="form.values.email"
        label="Email"
        type="email"
        autocomplete="email"
        :error="form.errors.value.email"
        @blur="form.touch('email')"
      />
      <BTextField
        v-model="form.values.password"
        label="Password"
        type="password"
        autocomplete="current-password"
        :error="form.errors.value.password"
        @blur="form.touch('password')"
      />
      <BButton type="submit" appearance="bold" full-width :loading="form.submitting.value"
        >Sign in and add account</BButton
      >
    </form>
  </BModal>
</template>
