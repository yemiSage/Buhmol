<script setup lang="ts">
import { computed } from 'vue'

import { formatNumber } from '@/lib/money'
import type { PageMeta } from '@/types/api'

import BIconButton from './BIconButton.vue'

/**
 * Pages of a long list: the range shown, previous and next, and page numbers with gaps.
 * Numbers use tabular figures so the row doesn't shift between page 1 and page 10.
 */
const props = defineProps<{
  meta: PageMeta
  label?: string
  disabled?: boolean
  /** Keep page controls visible when there is only one page. */
  alwaysShow?: boolean
}>()
const emit = defineEmits<{ change: [page: number] }>()

const range = computed(() => {
  const { page, pageSize, totalItems } = props.meta
  if (totalItems === 0) return null
  return { from: (page - 1) * pageSize + 1, to: Math.min(page * pageSize, totalItems) }
})

/** 1 … 4 5 6 … 12: first, last, and neighbours of the current page. */
const pages = computed<(number | 'gap')[]>(() => {
  const { page, totalPages } = props.meta
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1)
  const set = new Set(
    [1, totalPages, page - 1, page, page + 1].filter((p) => p >= 1 && p <= totalPages),
  )
  const sorted = [...set].sort((a, b) => a - b)
  const result: (number | 'gap')[] = []
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1]! > 1) result.push('gap')
    result.push(p)
  })
  return result
})

function go(page: number) {
  if (page >= 1 && page <= props.meta.totalPages && page !== props.meta.page) emit('change', page)
}
</script>

<template>
  <nav
    :aria-label="label ?? 'Pagination'"
    class="flex flex-wrap items-center justify-between gap-3 text-body"
  >
    <p class="text-subtle tabular-nums" aria-live="polite">
      <template v-if="range">
        Showing {{ formatNumber(range.from) }}–{{ formatNumber(range.to) }} of
        {{ formatNumber(meta.totalItems) }}
      </template>
    </p>
    <div v-if="alwaysShow || meta.totalPages > 1" class="flex items-center gap-1">
      <BIconButton
        icon="chevronLeft"
        label="Previous page"
        size="sm"
        :disabled="disabled || meta.page <= 1"
        @click="go(meta.page - 1)"
      />
      <ul class="flex items-center gap-1">
        <li v-for="(item, index) in pages" :key="index">
          <span v-if="item === 'gap'" class="px-1 text-subtlest" aria-hidden="true">…</span>
          <button
            v-else
            type="button"
            :aria-current="item === meta.page ? 'page' : undefined"
            :aria-label="`Page ${item}`"
            :disabled="disabled"
            :class="[
              'h-8 min-w-8 rounded-md px-2 font-medium tabular-nums transition-colors duration-150 ease-out-practical',
              item === meta.page
                ? 'bg-selected text-selected'
                : 'text-subtle hover:bg-neutral-subtle-hovered',
            ]"
            @click="go(item)"
          >
            {{ item }}
          </button>
        </li>
      </ul>
      <BIconButton
        icon="chevronRight"
        label="Next page"
        size="sm"
        :disabled="disabled || meta.page >= meta.totalPages"
        @click="go(meta.page + 1)"
      />
    </div>
  </nav>
</template>
