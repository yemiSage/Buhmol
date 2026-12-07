<script setup lang="ts">
import { ref } from 'vue'
import { useRoute } from 'vue-router'

import { BButton, BIconButton, BSelect } from '@/components/ui'
import { api } from '@/services'
import {
  devAccounts,
  devSignInAs,
  getMockControls,
  resetDb,
  setMockControls,
} from '@/services/mock'
import { useSessionStore } from '@/stores/session'
import { useToastStore } from '@/stores/toasts'
import type { ApiErrorCode } from '@/types/api'

/**
 * Development only (VITE_ENABLE_DEV_TOOLS=true, mock mode). Lets anyone reviewing the build switch
 * accounts and force slow or failing requests, so every loading, empty and error state can be seen
 * without editing code. Never shipped in production builds.
 */
const session = useSessionStore()
const route = useRoute()
const toasts = useToastStore()
const open = ref(false)

const SIGNED_OUT = '__signed_out__'
const accounts = devAccounts()
const accountOptions = [
  { value: SIGNED_OUT, label: 'Signed out (visitor)' },
  ...accounts.map((a) => ({
    value: a.id,
    label: `${a.name} · ${a.role === 'customer' && a.companyRole ? `company ${a.companyRole}` : a.role.replace('_', ' ')}${a.status !== 'active' ? ` (${a.status})` : ''}`,
  })),
]
const account = ref<string>(session.user?.id ?? SIGNED_OUT)

const controls = getMockControls()
const latency = ref(String(controls.latencyMs))
const errorRate = ref(String(controls.errorRate))
const failNext = ref<ApiErrorCode | ''>('')

const latencyOptions = [
  { value: '0', label: 'Instant (0 ms)' },
  { value: '150', label: 'Fast (150 ms)' },
  { value: '450', label: 'Typical (450 ms)' },
  { value: '1500', label: 'Slow (1.5 s)' },
  { value: '4000', label: 'Very slow (4 s)' },
]
const errorRateOptions = [
  { value: '0', label: 'Never' },
  { value: '0.1', label: '1 in 10 requests' },
  { value: '0.3', label: '3 in 10 requests' },
  { value: '1', label: 'Every request' },
]
const failOptions: { value: ApiErrorCode; label: string }[] = [
  { value: 'SERVER_ERROR', label: 'Server error (500)' },
  { value: 'NETWORK_ERROR', label: 'Network error (offline)' },
  { value: 'TIMEOUT', label: 'Timeout' },
  { value: 'UNAUTHENTICATED', label: 'Session expired (401)' },
  { value: 'FORBIDDEN', label: 'Forbidden (403)' },
  { value: 'RATE_LIMITED', label: 'Rate limited (429)' },
]

async function switchAccount(id: string | '') {
  if (id === SIGNED_OUT || id === '') await api.auth.signOut()
  else devSignInAs(id)
  await session.refresh()
  toasts.info({ title: session.user ? `Signed in as ${session.user.name}` : 'Signed out' })
}

function armFailure() {
  if (!failNext.value) return
  setMockControls({ failNext: failNext.value })
  toasts.warning({ title: 'The next request will fail', description: failNext.value })
  failNext.value = ''
}

function resetData() {
  resetDb()
  window.location.reload()
}
</script>

<template>
  <div
    :class="[
      'fixed right-4 z-(--z-popup) flex flex-col items-end gap-2',
      route.meta.layout === 'portal'
        ? 'bottom-[calc(5.5rem+env(safe-area-inset-bottom))] lg:bottom-4'
        : 'bottom-4',
    ]"
  >
    <section
      v-if="open"
      id="dev-panel"
      aria-label="Developer controls"
      class="flex w-80 animate-rise-in flex-col gap-4 rounded-lg bg-surface-overlay p-4 shadow-overlay"
    >
      <header class="flex items-start justify-between gap-2">
        <div>
          <h2 class="text-heading-xs text-default">Mock backend</h2>
          <p class="text-body-sm text-subtle">Development only. Data is saved in this browser.</p>
        </div>
        <BIconButton
          icon="close"
          label="Close developer controls"
          size="sm"
          @click="open = false"
        />
      </header>

      <BSelect
        v-model="account"
        label="Signed in as"
        size="sm"
        :options="accountOptions"
        @update:model-value="switchAccount"
      />
      <BSelect
        v-model="latency"
        label="Response time"
        size="sm"
        :options="latencyOptions"
        @update:model-value="(v) => setMockControls({ latencyMs: Number(v) })"
      />
      <BSelect
        v-model="errorRate"
        label="Random failures"
        size="sm"
        :options="errorRateOptions"
        @update:model-value="(v) => setMockControls({ errorRate: Number(v) })"
      />
      <div class="flex items-end gap-2">
        <div class="min-w-0 flex-1">
          <BSelect
            v-model="failNext"
            label="Fail the next request"
            placeholder="Choose an error"
            size="sm"
            :options="failOptions"
          />
        </div>
        <BButton size="sm" :disabled="!failNext" @click="armFailure">Arm</BButton>
      </div>
      <BButton size="sm" appearance="subtle" icon-before="refresh" @click="resetData"
        >Reset mock data</BButton
      >
    </section>

    <BIconButton
      icon="settings"
      label="Developer controls"
      appearance="default"
      :pressed="open"
      aria-controls="dev-panel"
      class="shadow-raised"
      @click="open = !open"
    />
  </div>
</template>
