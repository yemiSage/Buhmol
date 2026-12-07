<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { BIcon } from '@/components/ui'
import { portalNav } from '@/layouts/portal/nav'
import { useSessionStore } from '@/stores/session'

const props = defineProps<{ menuOpen: boolean }>()
const emit = defineEmits<{ openMenu: [] }>()
const route = useRoute()
const session = useSessionStore()
const items = computed(() =>
  portalNav
    .filter((group) => !group.visibleFor || (session.user && group.visibleFor(session.user)))
    .flatMap((group) => group.items)
    .slice(0, 4),
)
function active(path: string, exact?: boolean) {
  return (
    (path === '/book' && route.path === '/account/preview') ||
    (exact ? route.path === path : route.path === path || route.path.startsWith(`${path}/`))
  )
}
const primaryActive = computed(() => items.value.some((item) => active(item.to, item.exact)))
const menuActive = computed(() => props.menuOpen || !primaryActive.value)
const menuLabel = computed(() => (!primaryActive.value ? (route.meta.title ?? 'Menu') : 'Menu'))
</script>

<template>
  <nav
    aria-label="Mobile account navigation"
    class="fixed inset-x-0 bottom-0 z-(--z-nav) flex items-center justify-around gap-1 border-t border-default bg-surface/90 px-2 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl lg:hidden"
  >
    <RouterLink
      v-for="item in items"
      :key="item.to"
      :to="route.path === '/account/preview' && item.to === '/book' ? '/account/preview' : item.to"
      :aria-current="active(item.to, item.exact) ? 'page' : undefined"
      :aria-label="item.label"
      :class="[
        'flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full px-2 text-body-sm font-medium',
        active(item.to, item.exact)
          ? 'bg-accent-green-bolder text-inverse'
          : 'text-icon-subtle hover:bg-neutral-subtle-hovered',
      ]"
    >
      <BIcon
        :name="item.icon"
        :variant="active(item.to, item.exact) ? 'bold' : 'linear'"
        :size="20"
      /><span v-if="active(item.to, item.exact)" class="max-w-14 truncate min-[400px]:max-w-28">{{
        route.path === '/account/preview'
          ? 'Preview'
          : item.to === '/book'
            ? 'Book a screen'
            : item.label
      }}</span>
    </RouterLink>
    <button
      type="button"
      :aria-label="`Open menu${!primaryActive ? `, ${menuLabel}` : ''}`"
      :aria-expanded="menuOpen"
      aria-controls="portal-mobile-menu"
      :class="[
        'flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full px-2 text-body-sm font-medium',
        menuActive
          ? 'bg-accent-green-bolder text-inverse'
          : 'text-icon-subtle hover:bg-neutral-subtle-hovered',
      ]"
      @click="emit('openMenu')"
    >
      <BIcon name="menu" :size="20" /><span
        v-if="menuActive"
        class="max-w-14 truncate min-[400px]:max-w-24"
        >{{ menuLabel }}</span
      >
    </button>
  </nav>
</template>
