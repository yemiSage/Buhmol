<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, toRef } from 'vue'

import {
  BButton,
  BEmptyState,
  BErrorState,
  BIconButton,
  BSkeleton,
  BStatusLozenge,
  BTable,
  type TableColumn,
} from '@/components/ui'
import { useDelayedFlag } from '@/composables/useDebounced'
import { usePlannedRoute } from '@/composables/usePlannedRoute'
import { useQuery } from '@/composables/useQuery'
import { homeSection } from '@/layouts/public/site'
import { formatDate, formatDateRange, todayInLagos } from '@/lib/dates'
import { formatNaira } from '@/lib/money'
import { api } from '@/services'
import { useSessionStore } from '@/stores/session'

import {
  attentionItems,
  bucketShares,
  overviewStats,
  recentBookings,
  upcomingSchedule,
} from './overview'
import AttentionList from './parts/AttentionList.vue'
import AccountPanel from './parts/AccountPanel.vue'
import ScheduleGrid from './parts/ScheduleGrid.vue'
import StatCard from './parts/StatCard.vue'
import StatusChart from './parts/StatusChart.vue'

/**
 * The customer's home in the portal: what's playing, what's coming, what needs them. Company
 * members see the company's bookings (PRD 3.3). Everything comes from one bookings request.
 */
const session = useSessionStore()
const planned = usePlannedRoute()
const bookRoute = planned('/book', homeSection('#locations'))

const updatedAt = ref<number | null>(null)
const query = useQuery(async () => {
  const page = await api.bookings.list({ pageSize: 100 })
  updatedAt.value = Date.now()
  return page.items
})
const bookings = computed(() => query.data.value ?? [])
const loading = computed(() => query.isInitialLoading.value)
const showSkeletons = useDelayedFlag(toRef(() => loading.value))

// Ticks so "Updated 2 min ago" and hold countdowns stay true while the page is open.
const now = ref(Date.now())
let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => (timer = setInterval(() => (now.value = Date.now()), 30_000)))
onBeforeUnmount(() => clearInterval(timer))

const today = computed(() => todayInLagos(new Date(now.value)))
const stats = computed(() => overviewStats(bookings.value, today.value))
const shares = computed(() => bucketShares(bookings.value))
const attention = computed(() => attentionItems(bookings.value, new Date(now.value)))
const schedule = computed(() => upcomingSchedule(bookings.value, today.value))
const recent = computed(() => recentBookings(bookings.value))

