<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'

import { BButton, BIcon } from '@/components/ui'
import BrandLogo from '@/components/layout/BrandLogo.vue'
import { useSessionStore } from '@/stores/session'

/**
 * The bar above every portal page: the menu button on small screens, where you are, and a way
 * back to the public site.
 */
const session = useSessionStore()

const route = useRoute()
const crumbs = computed(() => {
  const title = route.meta.title ?? 'Overview'
  if (route.path === '/account') return [{ label: title, to: null }]
  return [
    {
      label: session.isStaff ? 'Admin' : 'Account',
      to: session.isStaff ? '/admin/mockups' : '/account',
    },
    ...(route.meta.parent ? [route.meta.parent] : []),
    { label: title, to: null },
  ]
})
</script>

<template>
  <div
    class="sticky top-0 z-(--z-nav) flex h-14 shrink-0 items-center justify-between gap-4 border-b border-default bg-surface/85 px-4 backdrop-blur-xl sm:px-6"
  >
    <RouterLink
      :to="session.isStaff ? '/admin/mockups' : '/account'"
      aria-label="Buhmol home"
      class="shrink-0 lg:hidden"
      ><BrandLogo
    /></RouterLink>
    <nav aria-label="Breadcrumb" class="min-w-0 flex-1">
      <ol class="flex items-center justify-end gap-1.5 text-body lg:justify-start">
        <li class="hidden items-center text-icon-subtle lg:flex" aria-hidden="true">
          <BIcon name="dashboard" :size="16" />
        </li>
        <li v-for="(crumb, index) in crumbs" :key="index" class="flex min-w-0 items-center gap-1.5">
          <BIcon
            v-if="index > 0"
            name="chevronRight"
            :size="12"
            class="shrink-0 text-icon-subtlest"
          />
          <RouterLink
            v-if="crumb.to"
            :to="crumb.to"
            class="truncate rounded-xs text-subtle hover:text-default hover:underline"
          >
            {{ crumb.label }}
          </RouterLink>
          <span v-else aria-current="page" class="truncate font-medium text-default">
            {{ crumb.label }}
          </span>
        </li>
      </ol>
    </nav>
    <BButton
      v-if="route.name !== 'book-screen' && !session.isStaff"
      :to="
        route.name === 'account-booking'
          ? { path: '/account/preview', query: { booking: String(route.params.id) } }
          : '/account/preview'
      "
      appearance="subtle"
      size="sm"
      icon-before="show"
      class="hidden! sm:inline-flex!"
    >
      View mockup
    </BButton>
  </div>
</template>
