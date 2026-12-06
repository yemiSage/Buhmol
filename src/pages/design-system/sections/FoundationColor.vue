<script setup lang="ts">
import DsSection from '../DsSection.vue'
import DsSpecimen from '../DsSpecimen.vue'

const groups: {
  title: string
  note: string
  tokens: string[]
  kind: 'fill' | 'text' | 'border'
}[] = [
  {
    title: 'Surfaces',
    note: 'Layers from the page up. Raised for cards, overlay for menus, modals and toasts.',
    kind: 'fill',
    tokens: ['surface', 'surface-sunken', 'surface-raised', 'surface-overlay', 'surface-canvas'],
  },
  {
    title: 'Backgrounds',
    note: 'Subtle for containers and tags, bold for primary actions and strong emphasis.',
    kind: 'fill',
    tokens: [
      'background-neutral',
      'background-neutral-bold',
      'background-brand-subtlest',
      'background-brand-bold',
      'background-selected',
      'background-danger',
      'background-danger-bold',
      'background-warning',
      'background-warning-bold',
      'background-success',
      'background-success-bold',
      'background-information',
      'background-information-bold',
      'background-discovery',
      'background-discovery-bold',
      'background-disabled',
      'background-accent-green-subtlest',
      'background-accent-green-subtler',
      'background-accent-green-bolder',
      'background-accent-purple-subtlest',
      'background-accent-gray-subtlest',
    ],
  },
  {
    title: 'Text and icons',
    note: 'Default for body copy, subtle for supporting text, subtlest for hints and metadata. Avoid subtlest for content people need to act on.',
    kind: 'text',
    tokens: [
      'text',
      'text-subtle',
      'text-subtlest',
      'text-disabled',
      'text-brand',
      'link',
      'text-danger',
      'text-warning',
      'text-success',
      'text-information',
      'text-discovery',
    ],
  },
  {
    title: 'Borders',
    note: 'Default separates content, input marks form controls (3:1 contrast), focused is the focus ring.',
    kind: 'border',
    tokens: [
      'border',
      'border-bold',
      'border-input',
      'border-focused',
      'border-selected',
      'border-danger',
      'border-warning',
      'border-success',
    ],
  },
]
</script>

<template>
  <DsSection
    id="color"
    title="Colour"
    description="Components use semantic tokens only (--ds-*). Each names a job, not a colour, so a rebrand or dark theme changes tokens.css and nothing else."
  >
    <DsSpecimen v-for="group in groups" :key="group.title" :title="group.title" :note="group.note">
      <ul class="grid gap-x-6 gap-y-5 sm:grid-cols-2 xl:grid-cols-3">
        <li v-for="token in group.tokens" :key="token" class="flex items-center gap-3">
          <span
            v-if="group.kind === 'fill'"
            class="size-10 shrink-0 rounded-md border border-default"
            :style="{ background: `var(--ds-${token})` }"
          />
          <span
            v-else-if="group.kind === 'text'"
            class="grid size-10 shrink-0 place-items-center rounded-md bg-surface-sunken text-heading-sm"
            :style="{ color: `var(--ds-${token})` }"
            aria-hidden="true"
            >Aa</span
          >
          <span
            v-else
            class="size-10 shrink-0 rounded-md border-2 bg-surface"
            :style="{ borderColor: `var(--ds-${token})` }"
          />
          <code class="min-w-0 text-code break-all text-subtle">--ds-{{ token }}</code>
        </li>
      </ul>
    </DsSpecimen>
  </DsSection>
</template>
