<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'

import {
  BButton,
  BEmptyState,
  BErrorState,
  BLozenge,
  BPagination,
  BSegmentedControl,
  BSelect,
  BStatusLozenge,
  BTable,
  BTextField,
  type TableColumn,
} from '@/components/ui'
import { useDelayedFlag } from '@/composables/useDebounced'
import { useListParams } from '@/composables/useListParams'
import { usePlannedRoute } from '@/composables/usePlannedRoute'
import { useQuery } from '@/composables/useQuery'
import { homeSection } from '@/layouts/public/site'
import {
  BOOKING_STATUS_GROUPS,
  PAYMENT_STATUS,
  type BookingStatusGroup,
} from '@/lib/booking-status'
import { formatDateRange } from '@/lib/dates'
import { formatNaira } from '@/lib/money'
import { api, type BookingFilters, type BookingSortField } from '@/services'
import { useSessionStore } from '@/stores/session'
import type { Booking } from '@/types/domain'

import { readBookingsUrl, writeBookingsUrl } from './urlState'

/**
 * My bookings (PRD 3.5): every booking the customer, or their company, has made. Search, a status
 * group, a location filter, sorting and pages, all kept in the URL.
 */
const route = useRoute()
const router = useRouter()
const session = useSessionStore()
const planned = usePlannedRoute()
const bookRoute = planned('/book', homeSection('#locations'))
const isCompany = computed(() => session.user?.accountType === 'company')

const DEFAULT_SORT = { field: 'createdAt' as const, direction: 'desc' as const }
const initial = readBookingsUrl(route.query)
const group = ref<BookingStatusGroup | 'all'>(initial.group)
const statusesFor = (key: BookingStatusGroup | 'all') =>
  key === 'all' ? undefined : BOOKING_STATUS_GROUPS.find((g) => g.key === key)?.statuses

const list = useListParams<BookingFilters, BookingSortField>({
  defaultSort: DEFAULT_SORT,
  initialSearch: initial.q,
  initialPage: initial.page,
  initialSort: initial.sort,
  initialFilters: {
    status: statusesFor(initial.group),
    locationId: initial.locationId || undefined,
  },
})
watch(group, (key) => (list.filters.status = statusesFor(key)))
const locationId = computed({
  get: () => list.filters.locationId ?? '',
  set: (value: string) => (list.filters.locationId = value || undefined),
})

watch(list.params, (params) => {
  void router.replace({
    query: writeBookingsUrl(
      {
        q: params.q ?? '',
        group: group.value,
        locationId: params.filters?.locationId ?? '',
        page: params.page ?? 1,
        sort: params.sort,
      },
      `${DEFAULT_SORT.field}.${DEFAULT_SORT.direction}`,
    ),
  })
})

function clearFilters() {
  group.value = 'all'
  list.clear()
}

const query = useQuery((params) => api.bookings.list(params), { params: list.params })
const locations = useQuery(() => api.locations.list({ pageSize: 50 }))
const locationOptions = computed(() =>
  (locations.data.value?.items ?? []).map((l) => ({ value: l.id, label: l.name })),
)

const rows = computed(() => query.data.value?.items ?? [])
const total = computed(() => query.data.value?.meta.totalItems ?? 0)
const isFirstLoad = computed(() => query.status.value === 'loading' && !query.data.value)
const showSkeleton = useDelayedFlag(isFirstLoad)
const isRefetching = useDelayedFlag(
  computed(() => query.status.value === 'loading' && !!query.data.value),
)
const filtered = computed(() => list.hasActiveQuery.value || group.value !== 'all')
const hasNoBookings = computed(
  () => query.status.value === 'success' && total.value === 0 && !filtered.value,
)

const groupOptions = [
  { value: 'all' as const, label: 'All' },
  ...BOOKING_STATUS_GROUPS.map((g) => ({ value: g.key, label: g.label })),
]

const columns = computed<TableColumn[]>(() => [
  { key: 'booking', label: 'Booking', sortable: false },
  { key: 'startDate', label: 'Dates', sortable: true, hideBelow: 'md' },
  ...(isCompany.value ? [{ key: 'createdBy', label: 'Booked by', hideBelow: 'lg' as const }] : []),
  { key: 'total', label: 'Amount', sortable: true, align: 'end', hideBelow: 'md' },
  { key: 'payment', label: 'Payment', hideBelow: 'lg', width: '9rem' },
  { key: 'status', label: 'Status', sortable: true, width: '10rem' },
])

const detailRoute = (booking: Booking) => ({
  name: 'account-booking',
  params: { id: booking.id },
})
</script>

