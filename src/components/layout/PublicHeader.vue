<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'

import { BButton, BIcon } from '@/components/ui'
import { usePlannedRoute } from '@/composables/usePlannedRoute'
import { homeSection, homeSections } from '@/layouts/public/site'
import { homePathFor } from '@/lib/auth-redirect'
import { useSessionStore } from '@/stores/session'

import BrandLogo from './BrandLogo.vue'

/**
 * Public site header: logo, section links, Sign in and Book a slot. Sticks to the top and picks up
 * a border once the page scrolls. Below 768px the links move into a disclosure menu.
 */
const route = useRoute()
const router = useRouter()
const session = useSessionStore()
const planned = usePlannedRoute()
const bookRoute = planned('/locations', homeSection('#locations'))

/** Signed-in people get a way back to their dashboard instead of Sign in. */
const account = computed(() =>
  session.isSignedIn
    ? { to: homePathFor(session.user, router), label: 'Dashboard' }
    : { to: '/sign-in', label: 'Sign in' },
)

const menuOpen = ref(false)
const scrolled = ref(false)
const toggle = useTemplateRef<HTMLButtonElement>('toggle')

function onScroll() {
  scrolled.value = window.scrollY > 8
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && menuOpen.value) {
    menuOpen.value = false
    toggle.value?.focus()
  }
}

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  document.addEventListener('keydown', onKeydown)
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  document.removeEventListener('keydown', onKeydown)
})

// Following a link closes the menu, including a link to a section of the page already open.
watch(
  () => route.fullPath,
  () => (menuOpen.value = false),
)
</script>

<template>
  <header
    :class="[
      'sticky top-0 z-(--z-nav) border-b transition-[background-color,border-color] duration-200 ease-out-practical',
      scrolled || menuOpen
        ? 'border-canvas bg-canvas/90 backdrop-blur-md'
        : 'border-transparent bg-canvas',
    ]"
  >
    <div class="ds-container flex h-16 items-center gap-6">
      <RouterLink to="/" class="rounded-md" aria-label="Buhmol Media, home">
        <BrandLogo />
      </RouterLink>

      <nav aria-label="Main" class="hidden flex-1 justify-center md:flex">
        <ul class="flex items-center gap-1">
          <li v-for="section in homeSections" :key="section.hash">
            <RouterLink
              :to="homeSection(section.hash)"
              class="rounded-md px-3 py-2 text-body font-medium text-subtle transition-colors duration-150 hover:bg-neutral-subtle-hovered hover:text-default"
            >
              {{ section.label }}
            </RouterLink>
          </li>
        </ul>
      </nav>

      <div class="ml-auto flex items-center gap-2 md:ml-0">
        <BButton :to="account.to" appearance="subtle" class="hidden! sm:inline-flex!">
          {{ account.label }}
        </BButton>
        <BButton :to="bookRoute" appearance="bold">Book a slot</BButton>
        <button
          ref="toggle"
          type="button"
          class="inline-grid size-10 place-items-center rounded-md text-icon-subtle hover:bg-neutral-subtle-hovered active:bg-neutral-subtle-pressed md:hidden"
          :aria-expanded="menuOpen"
          aria-controls="mobile-menu"
          @click="menuOpen = !menuOpen"
        >
          <BIcon :name="menuOpen ? 'close' : 'menu'" :size="20" />
          <span class="sr-only">Menu</span>
        </button>
      </div>
    </div>

    <nav
      v-show="menuOpen"
      id="mobile-menu"
      aria-label="Main"
      class="border-t border-canvas pb-4 md:hidden motion-safe:animate-rise-in"
    >
      <ul class="ds-container flex flex-col pt-2">
        <li v-for="section in homeSections" :key="section.hash">
          <RouterLink
            :to="homeSection(section.hash)"
            class="flex h-12 items-center rounded-md px-2 text-body-lg font-medium text-default hover:bg-neutral-subtle-hovered"
            @click="menuOpen = false"
          >
            {{ section.label }}
          </RouterLink>
        </li>
        <li class="mt-2 border-t border-canvas pt-3 sm:hidden">
          <BButton :to="account.to" full-width>{{ account.label }}</BButton>
        </li>
      </ul>
    </nav>
  </header>
</template>
