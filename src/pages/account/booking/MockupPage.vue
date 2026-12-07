<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { BButton, BErrorState, BIcon, BLozenge, BSelect } from '@/components/ui'
import BillboardMockup from '@/components/layout/portal/BillboardMockup.vue'
import { useQuery } from '@/composables/useQuery'
import { formatNaira } from '@/lib/money'
import { api } from '@/services'
import { useBookingDraft } from '@/stores/bookingDraft'
import ArtworkUpload from './ArtworkUpload.vue'

const route = useRoute()
const draft = useBookingDraft()
const uploading = ref(false)
const locations = useQuery(() => api.locations.list({ pageSize: 50 }))
const previewLocationId = ref(draft.draft.locationId)
const previewLocation = computed(() =>
  locations.data.value?.items.find((location) => location.id === previewLocationId.value),
)
const screenRatio = computed(() => {
  const [width, height] = previewLocation.value?.resolution.split(/[×x]/).map(Number) ?? []
  return width && height ? width / height : 4
})
watch(locations.data, (value) => {
  if (value && !value.items.some((location) => location.id === previewLocationId.value))
    previewLocationId.value = value.items[0]?.id ?? ''
})
const bookingId = computed(() =>
  typeof route.query.booking === 'string' ? route.query.booking : '',
)
const query = useQuery(
  async (id: string) => {
    const [booking, ads] = await Promise.all([api.bookings.get(id), api.bookings.listAds(id)])
    return { booking, ad: ads.find((ad) => ad.id === booking.currentAdId) ?? ads[0] }
  },
  { params: computed(() => bookingId.value || null) },
)
const creative = computed(() => query.data.value?.ad)
watch(
  () => query.data.value?.booking.locationId,
  (id) => {
    if (id) previewLocationId.value = id
  },
)
const mediaKey = computed(() =>
  bookingId.value ? creative.value?.localMediaKey : draft.draft.upload?.mediaKey,
)
const mediaType = computed(() =>
  bookingId.value ? creative.value?.mimeType : draft.draft.upload?.mimeType,
)
function selectForBooking() {
  if (previewLocation.value?.status === 'active') draft.draft.locationId = previewLocation.value.id
}
</script>

<template>
  <div class="flex flex-1 flex-col gap-6">
    <header class="portal-page-header flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 class="text-heading-xl">View mockup</h1>
        <p class="mt-1 text-body text-subtle">See how your ad could look on a digital billboard.</p>
      </div>
      <BButton
        :to="bookingId ? `/account/bookings/${bookingId}` : '/book'"
        icon-before="arrowLeft"
        >{{ bookingId ? 'Back to booking' : 'Back to booking setup' }}</BButton
      >
    </header>
    <BSelect
      v-model="previewLocationId"
      class="md:hidden"
      label="Preview a location"
      :options="
        (locations.data.value?.items ?? []).map((location) => ({
          value: location.id,
          label: location.name,
        }))
      "
      :disabled="locations.isLoading.value"
    />
    <BErrorState v-if="query.error.value" :error="query.error.value" @retry="query.refresh()" />
    <div v-else class="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
      <div class="rounded-xl border border-default bg-surface p-4">
        <div v-if="previewLocation" class="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 class="text-heading-md">{{ previewLocation.name }}</h2>
            <p class="mt-1 flex items-start gap-1.5 text-body-sm text-subtle">
              <BIcon name="location" :size="16" class="shrink-0" />{{ previewLocation.address }}
            </p>
          </div>
          <BLozenge :appearance="previewLocation.status === 'active' ? 'success' : 'default'">{{
            previewLocation.status === 'active' ? 'Available to book' : 'Coming soon · preview only'
          }}</BLozenge>
        </div>
        <BillboardMockup
          :media-key="mediaKey"
          :media-type="mediaType"
          :remote-url="creative?.previewUrl"
          :label="creative?.fileName ?? draft.draft.upload?.fileName"
          :location-name="previewLocation?.name"
          :location-id="previewLocation?.id"
          :template="previewLocation?.mockup"
          :screen-ratio="screenRatio"
        />
        <dl
          v-if="previewLocation"
          class="mt-5 grid grid-cols-2 gap-4 border-t border-default pt-4 text-body sm:grid-cols-3"
        >
          <div>
            <dt class="text-body-sm text-subtlest">Screen size</dt>
            <dd class="mt-1">{{ previewLocation.screenSize }}</dd>
          </div>
          <div>
            <dt class="text-body-sm text-subtlest">Resolution</dt>
            <dd class="mt-1">{{ previewLocation.resolution }}</dd>
          </div>
          <div>
            <dt class="text-body-sm text-subtlest">From / month / slot</dt>
            <dd class="mt-1">
              {{
                previewLocation.status === 'active'
                  ? formatNaira(previewLocation.fromPricePerMonth)
                  : 'Not taking bookings'
              }}
            </dd>
          </div>
        </dl>
        <p
          v-if="bookingId && previewLocationId !== query.data.value?.booking.locationId"
          class="mt-4 text-body-sm text-subtle"
        >
          Comparing locations here does not change your booked screen.
        </p>
      </div>
      <aside class="rounded-xl border border-default p-5">
        <fieldset class="mb-6 hidden gap-3 border-b border-default pb-6 md:grid">
          <legend class="mb-3 text-heading-md">Preview a location</legend>
          <p v-if="locations.isLoading.value" role="status" class="text-body text-subtle">
            Loading locations…
          </p>
          <BErrorState
            v-else-if="locations.error.value"
            :error="locations.error.value"
            @retry="locations.refresh()"
          />
          <label
            v-for="location in locations.data.value?.items"
            :key="location.id"
            :class="[
              'flex cursor-pointer items-start gap-3 rounded-lg border p-3',
              previewLocationId === location.id
                ? 'border-bold bg-accent-green-subtlest'
                : 'border-default',
            ]"
            ><input
              v-model="previewLocationId"
              type="radio"
              name="preview-location"
              :value="location.id"
              class="mt-1 size-4 shrink-0 accent-current"
            /><span class="min-w-0"
              ><span class="block text-body font-medium">{{ location.name }}</span
              ><span class="mt-1 block text-body-sm text-subtle">{{ location.address }}</span
              ><span class="mt-2 block text-body-sm text-subtlest"
                >{{ location.screenSize }} ·
                {{ location.status === 'active' ? 'Available' : 'Coming soon' }}</span
              ></span
            ></label
          >
        </fieldset>
        <h2 class="text-heading-md">
          {{
            bookingId ? (query.data.value?.booking.locationName ?? 'Your booking') : 'Your artwork'
          }}
        </h2>
        <template v-if="!bookingId"
          ><p class="mt-2 mb-5 text-body text-subtle">
            Try an image or video before you book. Your upload is kept with your booking setup.
          </p>
          <ArtworkUpload @busy="uploading = $event" /><BButton
            to="/book"
            appearance="bold"
            full-width
            class="mt-5"
            :disabled="uploading || previewLocation?.status !== 'active'"
            @click="selectForBooking"
            >Continue booking</BButton
          ></template
        >
        <p v-else class="mt-3 text-body text-subtle">
          {{ creative ? creative.fileName : 'Your artwork will appear here when it is ready.' }}
        </p>
      </aside>
    </div>
  </div>
</template>
