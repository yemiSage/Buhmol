<script setup lang="ts" generic="TRow extends Record<string, any>">
import BIcon from './BIcon.vue'
import BSkeleton from './BSkeleton.vue'
import type { TableColumn } from './types'

/**
 * Data table for admin and account lists. It renders rows; the screen owns the data (useQuery +
 * useListParams) and decides what to show when empty or failed, through the slots.
 *
 * - Sorting: sortable headers are buttons with aria-sort.
 * - Loading: skeleton rows on first load; existing rows dim while new params load.
 * - Narrow screens: the table scrolls sideways; hide secondary columns with `hideBelow`.
 * - Cells: `#cell-{key}="{ row }"` slots. Default renders the value as text.
 */
const props = withDefaults(
  defineProps<{
    columns: TableColumn[]
    rows: TRow[]
    rowKey: keyof TRow & string
    caption: string
    sort?: { field: string; direction: 'asc' | 'desc' }
    /** First load: show skeleton rows. */
    loading?: boolean
    /** Refetching: dim the current rows. */
    busy?: boolean
    skeletonRows?: number
    /** Makes rows clickable. Keep a real link or button inside the row for keyboard users. */
    rowClickable?: boolean
  }>(),
  { sort: undefined, skeletonRows: 5 },
)

const emit = defineEmits<{ sort: [field: string]; rowClick: [row: TRow] }>()

const alignClass = (column: TableColumn) => (column.align === 'end' ? 'text-right' : 'text-left')
const hideClass = (column: TableColumn) =>
  column.hideBelow === 'md' ? 'max-md:hidden' : column.hideBelow === 'lg' ? 'max-lg:hidden' : ''

function ariaSort(column: TableColumn) {
  if (!column.sortable) return undefined
  if (props.sort?.field !== column.key) return 'none'
  return props.sort.direction === 'asc' ? 'ascending' : 'descending'
}
</script>

<template>
  <div class="relative w-full overflow-x-auto">
    <table class="w-full border-collapse text-body" :aria-busy="loading || busy || undefined">
      <caption class="sr-only">
        {{
          caption
        }}
      </caption>
      <thead>
        <tr class="border-b-2 border-default">
          <th
            v-for="column in columns"
            :key="column.key"
            scope="col"
            :aria-sort="ariaSort(column)"
            :style="{ width: column.width }"
            :class="[
              'h-10 px-2 text-heading-xxs whitespace-nowrap text-subtle first:pl-0 last:pr-0',
              alignClass(column),
              hideClass(column),
            ]"
          >
            <button
              v-if="column.sortable"
              type="button"
              :class="[
                'group -mx-1 inline-flex items-center gap-1 rounded-sm px-1 py-0.5 hover:bg-neutral-subtle-hovered hover:text-default',
                column.align === 'end' && 'flex-row-reverse',
              ]"
              @click="emit('sort', column.key)"
            >
              {{ column.label }}
              <BIcon
                :name="
                  sort?.field === column.key && sort.direction === 'desc'
                    ? 'chevronDown'
                    : 'chevronUp'
                "
                :size="12"
                :class="
                  sort?.field === column.key ? 'text-icon' : 'opacity-0 group-hover:opacity-60'
                "
              />
            </button>
            <template v-else>{{ column.label }}</template>
          </th>
        </tr>
      </thead>

      <tbody v-if="loading">
        <tr v-for="n in skeletonRows" :key="n" class="border-b border-default">
          <td
            v-for="column in columns"
            :key="column.key"
            :class="['h-12 px-2 first:pl-0 last:pr-0', hideClass(column)]"
          >
            <BSkeleton
              text
              :width="column.align === 'end' ? '60%' : '75%'"
              :class="column.align === 'end' && 'ml-auto'"
            />
          </td>
        </tr>
      </tbody>

      <tbody v-else :class="['transition-opacity duration-150', busy && 'opacity-60']">
        <tr
          v-for="row in rows"
          :key="row[rowKey]"
          :class="[
            'border-b border-default transition-colors duration-100',
            rowClickable && 'cursor-pointer hover:bg-surface-hovered',
          ]"
          @click="rowClickable && emit('rowClick', row)"
        >
          <td
            v-for="column in columns"
            :key="column.key"
            :class="['h-12 px-2 py-2 first:pl-0 last:pr-0', alignClass(column), hideClass(column)]"
          >
            <slot :name="`cell-${column.key}`" :row="row">{{ row[column.key] }}</slot>
          </td>
        </tr>
      </tbody>
    </table>

    <div v-if="!loading && rows.length === 0"><slot name="empty" /></div>
  </div>
</template>
