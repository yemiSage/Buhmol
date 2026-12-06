<script setup lang="ts">
import { computed } from 'vue'

import {
  BButton,
  BEmptyState,
  BErrorState,
  BPagination,
  BSectionMessage,
  BSelect,
  BStatusLozenge,
  BTable,
  BTextField,
  type TableColumn,
} from '@/components/ui'
import { useDelayedFlag } from '@/composables/useDebounced'
import { useListParams } from '@/composables/useListParams'
import { useQuery } from '@/composables/useQuery'
import { BOOKING_STATUS, BOOKING_STATUS_ORDER } from '@/lib/booking-status'
import { formatDateRange } from '@/lib/dates'
import { formatNaira } from '@/lib/money'
import { api, type BookingFilters, type BookingSortField } from '@/services'
import { devSignInAs } from '@/services/mock'
import { useSessionStore } from '@/stores/session'
import type { BookingStatus } from '@/types/domain'

import DsSection from '../DsSection.vue'
import DsSpecimen from '../DsSpecimen.vue'

const session = useSessionStore()

const list = useListParams<BookingFilters, BookingSortField>({
  defaultSort: { field: 'createdAt', direction: 'desc' },
})

// One status at a time in this demo. The API accepts several.
const status = computed<BookingStatus | ''>({
  get: () => list.filters.status?.[0] ?? '',
  set: (value) => (list.filters.status = value ? [value] : undefined),
})
const statusOptions = BOOKING_STATUS_ORDER.map((s) => ({
  value: s,
  label: BOOKING_STATUS[s].label,
}))

const query = useQuery((params) => api.bookings.list(params), {
  // Pause until someone is signed in, instead of showing an UNAUTHENTICATED error.
  params: () => (session.isSignedIn ? list.params.value : null),
})

const isFirstLoad = computed(() => query.status.value === 'loading' && !query.data.value)
const showSkeleton = useDelayedFlag(isFirstLoad)
const isRefetching = useDelayedFlag(
  computed(() => query.status.value === 'loading' && !!query.data.value),
)
const rows = computed(() => query.data.value?.items ?? [])

const columns: TableColumn[] = [
  { key: 'reference', label: 'Reference', sortable: true, width: '9rem' },
  { key: 'locationName', label: 'Location' },
  { key: 'ownerName', label: 'Customer', hideBelow: 'lg' },
  { key: 'startDate', label: 'Dates', sortable: true, hideBelow: 'md' },
  { key: 'status', label: 'Status', sortable: true },
  { key: 'total', label: 'Total', sortable: true, align: 'end' },
]

async function signInAsAdmin() {
  devSignInAs('usr_funke')
  await session.refresh()
}
</script>

<template>
  <DsSection
    id="data"
    title="Data: the mock backend in use"
    description="A real screen pattern on mock data: useListParams for search, filter, sort and pages, useQuery for loading, error and empty states. Swap the service for HTTP and this code doesn't change."
  >
    <BSectionMessage v-if="!session.isSignedIn" title="Sign in to load bookings">
      Bookings are private, so the mock API needs a session. Sign in as an admin to see every
      booking, or pick a customer in the developer controls (bottom right) to see only theirs.
      <template #actions>
        <BButton size="sm" appearance="primary" @click="signInAsAdmin"
          >Sign in as Funke (admin)</BButton
        >
      </template>
    </BSectionMessage>

    <DsSpecimen
      v-else
      title="Bookings table"
      :note="`Signed in as ${session.user?.name} (${session.user?.role.replace('_', ' ')}). Use the developer controls to slow responses or force errors.`"
    >
      <div class="flex flex-col gap-4">
        <div class="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div class="sm:w-80">
            <BTextField
              v-model="list.search.value"
              type="search"
              label="Search bookings"
              hide-label
              placeholder="Search bookings"
              icon-before="search"
              clearable
            />
          </div>
          <div class="sm:w-56">
            <BSelect
              v-model="status"
              label="Status"
              hide-label
              placeholder="All statuses"
              :options="statusOptions"
            />
          </div>
          <BButton v-if="list.hasActiveQuery.value" appearance="subtle" @click="list.clear()"
            >Clear filters</BButton
          >
        </div>

        <BErrorState
          v-if="query.status.value === 'error' && query.error.value"
          :error="query.error.value"
          :retrying="query.isLoading.value"
          @retry="query.refresh()"
        />
        <template v-else>
          <BTable
            :columns="columns"
            :rows="rows"
            row-key="id"
            caption="Bookings"
            :sort="list.sort.value"
            :loading="showSkeleton"
            :busy="isRefetching"
            @sort="list.toggleSort($event as BookingSortField)"
          >
            <template #cell-reference="{ row }">
              <span class="font-mono text-code text-default">{{ row.reference }}</span>
            </template>
            <template #cell-locationName="{ row }">
              <div class="flex flex-col">
                <span class="text-default">{{ row.locationName }}</span>
                <span class="text-body-sm text-subtlest">{{ row.slots }} of 8 slots</span>
              </div>
            </template>
            <template #cell-startDate="{ row }">{{
              formatDateRange(row.startDate, row.endDate)
            }}</template>
            <template #cell-status="{ row }"><BStatusLozenge :status="row.status" /></template>
            <template #cell-total="{ row }">
              <span class="tabular-nums">{{ formatNaira(row.total) }}</span>
            </template>
            <template #empty>
              <BEmptyState
                v-if="list.hasActiveQuery.value"
                size="compact"
                title="No bookings match"
                description="Try another reference or status, or clear the filters."
              >
                <BButton size="sm" @click="list.clear()">Clear filters</BButton>
              </BEmptyState>
              <BEmptyState
                v-else
                size="compact"
                icon="calendar"
                title="No bookings yet"
                description="Bookings appear here once a customer pays."
              />
            </template>
          </BTable>
          <BPagination
            v-if="query.data.value && query.data.value.meta.totalItems > 0"
            :meta="query.data.value.meta"
            label="Bookings pages"
            :disabled="query.isLoading.value"
            @change="list.page.value = $event"
          />
        </template>
      </div>
    </DsSpecimen>
  </DsSection>
</template>
