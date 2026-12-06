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
 * Public site header: logo, section links, Sign in and Book a slot. Below 768px the links move into
 * a disclosure menu.
 *
 * On the home page it floats over the hero film as a glass pill, light on the photo, and turns
 * solid once the hero has scrolled past. Elsewhere it is a bar that sticks to the top and picks up
 * a border once the page scrolls.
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
const pastHero = ref(false)
const toggle = useTemplateRef<HTMLButtonElement>('toggle')

/** The home page (and the auth overlay over it) opens on the full-screen hero. */
const floating = computed(() => route.name === 'home' || !!route.meta.overlay)
/** Over the hero's photo: light text on glass. */
const onPhoto = computed(() => floating.value && !pastHero.value)

function onScroll() {
  scrolled.value = window.scrollY > 8
  pastHero.value = window.scrollY > window.innerHeight - 96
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
  <header v-if="floating" class="fixed inset-x-0 top-0 z-(--z-nav) px-3 pt-3 sm:px-4 sm:pt-5">
    <div
      :class="[
        'mx-auto flex h-14 items-center gap-1 rounded-full border pr-2 pl-4 backdrop-blur-xl transition-[background-color,border-color,color,box-shadow] duration-300 ease-out-practical md:w-fit md:gap-2',
        onPhoto
          ? 'border-white/15 bg-[#140e0a]/30 text-white'
          : 'border-default bg-surface/85 text-default shadow-overlay',
      ]"
    >
      <RouterLink
        to="/"
        class="rounded-full pr-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current md:pr-8"
        aria-label="Buhmol Media, home"
      >
        <BrandLogo inherit />
      </RouterLink>

      <nav aria-label="Main" class="hidden md:block">
        <ul class="flex items-center">
          <li v-for="section in homeSections" :key="section.hash">
            <RouterLink
              :to="homeSection(section.hash)"
              :class="[
                'rounded-full px-3 py-2 text-body font-medium transition-colors duration-150',
                onPhoto
                  ? 'text-white/75 hover:bg-white/10 hover:text-white'
                  : 'text-subtle hover:bg-neutral-subtle-hovered hover:text-default',
              ]"
            >
              {{ section.label }}
            </RouterLink>
          </li>
        </ul>
      </nav>

      <span class="mx-1 hidden h-5 w-px bg-current opacity-20 md:block" aria-hidden="true" />

      <div class="ml-auto flex items-center gap-1 md:ml-0">
        <RouterLink
          :to="account.to"
          :class="[
            'hidden rounded-full px-3 py-2 text-body font-medium transition-colors duration-150 sm:block',
            onPhoto
              ? 'text-white/75 hover:bg-white/10 hover:text-white'
              : 'text-subtle hover:bg-neutral-subtle-hovered hover:text-default',
          ]"
        >
          {{ account.label }}
        </RouterLink>
        <RouterLink
          :to="bookRoute"
          :class="[
            'inline-flex h-10 items-center rounded-full px-4 text-body font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current',
            onPhoto
              ? 'bg-white text-[#16110d] hover:bg-white/90'
              : 'bg-neutral-bold text-inverse hover:bg-neutral-bold-hovered',
          ]"
        >
          Book a slot
        </RouterLink>
        <button
          ref="toggle"
          type="button"
          :class="[
            'inline-grid size-10 place-items-center rounded-full md:hidden',
            onPhoto ? 'hover:bg-white/10' : 'hover:bg-neutral-subtle-hovered',
          ]"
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
      :class="[
        'mt-2 rounded-3xl border p-2 backdrop-blur-xl md:hidden motion-safe:animate-rise-in',
        onPhoto
          ? 'border-white/15 bg-[#140e0a]/70 text-white'
          : 'border-default bg-surface/95 text-default shadow-overlay',
      ]"
    >
      <ul class="flex flex-col">
        <li v-for="section in homeSections" :key="section.hash">
          <RouterLink
            :to="homeSection(section.hash)"
            :class="[
              'flex h-12 items-center rounded-2xl px-4 text-body-lg font-medium',
              onPhoto ? 'hover:bg-white/10' : 'hover:bg-neutral-subtle-hovered',
            ]"
            @click="menuOpen = false"
          >
            {{ section.label }}
          </RouterLink>
        </li>
        <li class="sm:hidden">
          <RouterLink
            :to="account.to"
            :class="[
              'flex h-12 items-center rounded-2xl px-4 text-body-lg font-medium',
              onPhoto ? 'hover:bg-white/10' : 'hover:bg-neutral-subtle-hovered',
            ]"
          >
            {{ account.label }}
          </RouterLink>
        </li>
      </ul>
    </nav>
  </header>

  <header
    v-else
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
