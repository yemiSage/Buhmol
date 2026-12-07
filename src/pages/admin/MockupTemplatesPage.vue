<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { BButton, BErrorState, BSectionMessage, BSelect } from '@/components/ui'
import BillboardMockup from '@/components/layout/portal/BillboardMockup.vue'
import { useQuery } from '@/composables/useQuery'
import { inspectMedia, readLocalMedia, saveLocalMedia } from '@/lib/local-media'
import { defaultMockupFor, validMockupCorners } from '@/lib/mockup-templates'
import { toUserMessage } from '@/lib/errors'
import { api } from '@/services'
import { useToastStore } from '@/stores/toasts'
import type { LocationMockup, MockupPoint } from '@/types/domain'

const locations = useQuery(() => api.locations.list({ pageSize: 100 }))
const selectedId = ref('')
const location = computed(() =>
  locations.data.value?.items.find((item) => item.id === selectedId.value),
)
const template = ref<LocationMockup>(structuredClone(defaultMockupFor()))
const corners = ref<MockupPoint[]>([])
const sceneUrl = ref('')
const error = ref('')
const uploading = ref(false)
const saving = ref(false)
const picking = ref(false)
const toasts = useToastStore()
const cornerNames = ['Top left', 'Top right', 'Bottom right', 'Bottom left']
let objectUrl = '',
  request = 0
watch(locations.data, (value) => {
  if (!selectedId.value) selectedId.value = value?.items[0]?.id ?? ''
})
watch(
  location,
  async (value) => {
    if (!value) return
    const version = ++request
    if (objectUrl) URL.revokeObjectURL(objectUrl)
    objectUrl = ''
    error.value = ''
    picking.value = false
    template.value = structuredClone(value.mockup ?? defaultMockupFor(value.id))
    corners.value = structuredClone(template.value.screenCorners)
    sceneUrl.value = template.value.imageUrl ?? ''
    if (template.value.mediaKey) {
      try {
        const file = await readLocalMedia(template.value.mediaKey)
        if (version !== request) return
        if (file) {
          objectUrl = URL.createObjectURL(file)
          sceneUrl.value = objectUrl
        } else error.value = 'This template image is unavailable in this browser. Upload it again.'
      } catch {
        if (version === request) error.value = 'Could not load the template image.'
      }
    }
  },
  { immediate: true },
)
async function upload(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file || !location.value) return
  if (
    !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) ||
    file.size > 15 * 1024 * 1024
  ) {
    error.value = 'Choose a JPG, PNG or WebP photo up to 15 MB.'
    return
  }
  const id = location.value.id
  uploading.value = true
  error.value = ''
  try {
    const size = await inspectMedia(file)
    const key = `template:${id}:${crypto.randomUUID()}`
    await saveLocalMedia(key, file)
    if (selectedId.value !== id) return
    if (objectUrl) URL.revokeObjectURL(objectUrl)
    objectUrl = URL.createObjectURL(file)
    sceneUrl.value = objectUrl
    const [width, height] = location.value!.resolution.split(/[×x]/).map(Number)
    template.value = {
      imageUrl: null,
      mediaKey: key,
      imageWidth: size.width,
      imageHeight: size.height,
      screenCorners: defaultMockupFor(id).screenCorners,
      screenAspectRatio: width && height ? width / height : 3,
      illustrative: false,
    }
    corners.value = []
    picking.value = true
  } catch (caught) {
    error.value = caught instanceof Error ? caught.message : toUserMessage(caught)
  } finally {
    uploading.value = false
    input.value = ''
  }
}
function mark(event: MouseEvent) {
  if (!picking.value || corners.value.length >= 4) return
  const box = (event.currentTarget as HTMLElement).getBoundingClientRect()
  corners.value.push([
    Math.min(1, Math.max(0, (event.clientX - box.left) / box.width)),
    Math.min(1, Math.max(0, (event.clientY - box.top) / box.height)),
  ])
  if (corners.value.length === 4) picking.value = false
}
function resetCorners() {
  corners.value = []
  picking.value = true
}
function centered() {
  corners.value = [
    [0.2, 0.2],
    [0.8, 0.2],
    [0.8, 0.5],
    [0.2, 0.5],
  ]
  picking.value = false
}
function coordinate(index: number, axis: 0 | 1, event: Event) {
  corners.value[index]![axis] = Number((event.target as HTMLInputElement).value) / 100
}
const valid = computed(
  () =>
    validMockupCorners(corners.value) &&
    Number.isFinite(template.value.screenAspectRatio) &&
    template.value.screenAspectRatio >= 0.1 &&
    template.value.screenAspectRatio <= 20,
)
const preview = computed(() => ({
  ...template.value,
  screenCorners: corners.value as LocationMockup['screenCorners'],
}))
async function save() {
  if (!valid.value || !location.value || saving.value) return
  saving.value = true
  error.value = ''
  try {
    await api.locations.updateMockup(location.value.id, preview.value)
    toasts.success({
      title: 'Location mockup saved',
      description: 'The customer preview now uses this template.',
    })
    await locations.refresh()
  } catch (caught) {
    error.value = toUserMessage(caught)
  } finally {
    saving.value = false
  }
}
onBeforeUnmount(() => {
  request++
  if (objectUrl) URL.revokeObjectURL(objectUrl)
})
</script>

