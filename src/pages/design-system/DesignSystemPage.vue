<script setup lang="ts">
import ComponentActions from './sections/ComponentActions.vue'
import ComponentForms from './sections/ComponentForms.vue'
import ComponentOverlays from './sections/ComponentOverlays.vue'
import ComponentStatus from './sections/ComponentStatus.vue'
import DataDemo from './sections/DataDemo.vue'
import FoundationColor from './sections/FoundationColor.vue'
import FoundationIcons from './sections/FoundationIcons.vue'
import FoundationLayout from './sections/FoundationLayout.vue'
import FoundationMotion from './sections/FoundationMotion.vue'
import FoundationType from './sections/FoundationType.vue'

/**
 * Living reference for the design system. Development only (VITE_ENABLE_DEV_TOOLS). Every component
 * and state shown here is the real component, so this page is also the quickest visual regression
 * check after a token or component change.
 */
const nav = [
  {
    group: 'Foundations',
    items: [
      { id: 'color', label: 'Colour' },
      { id: 'type', label: 'Typography' },
      { id: 'layout', label: 'Space and elevation' },
      { id: 'motion', label: 'Motion' },
      { id: 'icons', label: 'Icons' },
    ],
  },
  {
    group: 'Components',
    items: [
      { id: 'actions', label: 'Buttons' },
      { id: 'forms', label: 'Forms' },
      { id: 'status', label: 'Status' },
      { id: 'overlays', label: 'Overlays and navigation' },
    ],
  },
  { group: 'Patterns', items: [{ id: 'data', label: 'Data on mock API' }] },
]
</script>

<template>
  <div class="ds-container grid gap-10 py-10 lg:grid-cols-[13rem_1fr]">
    <nav aria-label="Design system sections" class="lg:sticky lg:top-10 lg:self-start">
      <a href="/" class="ds-link text-body-sm">Buhmol Media</a>
      <h1 class="mt-1 mb-6 text-heading-md text-default">Design system</h1>
      <div class="flex flex-wrap gap-x-8 gap-y-6 lg:flex-col">
        <div v-for="section in nav" :key="section.group" class="flex flex-col gap-1">
          <h2 class="text-heading-xxs text-subtlest">{{ section.group }}</h2>
          <ul class="flex flex-col">
            <li v-for="item in section.items" :key="item.id">
              <a
                :href="`#${item.id}`"
                class="-mx-2 block rounded-sm px-2 py-1 text-body text-subtle transition-colors duration-100 hover:bg-neutral-subtle-hovered hover:text-default"
              >
                {{ item.label }}
              </a>
            </li>
          </ul>
        </div>
      </div>
    </nav>

    <div class="min-w-0">
      <header class="flex max-w-2xl flex-col gap-3 pb-12">
        <p class="text-body-sm font-medium text-brand">Foundation v0.1 · awaiting approval</p>
        <h2 class="text-heading-xxl text-default">One language for the site, portal and admin.</h2>
        <p class="text-body-lg text-subtle">
          Atlassian Design System foundations with Affect UI's micro-interactions. Tokens and
          components on this page are the source of truth. See docs/DESIGN.md for the reasoning
          behind them.
        </p>
      </header>
      <FoundationColor />
      <FoundationType />
      <FoundationLayout />
      <FoundationMotion />
      <FoundationIcons />
      <ComponentActions />
      <ComponentForms />
      <ComponentStatus />
      <ComponentOverlays />
      <DataDemo />
    </div>
  </div>
</template>
