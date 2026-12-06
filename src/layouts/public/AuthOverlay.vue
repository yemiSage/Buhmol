<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, useTemplateRef, watch } from 'vue'
import { RouterView, useRoute, useRouter } from 'vue-router'

import BrandLogo from '@/components/layout/BrandLogo.vue'
import { BIconButton } from '@/components/ui'
import AuthShowcase from '@/pages/auth/parts/AuthShowcase.vue'

/**
 * The auth screens (sign in, register, password reset, email confirmation) as an overlay on the
 * home page, so signing up never feels like leaving the site. A native modal <dialog>: focus stays
 * inside, Escape closes, the page behind is inert.
 *
 * Desktop: a split panel, the form on the left and a picture of the product on the right.
 * Below 1024px: full screen, form only.
 *
 * Each screen is a route rendered in the `overlay` named view, so its URL can be shared and Back
 * closes it. Moving between screens replaces the history entry, so one Back always closes.
 */
const route = useRoute()
const router = useRouter()
const dialog = useTemplateRef<HTMLDialogElement>('dialog')

function close() {
  const back = (window.history.state as { back?: string | null } | null)?.back
  if (back && !router.resolve(back).meta.overlay) router.back()
  else void router.replace({ name: 'home' })
}

function onCancel(event: Event) {
  event.preventDefault()
  close()
}

onMounted(() => {
  dialog.value?.showModal()
  document.documentElement.style.overflow = 'hidden'
})
onBeforeUnmount(() => {
  document.documentElement.style.overflow = ''
})

// A new screen in the same overlay: start reading from its heading.
watch(
  () => route.name,
  async () => {
    await nextTick()
    dialog.value?.querySelector<HTMLElement>('[data-auth-heading]')?.focus()
    dialog.value?.querySelector('[data-auth-scroll]')?.scrollTo({ top: 0 })
  },
)
</script>

<template>
  <dialog
    ref="dialog"
    aria-labelledby="auth-heading"
    class="auth-overlay z-(--z-modal) m-0 h-dvh max-h-none w-screen max-w-none bg-surface p-0 backdrop:bg-blanket backdrop:backdrop-blur-sm lg:m-auto lg:h-[min(800px,calc(100dvh-3rem))] lg:w-[min(1200px,calc(100vw-3rem))] lg:rounded-2xl lg:shadow-overlay"
    @cancel="onCancel"
  >
    <div class="grid h-full lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div data-auth-scroll class="flex min-h-0 flex-col overflow-y-auto">
        <div
          class="sticky top-0 z-1 flex items-center justify-between bg-surface px-4 py-3 sm:px-8 sm:py-5"
        >
          <BrandLogo />
          <BIconButton icon="close" label="Close" appearance="subtle" @click="close" />
        </div>
        <div class="flex flex-1 flex-col justify-center px-5 pt-6 pb-12 sm:px-8">
          <div class="mx-auto w-full max-w-100">
            <RouterView name="overlay" />
          </div>
        </div>
      </div>
      <AuthShowcase class="m-3 ml-0 hidden lg:flex" />
    </div>
  </dialog>
</template>

<style scoped>
.auth-overlay[open] {
  animation: overlay-in var(--ds-duration-long) var(--ds-easing-out-bold);
}
.auth-overlay[open]::backdrop {
  animation: blanket-in var(--ds-duration-long) var(--ds-easing-inout-bold);
}
@keyframes overlay-in {
  from {
    opacity: 0;
    transform: translateY(16px) scale(0.99);
  }
}
@keyframes blanket-in {
  from {
    opacity: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .auth-overlay[open],
  .auth-overlay[open]::backdrop {
    animation: none;
  }
}
</style>
