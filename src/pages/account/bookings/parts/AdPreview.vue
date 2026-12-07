<script setup lang="ts">
import { computed, ref, watch, onBeforeUnmount } from 'vue'

import { BEmptyState, BLozenge } from '@/components/ui'
import { AD_REVIEW_STATUS } from '@/lib/booking-status'
import { formatDateTime } from '@/lib/dates'
import { readLocalMedia } from '@/lib/local-media'
import type { Ad, Booking } from '@/types/domain'

import AccountPanel from '../../parts/AccountPanel.vue'
import { formatFileSize } from '../format'

/**
 * The ad on the booking: the version that plays (or will), its file details and review state. A
 * newer upload still in review is called out, because the older version keeps the slot until then.
 */
const props = defineProps<{ booking: Booking; ads: Ad[] }>()

const current = computed(
  () => props.ads.find((ad) => ad.id === props.booking.currentAdId) ?? props.ads[0] ?? null,
)
const pending = computed(() => {
  const newest = props.ads[0]
  if (!newest || !current.value || newest.id === current.value.id) return null
  return ['screening', 'awaiting_review'].includes(newest.reviewStatus) ? newest : null
})
const review = computed(() => (current.value ? AD_REVIEW_STATUS[current.value.reviewStatus] : null))
const emptyText = computed(() =>
  props.booking.designRequest
    ? 'Design assistance has been requested. Your artwork will appear here when it is ready.'
    : props.booking.status === 'expired'
      ? 'This hold expired before an ad was added.'
      : 'Your ad shows here once it has been uploaded.',
)
const source = ref('')
const mediaError = ref('')
let request = 0
let objectUrl = ''
watch(
  current,
  async (ad) => {
    const version = ++request
    if (objectUrl) URL.revokeObjectURL(objectUrl)
    objectUrl = ''
    source.value = ad?.previewUrl ?? ''
    mediaError.value = ''
    if (!ad?.localMediaKey) return
    try {
      const file = await readLocalMedia(ad.localMediaKey)
      if (version !== request) return
      if (!file) {
        mediaError.value = 'This upload is not available in this browser.'
        return
      }
      objectUrl = URL.createObjectURL(file)
      source.value = objectUrl
    } catch {
      if (version === request) mediaError.value = 'Could not load the artwork.'
    }
  },
  { immediate: true },
)
onBeforeUnmount(() => {
  request++
  if (objectUrl) URL.revokeObjectURL(objectUrl)
})
</script>

<template>
  <AccountPanel id="booking-ad" title="Your ad" icon="image">
    <template v-if="current && review" #action>
      <BLozenge :appearance="review.appearance">{{ review.label }}</BLozenge>
    </template>

    <div v-if="current" class="flex flex-col gap-4 p-4">
      <div
        class="overflow-hidden rounded-lg border border-default bg-neutral"
        :style="{ aspectRatio: `${current.width} / ${current.height}` }"
      >
        <video
          v-if="current.mediaType === 'video'"
          :src="source"
          class="size-full object-cover"
          controls
          muted
          playsinline
          preload="metadata"
          :aria-label="`Preview of ${current.fileName}`"
        />
        <img
          v-else
          :src="source"
          :alt="`Preview of ${current.fileName}`"
          class="size-full object-cover"
          loading="lazy"
        />
      </div>

      <p v-if="mediaError" role="alert" class="text-body-sm text-danger">{{ mediaError }}</p>

      <p
        v-if="pending"
        class="rounded-lg bg-information px-3 py-2 text-body-sm text-default"
        role="status"
      >
        Version {{ pending.version }} ({{ pending.fileName }}) is in review. Version
        {{ current.version }} keeps playing until it's approved.
      </p>

      <dl class="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
        <div class="col-span-2 flex min-w-0 flex-col sm:col-span-3">
          <dt class="text-body-sm text-subtlest">File</dt>
          <dd class="truncate text-body text-default" :title="current.fileName">
            {{ current.fileName }}
          </dd>
        </div>
        <div class="flex flex-col">
          <dt class="text-body-sm text-subtlest">Resolution</dt>
          <dd class="text-body text-default tabular-nums">
            {{ current.width }} × {{ current.height }}
          </dd>
        </div>
        <div class="flex flex-col">
          <dt class="text-body-sm text-subtlest">Length</dt>
          <dd class="text-body text-default tabular-nums">{{ current.durationSeconds }} seconds</dd>
        </div>
        <div class="flex flex-col">
          <dt class="text-body-sm text-subtlest">Size</dt>
          <dd class="text-body text-default tabular-nums">
            {{ formatFileSize(current.sizeBytes) }}
          </dd>
        </div>
        <div class="flex flex-col">
          <dt class="text-body-sm text-subtlest">Version</dt>
          <dd class="text-body text-default tabular-nums">{{ current.version }}</dd>
        </div>
        <div class="col-span-2 flex flex-col">
          <dt class="text-body-sm text-subtlest">Uploaded</dt>
          <dd class="text-body text-default">{{ formatDateTime(current.uploadedAt) }}</dd>
        </div>
      </dl>
    </div>

    <BEmptyState v-else size="compact" icon="image" title="No ad yet" :description="emptyText" />
  </AccountPanel>
</template>
