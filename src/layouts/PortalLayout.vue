<script setup lang="ts">
import { ref, useTemplateRef, watch } from 'vue'
import { useRoute } from 'vue-router'

import EmailVerifyBanner from '@/components/layout/portal/EmailVerifyBanner.vue'
import PortalSidebar from '@/components/layout/portal/PortalSidebar.vue'
import PortalTopbar from '@/components/layout/portal/PortalTopbar.vue'

/**
 * Customer portal shell. Desktop (1024px and up): a grey sidebar that can collapse to icons, and
 * the page on a white panel. Smaller screens: a top bar with a menu button that opens the same
 * sidebar as a drawer.
 */
const COLLAPSED_KEY = 'buhmol.sidebar.collapsed'
const collapsed = ref(readCollapsed())
function readCollapsed() {
  try {
    return localStorage.getItem(COLLAPSED_KEY) === '1'
  } catch {
    return false
  }
}
function toggle() {
  collapsed.value = !collapsed.value
  try {
    localStorage.setItem(COLLAPSED_KEY, collapsed.value ? '1' : '0')
  } catch {
    // Remembered until reload only.
  }
}

const drawer = useTemplateRef<HTMLDialogElement>('drawer')
function openDrawer() {
  drawer.value?.showModal()
}
function closeDrawer() {
  drawer.value?.close()
}
function onDrawerClick(event: MouseEvent) {
  if (event.target === drawer.value) closeDrawer()
}

const route = useRoute()
watch(() => route.fullPath, closeDrawer)
</script>

<template>
  <div class="flex min-h-dvh bg-surface-sunken">
    <aside
      :class="[
        'sticky top-0 hidden h-dvh shrink-0 transition-[width] duration-200 ease-out-practical lg:block',
        collapsed ? 'w-17' : 'w-64',
      ]"
    >
      <PortalSidebar mode="rail" :collapsed="collapsed" @toggle="toggle" />
    </aside>

    <div class="flex min-w-0 flex-1 flex-col lg:py-2 lg:pr-2">
      <div
        class="flex flex-1 flex-col bg-surface lg:rounded-xl lg:border lg:border-default lg:shadow-raised"
      >
        <PortalTopbar @open-menu="openDrawer" />
        <main
          id="main"
          tabindex="-1"
          class="flex flex-1 flex-col gap-6 px-4 py-6 outline-none sm:px-6 lg:px-8"
        >
          <EmailVerifyBanner />
          <slot />
        </main>
      </div>
    </div>
  </div>

  <dialog
    ref="drawer"
    aria-label="Menu"
    class="portal-drawer m-0 h-dvh max-h-none w-[min(18rem,86vw)] max-w-none bg-surface-sunken p-0 backdrop:bg-blanket lg:hidden"
    @click="onDrawerClick"
  >
    <PortalSidebar mode="drawer" @close="closeDrawer" />
  </dialog>
</template>

<style scoped>
.portal-drawer[open] {
  animation: drawer-in var(--ds-duration-long) var(--ds-easing-out-bold);
}
.portal-drawer[open]::backdrop {
  animation: blanket-in var(--ds-duration-long) var(--ds-easing-inout-bold);
}
@keyframes drawer-in {
  from {
    transform: translateX(-100%);
  }
}
@keyframes blanket-in {
  from {
    opacity: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .portal-drawer[open],
  .portal-drawer[open]::backdrop {
    animation: none;
  }
}
</style>
