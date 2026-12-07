<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import { readLocalMedia } from '@/lib/local-media'
import { defaultMockupFor } from '@/lib/mockup-templates'
import { quadTransform } from '@/pages/home/hero3d/perspective'
import type { LocationMockup } from '@/types/domain'

const props = defineProps<{
  mediaKey?: string
  mediaType?: string
  label?: string
  remoteUrl?: string
  screenRatio?: number
  locationName?: string
  locationId?: string
  template?: LocationMockup
}>()
const template = computed(() => props.template ?? defaultMockupFor(props.locationId))
const root = useTemplateRef<HTMLElement>('scene')
const width = ref(0)
const mediaUrl = ref('')
const sceneUrl = ref('')
const error = ref('')
const sceneError = ref('')
let mediaRequest = 0,
  sceneRequest = 0
let artworkObject = '',
  sceneObject = ''
let observer: ResizeObserver | undefined
const aspect = computed(() => template.value.imageWidth / template.value.imageHeight)
const screenStyle = computed(() => ({
  width: '1000px',
  height: `${1000 / template.value.screenAspectRatio}px`,
  transform: quadTransform(
    1000,
    1000 / template.value.screenAspectRatio,
    template.value.screenCorners.map(([x, y]) => [x * 1000, (y * 1000) / aspect.value]),
  ),
}))
watch(
  () => `${props.mediaKey ?? ''}|${props.remoteUrl ?? ''}`,
  async () => {
    const current = ++mediaRequest
    if (artworkObject) URL.revokeObjectURL(artworkObject)
    artworkObject = ''
    error.value = ''
    mediaUrl.value = props.remoteUrl ?? ''
    if (!props.mediaKey) return
    try {
      const file = await readLocalMedia(props.mediaKey)
      if (current !== mediaRequest) return
      if (!file) {
        error.value = 'Artwork is unavailable in this browser. Upload it again.'
        return
      }
      artworkObject = URL.createObjectURL(file)
      mediaUrl.value = artworkObject
    } catch {
      if (current === mediaRequest) error.value = 'Could not load the artwork. Upload it again.'
    }
  },
  { immediate: true },
)
watch(
  () => `${template.value.imageUrl ?? ''}|${template.value.mediaKey ?? ''}`,
  async () => {
    const current = ++sceneRequest
    if (sceneObject) URL.revokeObjectURL(sceneObject)
    sceneObject = ''
    sceneError.value = ''
    sceneUrl.value = template.value.imageUrl ?? ''
    if (!template.value.mediaKey) return
    try {
      const file = await readLocalMedia(template.value.mediaKey)
      if (current !== sceneRequest) return
      if (!file) {
        sceneError.value = 'This location mockup is not available in this browser.'
        return
      }
      sceneObject = URL.createObjectURL(file)
      sceneUrl.value = sceneObject
    } catch {
      if (current === sceneRequest) sceneError.value = 'Could not load this location mockup.'
    }
  },
  { immediate: true },
)
onMounted(() => {
  const measure = () => {
    width.value = root.value?.getBoundingClientRect().width ?? 0
  }
  measure()
  observer = new ResizeObserver(measure)
  if (root.value) observer.observe(root.value)
})
onBeforeUnmount(() => {
  mediaRequest++
  sceneRequest++
  observer?.disconnect()
  if (artworkObject) URL.revokeObjectURL(artworkObject)
  if (sceneObject) URL.revokeObjectURL(sceneObject)
})
</script>

<template>
  <div>
    <div
      ref="scene"
      class="relative overflow-hidden rounded-xl border border-default bg-neutral"
      :style="{ aspectRatio: String(aspect) }"
    >
      <img
        v-if="sceneUrl"
        :src="sceneUrl"
        :alt="`${template.illustrative ? 'Illustrative billboard scene' : 'Location billboard mockup'}${locationName ? ` for ${locationName}` : ''}`"
        class="block size-full object-cover"
        @error="sceneError = 'Could not load this location mockup.'"
      />
      <div
        v-if="sceneUrl && !sceneError"
        class="absolute top-0 left-0 origin-top-left"
        :style="{
          width: '1000px',
          height: `${1000 / aspect}px`,
          transform: `scale(${width / 1000})`,
        }"
      >
        <div
          class="mockup-screen absolute top-0 left-0 origin-top-left overflow-hidden bg-[#121212]"
          :style="screenStyle"
        >
          <video
            v-if="mediaUrl && mediaType?.startsWith('video')"
            :src="mediaUrl"
            controls
            muted
            playsinline
            class="size-full object-contain"
            :aria-label="label ?? 'Your ad preview'"
          />
          <img
            v-else-if="mediaUrl"
            :src="mediaUrl"
            :alt="label ?? 'Your ad preview'"
            class="size-full object-contain"
          />
          <div
            v-else
            class="flex size-full flex-col items-center justify-center gap-3 bg-accent-green-bolder text-center text-inverse"
          >
            <span class="text-[40px] font-semibold">Your next big idea.</span
            ><span class="text-[24px]">Right where Lagos sees it.</span>
          </div>
        </div>
      </div>
    </div>
    <p class="mt-3 text-body-sm text-subtlest">
      {{
        template.illustrative
          ? `Illustrative mockup${locationName ? ` for ${locationName}` : ''}. This is not a photograph of the actual address.`
          : 'Location mockup supplied by Buhmol. Final placement is approximate.'
      }}
    </p>
    <p v-if="error || sceneError" role="alert" class="mt-2 text-body-sm text-danger">
      {{ error || sceneError }}
    </p>
  </div>
</template>
