<script setup lang="ts">
import { computed, useId } from 'vue'
import { RouterLink } from 'vue-router'

import BrandLogo from '@/components/layout/BrandLogo.vue'
import BrandMark from '@/components/layout/BrandMark.vue'
import { BIconButton } from '@/components/ui'
import { portalFooterNav, portalNav } from '@/layouts/portal/nav'
import { useSessionStore } from '@/stores/session'

import PortalNavLink from './PortalNavLink.vue'
import PortalUserMenu from './PortalUserMenu.vue'

/**
 * Portal sidebar: logo, navigation groups, help and settings, and the signed-in person.
 * `rail` is the desktop column, which can collapse to icons. `drawer` is the same content in the
 * phone and tablet drawer, with a close button instead of the collapse toggle.
 */
const props = defineProps<{ mode: 'rail' | 'drawer'; collapsed?: boolean }>()
const emit = defineEmits<{ toggle: []; close: [] }>()

const session = useSessionStore()
const groups = computed(() =>
  portalNav.filter(
    (group) => !group.visibleFor || (session.user && group.visibleFor(session.user)),
  ),
)
const uid = useId()
const iconsOnly = computed(() => props.mode === 'rail' && props.collapsed)
</script>

<template>
  <div class="flex h-full flex-col gap-4 p-3">
    <div
      :class="['flex h-10 items-center', iconsOnly ? 'justify-center' : 'justify-between pl-1.5']"
    >
      <RouterLink to="/account" class="rounded-md" aria-label="Buhmol Media, account overview">
        <BrandMark v-if="iconsOnly" :size="28" />
        <BrandLogo v-else />
      </RouterLink>
      <BIconButton
        v-if="mode === 'rail' && !iconsOnly"
        icon="sidebar"
        label="Collapse sidebar"
        @click="emit('toggle')"
      />
      <BIconButton
        v-if="mode === 'drawer'"
        icon="close"
        label="Close menu"
        @click="emit('close')"
      />
    </div>
    <div v-if="iconsOnly" class="-mt-2 flex justify-center">
      <BIconButton icon="sidebar" label="Expand sidebar" @click="emit('toggle')" />
    </div>

    <nav
      aria-label="Account"
      :class="['flex flex-1 flex-col gap-5', !iconsOnly && 'overflow-y-auto']"
    >
      <div v-for="(group, index) in groups" :key="group.label" class="flex flex-col gap-1">
        <p
          v-if="!iconsOnly"
          class="px-2.5 pb-1 text-body-sm font-medium text-subtlest"
          :id="`${uid}-${index}`"
        >
          {{ group.label }}
        </p>
        <hr v-else class="mx-2 mb-1 border-default first:hidden" />
        <ul
          class="flex flex-col gap-0.5"
          :aria-labelledby="iconsOnly ? undefined : `${uid}-${index}`"
        >
          <li v-for="item in group.items" :key="item.to">
            <PortalNavLink :item="item" :collapsed="iconsOnly" />
          </li>
        </ul>
      </div>
    </nav>

    <div class="flex flex-col gap-3">
      <ul class="flex flex-col gap-0.5">
        <li v-for="item in portalFooterNav" :key="item.to">
          <PortalNavLink :item="item" :collapsed="iconsOnly" />
        </li>
      </ul>
      <hr class="border-default" />
      <PortalUserMenu :collapsed="iconsOnly" />
    </div>
  </div>
</template>