<template>
  <div class="flex flex-1 flex-col gap-6">
    <header class="portal-page-header">
      <h1 class="text-heading-xl">Location mockups</h1>
      <p class="mt-2 text-body text-subtle">
        Upload a scene for each address and mark where customer artwork should appear.
      </p>
    </header>
    <BErrorState
      v-if="locations.error.value"
      :error="locations.error.value"
      @retry="locations.refresh()"
    />
    <div v-else class="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <section
        class="min-w-0 rounded-xl border border-default p-5"
        aria-labelledby="scene-editor-title"
      >
        <h2 id="scene-editor-title" class="text-heading-md">Scene image and screen placement</h2>
        <p class="mt-2 mb-5 text-body text-subtle">
          {{
            picking
              ? `Click corner ${corners.length + 1}: ${cornerNames[corners.length]}. Mark the inner screen edges clockwise.`
              : 'The four markers define the area where customer ads will appear.'
          }}
        </p>
        <button
          type="button"
          class="relative block w-full overflow-hidden rounded-lg bg-neutral text-left"
          :style="{ aspectRatio: `${template.imageWidth}/${template.imageHeight}` }"
          :aria-label="
            picking
              ? 'Mark the billboard screen corners'
              : 'Scene image with screen placement markers'
          "
          @click="mark"
        >
          <img
            v-if="sceneUrl"
            :src="sceneUrl"
            alt="Location mockup scene being configured"
            class="block size-full object-cover"
            draggable="false"
          /><span
            v-for="(point, index) in corners"
            :key="index"
            class="pointer-events-none absolute grid size-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-white bg-accent-green-bolder text-body-sm font-semibold text-inverse"
            :style="{ left: `${point[0] * 100}%`, top: `${point[1] * 100}%` }"
            >{{ index + 1 }}</span
          >
        </button>
        <div class="mt-4 flex flex-wrap gap-3">
          <BButton @click="resetCorners">Re-select corners</BButton
          ><BButton v-if="corners.length !== 4" @click="centered"
            >Start with centred placement</BButton
          >
        </div>
        <fieldset v-if="corners.length === 4" class="mt-6 grid gap-3 sm:grid-cols-2">
          <legend class="mb-3 text-heading-sm">Fine-tune corners (%)</legend>
          <div
            v-for="(point, index) in corners"
            :key="index"
            class="rounded-lg bg-surface-sunken p-3"
          >
            <p class="mb-2 text-body-sm font-medium">{{ index + 1 }} · {{ cornerNames[index] }}</p>
            <div class="grid grid-cols-2 gap-3">
              <label class="grid gap-1 text-body-sm"
                >X<input
                  type="number"
                  :value="Number((point[0] * 100).toFixed(2))"
                  min="0"
                  max="100"
                  step="0.1"
                  class="min-w-0 rounded-md border border-input bg-surface p-2"
                  @input="coordinate(index, 0, $event)" /></label
              ><label class="grid gap-1 text-body-sm"
                >Y<input
                  type="number"
                  :value="Number((point[1] * 100).toFixed(2))"
                  min="0"
                  max="100"
                  step="0.1"
                  class="min-w-0 rounded-md border border-input bg-surface p-2"
                  @input="coordinate(index, 1, $event)"
              /></label>
            </div>
          </div>
        </fieldset>
        <p v-if="corners.length === 4 && !valid" role="alert" class="mt-3 text-body-sm text-danger">
          Corners must form a non-crossing shape in clockwise order, starting at the top left.
        </p>
      </section>
      <aside class="min-w-0 space-y-5 rounded-xl border border-default p-5">
        <BSelect
          v-model="selectedId"
          label="Location"
          :options="
            (locations.data.value?.items ?? []).map((item) => ({
              value: item.id,
              label: item.name,
            }))
          "
          :disabled="uploading || saving"
        />
        <p class="text-body-sm text-subtle">{{ location?.address }}</p>
        <label
          class="flex cursor-pointer flex-col gap-2 rounded-lg border border-dashed border-bold p-4 text-body"
          ><span class="font-medium">Upload location mockup</span
          ><span class="text-body-sm text-subtle">JPG, PNG or WebP · up to 15 MB</span
          ><input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            :disabled="uploading || saving"
            class="w-full text-body-sm"
            @change="upload" /></label
        ><label class="grid gap-2 text-body"
          >Screen width / height ratio<input
            v-model.number="template.screenAspectRatio"
            type="number"
            min="0.1"
            max="20"
            step="0.01"
            class="rounded-md border border-input bg-surface p-2" /></label
        ><label class="flex items-start gap-3 text-body"
          ><input
            v-model="template.illustrative"
            type="checkbox"
            class="mt-1 size-4 accent-current"
          /><span>This is a demo or illustrative scene</span></label
        ><BSectionMessage v-if="error" appearance="error">{{ error }}</BSectionMessage
        ><BButton
          appearance="bold"
          full-width
          :loading="saving"
          :disabled="!valid || uploading"
          @click="save"
          >Save location mockup</BButton
        >
        <p class="text-body-sm text-subtlest">
          Saving updates the shared template for this location. Customer artwork remains separate.
        </p>
      </aside>
      <section
        v-if="valid"
        class="rounded-xl border border-default p-5 xl:col-span-2"
        aria-labelledby="customer-preview-title"
      >
        <h2 id="customer-preview-title" class="mb-4 text-heading-md">Customer preview</h2>
        <div class="mx-auto max-w-3xl">
          <BillboardMockup
            :template="preview"
            :location-name="location?.name"
            :location-id="location?.id"
          />
        </div>
      </section>
    </div>
  </div>
</template>
