<script setup lang="ts">
import DsSection from '../DsSection.vue'
import DsSpecimen from '../DsSpecimen.vue'

// Atlassian space tokens on an 8px base, written as Tailwind steps (1 step = 4px).
const space = [
  { token: 'space.025', px: 2, tw: '0.5' },
  { token: 'space.050', px: 4, tw: '1' },
  { token: 'space.075', px: 6, tw: '1.5' },
  { token: 'space.100', px: 8, tw: '2' },
  { token: 'space.150', px: 12, tw: '3' },
  { token: 'space.200', px: 16, tw: '4' },
  { token: 'space.250', px: 20, tw: '5' },
  { token: 'space.300', px: 24, tw: '6' },
  { token: 'space.400', px: 32, tw: '8' },
  { token: 'space.500', px: 40, tw: '10' },
  { token: 'space.600', px: 48, tw: '12' },
  { token: 'space.800', px: 64, tw: '16' },
  { token: 'space.1000', px: 80, tw: '20' },
]
const radii = [
  { cls: 'rounded-xs', name: 'xs · 2px', use: 'Tiny marks, progress bars' },
  { cls: 'rounded-sm', name: 'sm · 4px', use: 'Lozenges, checkboxes, tooltips' },
  { cls: 'rounded-md', name: 'md · 6px', use: 'Buttons, inputs' },
  { cls: 'rounded-lg', name: 'lg · 8px', use: 'Cards, menus, messages' },
  { cls: 'rounded-xl', name: 'xl · 12px', use: 'Modals, large panels' },
  { cls: 'rounded-2xl', name: '2xl · 16px', use: 'Public site media' },
  { cls: 'rounded-full', name: 'full', use: 'Avatars, switches, dots' },
]
const elevation = [
  { cls: 'bg-surface-sunken', name: 'Sunken', use: 'Wells, page backgrounds behind cards' },
  {
    cls: 'bg-surface border border-default',
    name: 'Default',
    use: 'The page. Flat content separated by borders',
  },
  {
    cls: 'bg-surface-raised shadow-raised',
    name: 'Raised',
    use: 'Cards that can be picked up or clicked',
  },
  {
    cls: 'bg-surface-overlay shadow-overlay',
    name: 'Overlay',
    use: 'Menus, popovers, modals, toasts',
  },
]
const breakpoints = [
  { name: 'sm', px: 480, use: 'Large phones' },
  { name: 'md', px: 768, use: 'Tablets, table columns appear' },
  { name: 'lg', px: 1024, use: 'Laptops, admin sidebar stays open' },
  { name: 'xl', px: 1440, use: 'Desktops' },
  { name: '2xl', px: 1768, use: 'Wide screens' },
]
</script>

<template>
  <DsSection
    id="layout"
    title="Space, radius, elevation and grid"
    description="Spacing follows Atlassian's 8px rhythm. Use Tailwind's spacing steps from this list; avoid odd values like 7 or 9."
  >
    <DsSpecimen
      title="Spacing"
      note="Tailwind step = px ÷ 4. Use 2 to 4 inside components, 6 to 12 between sections."
    >
      <ul class="flex flex-col gap-2">
        <li
          v-for="s in space"
          :key="s.token"
          class="grid grid-cols-[7rem_4rem_1fr] items-center gap-4"
        >
          <code class="text-code text-default">{{ s.token }}</code>
          <span class="text-body-sm text-subtle">{{ s.px }}px · {{ s.tw }}</span>
          <span class="h-3 rounded-xs bg-brand-bold" :style="{ width: `${s.px}px` }" />
        </li>
      </ul>
    </DsSpecimen>

    <DsSpecimen
      title="Radius"
      note="Larger elements get larger radii. Nested corners use a smaller radius than their container."
    >
      <ul class="grid grid-cols-2 gap-6 sm:grid-cols-4 lg:grid-cols-7">
        <li v-for="r in radii" :key="r.cls" class="flex flex-col gap-2">
          <span :class="[r.cls, 'h-16 border-2 border-bold bg-neutral']" />
          <span class="text-body-sm font-medium text-default">{{ r.name }}</span>
          <span class="text-body-sm text-subtlest">{{ r.use }}</span>
        </li>
      </ul>
    </DsSpecimen>

    <DsSpecimen
      title="Elevation"
      note="Shadows mean something can move or sits above the page. Don't add them for decoration."
    >
      <ul class="grid gap-6 rounded-lg bg-surface-sunken p-6 sm:grid-cols-2 lg:grid-cols-4">
        <li
          v-for="e in elevation"
          :key="e.name"
          :class="[e.cls, 'flex h-28 flex-col justify-end gap-0.5 rounded-lg p-4']"
        >
          <span class="text-heading-xs text-default">{{ e.name }}</span>
          <span class="text-body-sm text-subtle">{{ e.use }}</span>
        </li>
      </ul>
    </DsSpecimen>

    <DsSpecimen
      title="Breakpoints and containers"
      note="Mobile first: unprefixed classes are phones, prefixes add from that width up. Content sits in ds-container (1296px) or ds-container-narrow (864px) for reading."
    >
      <ul class="grid gap-3 sm:grid-cols-5">
        <li
          v-for="b in breakpoints"
          :key="b.name"
          class="flex flex-col gap-0.5 rounded-md bg-neutral p-3"
        >
          <code class="text-code text-default">{{ b.name }}: {{ b.px }}px</code>
          <span class="text-body-sm text-subtle">{{ b.use }}</span>
        </li>
      </ul>
    </DsSpecimen>
  </DsSection>
</template>
