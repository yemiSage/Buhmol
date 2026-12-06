<script setup lang="ts">
import { ref } from 'vue'

import { BButton, BIconButton, BTooltip } from '@/components/ui'

import DsSection from '../DsSection.vue'
import DsSpecimen from '../DsSpecimen.vue'

const appearances = ['primary', 'bold', 'default', 'subtle', 'warning', 'danger'] as const
const saving = ref(false)
const filtered = ref(false)

function save() {
  saving.value = true
  setTimeout(() => (saving.value = false), 1600)
}
</script>

<template>
  <DsSection
    id="actions"
    title="Buttons"
    description="One primary button per view. Labels are verbs that say what happens: 'Pay ₦520,000', not 'Submit'. Buttons scale to 0.97 while pressed."
  >
    <DsSpecimen title="Appearances">
      <div class="flex flex-wrap gap-3">
        <BButton v-for="a in appearances" :key="a" :appearance="a">{{
          a[0]!.toUpperCase() + a.slice(1)
        }}</BButton>
      </div>
    </DsSpecimen>

    <DsSpecimen
      title="Sizes"
      note="sm 32px for dense admin tables, md 40px default, lg 48px for public site calls to action."
    >
      <div class="flex flex-wrap items-center gap-3">
        <BButton appearance="primary" size="sm">Small</BButton>
        <BButton appearance="primary">Medium</BButton>
        <BButton appearance="primary" size="lg" icon-after="arrowRight">Book a screen</BButton>
      </div>
    </DsSpecimen>

    <DsSpecimen
      title="States"
      note="Loading keeps the button's width and blocks repeat clicks. Disabled is a last resort; prefer explaining why an action can't happen."
    >
      <div class="flex flex-wrap items-center gap-3">
        <BButton appearance="primary" :loading="saving" @click="save">Save changes</BButton>
        <BButton appearance="primary" disabled>Disabled</BButton>
        <BButton disabled>Disabled</BButton>
        <BButton icon-before="add">Add location</BButton>
        <BButton appearance="subtle" icon-before="export">Export CSV</BButton>
        <BButton appearance="danger" icon-before="delete">Cancel booking</BButton>
      </div>
    </DsSpecimen>

    <DsSpecimen
      title="Icon buttons and tooltips"
      note="Icon-only buttons always have a label, shown as a tooltip after 500ms. Moving to a neighbour shows its tooltip at once. Focus shows it immediately; Esc hides it."
    >
      <div class="flex flex-wrap items-center gap-2">
        <BIconButton icon="edit" label="Edit booking" />
        <BIconButton icon="copy" label="Copy reference" />
        <BIconButton icon="delete" label="Delete draft" />
        <BIconButton
          icon="filter"
          label="Show filters"
          appearance="default"
          :pressed="filtered"
          @click="filtered = !filtered"
        />
        <BIconButton icon="more" label="More actions" appearance="default" />
        <span class="mx-2 h-6 w-px bg-(--ds-border)" />
        <BTooltip content="Holds last 15 minutes while you pay">
          <span tabindex="0" class="ds-link text-body">What's a hold?</span>
        </BTooltip>
      </div>
    </DsSpecimen>
  </DsSection>
</template>
