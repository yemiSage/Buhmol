<script setup lang="ts">
import { onBeforeUnmount, ref, useId } from 'vue'
import { BIcon } from '@/components/ui'
import { inspectMedia, saveLocalMedia } from '@/lib/local-media'
import { useBookingDraft } from '@/stores/bookingDraft'
import { useSessionStore } from '@/stores/session'

const emit = defineEmits<{ busy: [value: boolean] }>()
const booking = useBookingDraft()
const session = useSessionStore()
const uploading = ref(false)
const error = ref('')
const id = useId()
let version = 0
async function selectFile(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  const current = ++version
  error.value = ''
  uploading.value = true
  emit('busy', true)
  try {
    const dimensions = await inspectMedia(file)
    const mediaKey = `${session.user!.id}:${crypto.randomUUID()}`
    await saveLocalMedia(mediaKey, file)
    if (current !== version) return
    booking.draft.upload = {
      kind: 'upload',
      fileName: file.name,
      mimeType: file.type,
      sizeBytes: file.size,
      ...dimensions,
      mediaKey,
    }
  } catch (caught) {
    if (current === version)
      error.value =
        caught instanceof Error ? caught.message : 'The upload failed. Please try again.'
  } finally {
    if (current === version) {
      uploading.value = false
      emit('busy', false)
      input.value = ''
    }
  }
}
onBeforeUnmount(() => {
  version++
})
</script>

<template>
  <div>
    <label
      :for="id"
      class="flex cursor-pointer flex-col items-center gap-3 rounded-xl border border-dashed border-bold bg-surface-sunken p-8 text-center focus-within:outline-2 focus-within:outline-focused"
    >
      <BIcon name="upload" :size="32" class="text-icon-subtle" />
      <span class="text-heading-sm">{{
        uploading
          ? 'Checking and saving your file…'
          : booking.draft.upload
            ? 'Choose another file'
            : 'Upload your artwork'
      }}</span>
      <span class="text-body-sm text-subtle"
        >JPG, PNG, WebP, MP4 or WebM · up to 50 MB · videos up to 15 seconds</span
      >
      <input
        :id="id"
        type="file"
        accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"
        class="sr-only"
        :disabled="uploading"
        @change="selectFile"
      />
    </label>
    <p v-if="booking.draft.upload" class="mt-3 flex items-center gap-2 text-body text-accent-green">
      <BIcon name="success" :size="16" />{{ booking.draft.upload.fileName }} ·
      {{ booking.draft.upload.width }} × {{ booking.draft.upload.height }}
    </p>
    <p v-if="error" role="alert" class="mt-3 text-body text-danger">{{ error }}</p>
  </div>
</template>
