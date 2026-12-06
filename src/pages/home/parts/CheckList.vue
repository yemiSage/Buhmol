<script setup lang="ts">
import { BIcon } from '@/components/ui'

defineProps<{ items: string[] }>()
</script>

<template>
  <ul class="space-y-3">
    <li v-for="item in items" :key="item" class="flex gap-3 text-body-lg text-default">
      <BIcon name="success" variant="bold" :size="20" class="mt-0.5 text-icon-accent-green" />
      <span>{{ item }}</span>
    </li>
  </ul>
</template>