const firstName = computed(() => session.user?.name.split(' ')[0] ?? '')
const updatedLabel = computed(() => {
  if (!updatedAt.value) return 'Loading your bookings…'
  const minutes = Math.floor((now.value - updatedAt.value) / 60_000)
  return minutes < 1 ? 'Updated just now' : `Updated ${minutes} min ago`
})

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`
const cards = computed(() => {
  const s = stats.value
  return [
    {
      title: 'Live now',
      icon: 'screen' as const,
      tone: 'green' as const,
      value: String(s.live.count),
      note: s.live.count
        ? `Playing on ${plural(s.live.locations, 'screen')}`
        : 'Nothing on screen today',
    },
    {
      title: 'Coming up',
      icon: 'calendar' as const,
      tone: 'purple' as const,
      value: String(s.upcoming.count),
      note: s.upcoming.nextStart
        ? `Next starts ${formatDate(s.upcoming.nextStart)}`
        : 'No bookings waiting to start',
    },
    {
      title: 'In review',
      icon: 'security' as const,
      tone: 'gray' as const,
      value: String(s.inReview),
      note: s.inReview ? 'Ads being checked before they play' : 'No ads waiting for review',
    },
    {
      title: `Paid in ${today.value.slice(0, 4)}`,
      icon: 'wallet' as const,
      tone: 'warm' as const,
      value: formatNaira(s.paidThisYear),
      shortValue: formatNaira(s.paidThisYear, { compact: true }),
      note: 'Bookings paid this year',
    },
  ]
})

const columns: TableColumn[] = [
  { key: 'booking', label: 'Booking' },
  { key: 'dates', label: 'Dates', hideBelow: 'md' },
  { key: 'slots', label: 'Slots', align: 'end', hideBelow: 'lg' },
  { key: 'total', label: 'Amount', align: 'end', hideBelow: 'md' },
  { key: 'status', label: 'Status' },
]
</script>

<template>
  <div class="flex flex-col gap-6">
    <header class="portal-page-header flex flex-wrap items-end justify-between gap-4">
      <div class="flex flex-col gap-1">
        <h1 class="text-heading-xl text-default">Overview</h1>
        <p class="flex items-center gap-1 text-body text-subtle">
          <span>
            {{ firstName ? `Welcome back, ${firstName}.` : '' }}
            {{ session.user?.accountType === 'company' ? "Your company's bookings." : '' }}
          </span>
        </p>
      </div>
      <div class="flex items-center gap-2">
        <span class="hidden text-body-sm text-subtlest lg:inline" aria-live="polite">{{
          updatedLabel
        }}</span>
        <BIconButton
          icon="refresh"
          label="Refresh"
          :disabled="query.isLoading.value"
          :class="[
            'hidden! lg:inline-grid!',
            query.isLoading.value && !loading ? '[&_svg]:animate-spin' : '',
          ]"
          @click="query.refresh()"
        />
        <BButton :to="bookRoute" appearance="bold" icon-before="add">Book a screen</BButton>
      </div>
    </header>

    <BErrorState
      v-if="query.error.value && !query.data.value"
      :error="query.error.value"
      title="We couldn't load your bookings"
      :retrying="query.isLoading.value"
      class="rounded-xl border border-default py-16"
      @retry="query.refresh()"
    />

    <template v-else>
      <div class="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard v-for="card in cards" :key="card.title" v-bind="card" :loading="showSkeletons" />
      </div>

      <div v-if="loading" class="grid grid-cols-1 gap-4 lg:grid-cols-3" aria-hidden="true">
        <template v-if="showSkeletons">
          <BSkeleton height="16rem" radius="lg" class="lg:col-span-2" />
          <BSkeleton height="16rem" radius="lg" />
        </template>
      </div>

      <section
        v-else-if="!bookings.length"
        aria-label="Get started"
        class="rounded-xl border border-dashed border-bold"
      >
        <BEmptyState
          icon="screen"
          title="Book your first screen"
          description="Pick a location, choose your dates and slots, then upload your ad. You only pay once the slots are held for you."
          class="py-14"
        >
          <BButton :to="bookRoute" appearance="bold">See locations</BButton>
        </BEmptyState>
      </section>

      <template v-else>
        <div class="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <AccountPanel
            id="status-title"
            title="Bookings by status"
            icon="reports"
            class="lg:col-span-2"
          >
            <StatusChart :shares="shares" :total="bookings.length" />
          </AccountPanel>

          <AccountPanel
            id="attention-title"
            title="Needs your attention"
            icon="notification"
            :meta="attention.length ? String(attention.length) : undefined"
            class="lg:row-span-2"
          >
            <AttentionList :items="attention" />
          </AccountPanel>

          <AccountPanel
            id="schedule-title"
            title="Next 14 days"
            icon="calendar"
            class="lg:col-span-2"
          >
            <ScheduleGrid :schedule="schedule" :today="today" />
          </AccountPanel>
        </div>

        <AccountPanel id="recent-title" title="Recent bookings" icon="receipt">
          <BTable
            :columns="columns"
            :rows="recent"
            row-key="id"
            caption="Your most recent bookings"
            :busy="query.isLoading.value"
            class="px-4 [&_table]:table-fixed max-md:[&_tr>:last-child]:text-right"
          >
            <template #cell-booking="{ row }">
              <span class="flex flex-col">
                <span class="font-medium text-default">{{ row.locationName }}</span>
                <span class="text-body-sm text-subtlest">
                  {{ row.reference }}
                  <template v-if="session.user?.accountType === 'company'">
                    · by {{ row.createdByName }}
                  </template>
                </span>
              </span>
            </template>
            <template #cell-dates="{ row }">
              {{ formatDateRange(row.startDate, row.endDate) }}
            </template>
            <template #cell-slots="{ row }">
              <span class="tabular-nums">{{ row.slots }}</span>
            </template>
            <template #cell-total="{ row }">
              <span class="tabular-nums">{{ formatNaira(row.total) }}</span>
            </template>
            <template #cell-status="{ row }">
              <BStatusLozenge :status="row.status" />
            </template>
          </BTable>
        </AccountPanel>
      </template>
    </template>
  </div>
</template>
