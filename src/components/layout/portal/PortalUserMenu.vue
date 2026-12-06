<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useId, useTemplateRef } from 'vue'
import { RouterLink, useRouter } from 'vue-router'

import { BAvatar, BIcon } from '@/components/ui'
import { useSessionStore } from '@/stores/session'
import { useToastStore } from '@/stores/toasts'

/**
 * The signed-in person at the foot of the sidebar, with a small menu: back to the site, sign out.
 * A disclosure, not an ARIA menu: two plain links and buttons, reached with Tab.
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
      <RouterLink to="/" :class="item" @click="open = false">
        <BIcon name="home" :size="16" class="text-icon-subtle" />
        Back to the website
      </RouterLink>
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
</template>