<template>
  <div class="flex min-h-0 flex-1 flex-col gap-6">
    <header class="portal-page-header flex flex-wrap items-end justify-between gap-4">
      <div class="flex flex-col gap-1">
        <h1 class="text-heading-xl text-default">My bookings</h1>
        <p class="text-body text-subtle">
          {{
            isCompany
              ? 'Every booking made for your company, by anyone on the team.'
              : 'Every screen you have booked, paid for or held.'
          }}
        </p>
      </div>
      <BButton :to="bookRoute" appearance="bold" icon-before="add">Book a screen</BButton>
    </header>

    <section
      v-if="hasNoBookings"
      aria-label="No bookings yet"
      class="grid flex-1 place-items-center rounded-xl border border-dashed border-bold"
    >
      <BEmptyState
        icon="calendar"
        title="No bookings yet"
        description="Pick a location, choose your dates and slots, then upload your ad. Your bookings and their status show up here."
        class="py-14"
      >
        <BButton :to="bookRoute" appearance="bold">See locations</BButton>
      </BEmptyState>
    </section>

    <template v-else>
      <div class="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div class="-mx-1 overflow-x-auto px-1 pb-1 lg:pb-0">
          <BSegmentedControl
            v-model="group"
            :options="groupOptions"
            label="Show bookings"
            size="sm"
            class="min-w-max"
          />
        </div>
        <div class="flex flex-1 flex-col gap-3 sm:flex-row lg:justify-end">
          <div class="sm:w-72">
            <BTextField
              v-model="list.search.value"
              type="search"
              label="Search bookings"
              hide-label
              size="sm"
              placeholder="Search by reference or location"
              icon-before="search"
              clearable
            />
          </div>
          <div class="sm:w-60">
            <BSelect
              v-model="locationId"
              label="Location"
              hide-label
              size="sm"
              placeholder="All locations"
              :options="[{ value: '', label: 'All locations' }, ...locationOptions]"
            />
          </div>
        </div>
      </div>

      <BErrorState
        v-if="query.status.value === 'error' && query.error.value"
        :error="query.error.value"
        title="We couldn't load your bookings"
        :retrying="query.isLoading.value"
        class="flex-1 rounded-xl border border-default py-16"
        @retry="query.refresh()"
      />

      <div
        v-else
        class="flex min-h-80 flex-1 flex-col overflow-hidden rounded-xl border border-default bg-surface"
      >
        <div class="flex-1 overflow-x-auto px-4">
          <BTable
            :columns="columns"
            :rows="rows"
            row-key="id"
            caption="Your bookings"
            :sort="list.sort.value"
            :loading="showSkeleton"
            :busy="isRefetching"
            row-clickable
            @sort="list.toggleSort($event as BookingSortField)"
            @row-click="router.push(detailRoute($event))"
          >
            <template #cell-booking="{ row }">
              <span class="flex flex-col py-0.5">
                <RouterLink
                  :to="detailRoute(row)"
                  class="rounded-xs font-medium text-default hover:underline"
                  @click.stop
                >
                  {{ row.locationName }}
                </RouterLink>
                <span class="text-body-sm text-subtlest">
                  {{ row.reference }}
                  <span class="md:hidden">
                    · {{ formatDateRange(row.startDate, row.endDate) }}
                  </span>
                </span>
              </span>
            </template>
            <template #cell-startDate="{ row }">
              <span class="flex flex-col">
                <span>{{ formatDateRange(row.startDate, row.endDate) }}</span>
                <span class="text-body-sm text-subtlest"> {{ row.slots }} of 8 slots </span>
              </span>
            </template>
            <template #cell-createdBy="{ row }">{{ row.createdByName }}</template>
            <template #cell-total="{ row }">
              <span class="tabular-nums">{{ formatNaira(row.total) }}</span>
            </template>
            <template #cell-payment="{ row }">
              <BLozenge :appearance="PAYMENT_STATUS[row.paymentStatus].appearance">
                {{ PAYMENT_STATUS[row.paymentStatus].label }}
              </BLozenge>
            </template>
            <template #cell-status="{ row }"><BStatusLozenge :status="row.status" /></template>
            <template #empty>
              <BEmptyState
                size="compact"
                title="No bookings match"
                description="Try another reference, location or status."
                class="py-10"
              >
                <BButton size="sm" @click="clearFilters">Clear filters</BButton>
              </BEmptyState>
            </template>
          </BTable>
        </div>
        <BPagination
          v-if="query.data.value && total > 0"
          :meta="query.data.value.meta"
          label="Bookings pages"
          :disabled="query.isLoading.value"
          always-show
          class="shrink-0 border-t border-default px-4 py-4"
          @change="list.page.value = $event"
        />
      </div>
    </template>
  </div>
</template>
