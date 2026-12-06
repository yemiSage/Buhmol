<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'

import { BButton, BIcon, BIconButton } from '@/components/ui'

/**
 * The bar above every portal page: the menu button on small screens, where you are, and a way
 * back to the public site.
 */
defineEmits<{ openMenu: [] }>()

const route = useRoute()
const crumbs = computed(() => {
  const title = route.meta.title ?? 'Overview'
  if (route.path === '/account') return [{ label: title, to: null }]
  return [
    { label: 'Account', to: '/account' },
    ...(route.meta.parent ? [route.meta.parent] : []),
    { label: title, to: null },
  ]
})
</script>

<template>
  <div class="flex h-14 items-center gap-3 border-b border-default px-4 sm:px-6">
    <BIconButton icon="menu" label="Open menu" class="lg:hidden" @click="$emit('openMenu')" />
    <nav aria-label="Breadcrumb" class="min-w-0 flex-1">
      <ol class="flex items-center gap-1.5 text-body">
        <li class="flex items-center text-icon-subtle" aria-hidden="true">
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
      to="/"
      appearance="subtle"
      size="sm"
      icon-before="home"
      class="hidden! sm:inline-flex!"
    >
      Website
    </BButton>
  </div>
</template>
