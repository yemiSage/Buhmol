<script setup lang="ts">
import { BIcon, type IconName } from '@/components/ui'
import { icons } from '@/components/ui/icons'

import DsSection from '../DsSection.vue'
import DsSpecimen from '../DsSpecimen.vue'

const names = Object.keys(icons) as IconName[]
</script>

<template>
  <DsSection
    id="icons"
    title="Icons"
    description="Iconsax only, through BIcon. Linear at 16px for UI, bold for selected and status icons. To add one, give it a meaning in components/ui/icons.ts and run npm run icons."
  >
    <DsSpecimen
      title="Registry"
      :note="`${names.length} icons. Names describe meaning, not the drawing.`"
    >
      <ul class="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-8">
        <li
          v-for="name in names"
          :key="name"
          class="flex flex-col items-center gap-2 rounded-md px-2 py-3 text-icon hover:bg-neutral-subtle-hovered"
        >
          <BIcon :name="name" :size="24" />
          <code class="text-body-sm text-subtle">{{ name }}</code>
        </li>
      </ul>
    </DsSpecimen>
    <DsSpecimen title="Sizes and variants">
      <div class="flex flex-wrap items-end gap-6 text-icon">
        <BIcon
          v-for="size in [12, 16, 20, 24, 32] as const"
          :key="size"
          name="location"
          :size="size"
        />
        <span class="h-8 w-px bg-(--ds-border)" />
        <BIcon
          v-for="variant in ['linear', 'bold'] as const"
          :key="variant"
          name="calendar"
          :size="24"
          :variant="variant"
        />
      </div>
    </DsSpecimen>
  </DsSection>
</template>
