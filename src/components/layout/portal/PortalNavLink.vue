<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'

import { BIcon, BTooltip } from '@/components/ui'
import { useRouteExists } from '@/composables/usePlannedRoute'
import type { PortalNavItem } from '@/layouts/portal/nav'

/**
 * One sidebar item. Active: a white raised pill. Not built yet: muted, not a link, marked "Soon".
 * Collapsed: icon only, with the label in a tooltip and for screen readers.
 */
const props = defineProps<{ item: PortalNavItem; collapsed?: boolean }>()

const route = useRoute()
const routeExists = useRouteExists()

const available = computed(() => routeExists(props.item.to))
const active = computed(() => {
  const path = props.item.to
  if (path.includes('#')) return false
  return props.item.exact
    ? route.path === path
    : route.path === path || route.path.startsWith(`${path}/`)
})

const base =
  'flex h-9 w-full items-center gap-3 rounded-lg text-body font-medium transition-[background-color,color,box-shadow] duration-150 ease-out-practical'
</script>

<template>
  <BTooltip
    :content="available ? item.label : `${item.label} (coming soon)`"
    placement="right"
    :disabled="!collapsed"
    class="w-full"
  >
    <RouterLink
      v-if="available"
      :to="item.to"
      :aria-current="active ? 'page' : undefined"
      :aria-label="collapsed ? item.label : undefined"
      :class="[
        base,
        collapsed ? 'justify-center' : 'px-2.5',
        active
          ? 'bg-surface text-default shadow-raised'
          : 'text-subtle hover:bg-neutral-subtle-hovered hover:text-default active:bg-neutral-subtle-pressed',
      ]"
    >
      <BIcon
        :name="item.icon"
        :size="20"
        :variant="active ? 'bold' : 'linear'"
        :class="active ? 'text-icon' : 'text-icon-subtle'"
      />
      <span v-if="!collapsed" class="truncate">{{ item.label }}</span>
    </RouterLink>
    <span
      v-else
      aria-disabled="true"
      :aria-label="collapsed ? `${item.label}, coming soon` : undefined"
      tabindex="-1"
      :class="[base, collapsed ? 'justify-center' : 'px-2.5', 'cursor-default text-disabled']"
    >
      <BIcon :name="item.icon" :size="20" class="text-icon-disabled" />
      <template v-if="!collapsed">
        <span class="truncate">{{ item.label }}</span>
        <span class="ml-auto text-body-sm font-normal text-subtlest">Soon</span>
      </template>
    </span>
  </BTooltip>
</template>
