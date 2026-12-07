<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  BButton,
  BErrorState,
  BDateRangePicker,
  BIcon,
  BSectionMessage,
  BTextarea,
  BModal,
} from '@/components/ui'
import BillboardMockup from '@/components/layout/portal/BillboardMockup.vue'
import { useQuery } from '@/composables/useQuery'
import { addDays, daysInclusive, formatDateRange, todayInLagos } from '@/lib/dates'
import { toUserMessage } from '@/lib/errors'
import { formatNaira } from '@/lib/money'
import { api, type CreateBookingInput } from '@/services'
import { useBookingDraft } from '@/stores/bookingDraft'
import type { PackageCode } from '@/types/domain'
import ArtworkUpload from './ArtworkUpload.vue'
import BookingStepper from './BookingStepper.vue'

const router = useRouter()
const state = useBookingDraft()
const draft = state.draft
const step = ref(1)
const uploading = ref(false)
const submitting = ref(false)
const error = ref('')
const previewOpen = ref(false)
const steps = ['Choose a screen', 'Dates & slots', 'Your ad', 'Review & payment']
const locations = useQuery(() => api.locations.list({ pageSize: 50 }))
const selected = computed(() =>
  locations.data.value?.items.find((location) => location.id === draft.locationId),
)
const pricing = useQuery((id: string) => api.pricing.getForLocation(id), {
  params: computed(() => draft.locationId || null),
})
const datesValid = computed(
  () =>
    /^\d{4}-\d{2}-\d{2}$/.test(draft.startDate) &&
    /^\d{4}-\d{2}-\d{2}$/.test(draft.endDate) &&
    draft.startDate >= todayInLagos() &&
    draft.endDate >= draft.startDate &&
    daysInclusive(draft.startDate, draft.endDate) <= 120 &&
    draft.startDate <= addDays(todayInLagos(), 365),
)
const quoteParams = computed(() =>
  datesValid.value && selected.value?.status === 'active'
    ? {
        locationId: draft.locationId,
        packageCode: draft.packageCode as PackageCode,
        startDate: draft.startDate,
        endDate: draft.endDate,
        designAssistance: draft.creativeMode === 'design',
      }
    : null,
)
const quoteQuery = useQuery(
  async (params: NonNullable<typeof quoteParams.value>) => {
    const [quote, availability] = await Promise.all([
      api.pricing.quote(params),
      api.availability.getRange(params.locationId, params.startDate, params.endDate),
    ])
    return {
      quote,
      available: availability.every((day) => day.free >= quote.slots),
      minimumFree: Math.min(...availability.map((day) => day.free)),
    }
  },
  { params: quoteParams },
)
const quote = computed(() => quoteQuery.data.value?.quote)
const canContinue = computed(() => {
  if (step.value === 1) return selected.value?.status === 'active'
  if (step.value === 2)
    return (
      datesValid.value && quoteQuery.status.value === 'success' && quoteQuery.data.value?.available
    )
  if (step.value === 3)
    return (
      !uploading.value &&
      (draft.creativeMode === 'upload' ? !!draft.upload : draft.brief.trim().length >= 20)
    )
  return (
    !submitting.value && quoteQuery.status.value === 'success' && quoteQuery.data.value?.available
  )
})
function next() {
  error.value = ''
  if (canContinue.value) step.value++
}
async function finish() {
  if (!canContinue.value || submitting.value || !quoteParams.value) return
  submitting.value = true
  error.value = ''
  try {
    const creative: CreateBookingInput['creative'] | null =
      draft.creativeMode === 'design' ? { kind: 'design', brief: draft.brief } : draft.upload
    if (!creative) throw new Error('Upload your artwork first.')
    const result = await api.bookings.create({
      ...quoteParams.value,
      requestKey: draft.requestKey,
      creative,
    })
    state.reset()
    await router.push({ path: '/account/payments', query: { booking: result.id } })
  } catch (caught) {
    error.value = toUserMessage(caught)
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="flex flex-1 flex-col gap-6">
    <header class="portal-page-header flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 class="text-heading-xl">Book a screen</h1>
        <p class="mt-1 text-body text-subtle">
          Choose where and when your next campaign gets seen.
        </p>
      </div>
    </header>
    <BookingStepper v-model="step" :steps="steps" :disabled="submitting" />
    <div class="grid flex-1 items-stretch gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
      <section
        class="flex min-w-0 flex-col rounded-xl border border-default bg-surface p-5 sm:p-6"
        :aria-label="steps[step - 1]"
      >
        <div class="pb-8">
          <h2 class="text-heading-md">{{ steps[step - 1] }}</h2>
          <template v-if="step === 1">
            <p class="mt-2 text-body text-subtle">Find the right location for your audience.</p>
            <BErrorState
              v-if="locations.error.value"
              :error="locations.error.value"
              @retry="locations.refresh()"
            />
            <p v-else-if="!locations.data.value" role="status" class="py-10 text-body text-subtle">
              Loading screens…
            </p>
            <fieldset v-else class="mt-5 grid gap-3">
              <legend class="sr-only">Available screens</legend>
              <label
                v-for="location in locations.data.value.items"
                :key="location.id"
                :class="[
                  'flex items-center gap-4 rounded-xl border p-4',
                  location.status !== 'active'
                    ? 'cursor-not-allowed border-default opacity-50'
                    : draft.locationId === location.id
                      ? 'border-bold bg-accent-green-subtlest'
                      : 'cursor-pointer border-default hover:bg-surface-hovered',
                ]"
              >
                <input
                  v-model="draft.locationId"
                  type="radio"
                  name="screen"
                  :value="location.id"
                  :disabled="location.status !== 'active'"
                  class="size-4 shrink-0 accent-current"
                />
                <span class="grid size-12 shrink-0 place-items-center rounded-lg bg-surface-sunken"
                  ><BIcon name="screen" :size="24"
                /></span>
                <span class="flex min-w-0 flex-1 flex-col gap-1"
                  ><span class="text-heading-sm">{{ location.name }}</span
                  ><span class="text-body-sm text-subtle"
                    >{{ location.screenSize }} · {{ location.resolution }} ·
                    {{ location.operatingHours }}</span
                  ><span class="text-body-sm text-subtle">{{
                    location.status === 'active'
                      ? `From ${formatNaira(location.fromPricePerMonth)} / month per slot`
                      : 'Coming soon'
                  }}</span></span
                >
              </label>
            </fieldset>
          </template>
          <template v-else-if="step === 2">
            <p class="mt-2 text-body text-subtle">
              Check live availability and choose your share of each two-minute loop.
            </p>
            <BDateRangePicker
              v-model:start="draft.startDate"
              v-model:end="draft.endDate"
              :min-date="todayInLagos()"
              :max-start-date="addDays(todayInLagos(), 365)"
              :max-days="120"
              class="mt-6"
            />
            <p v-if="!datesValid" role="alert" class="mt-3 text-body-sm text-danger">
              Choose valid dates from today onwards, up to 120 days per booking and 12 months ahead.
            </p>
            <BErrorState
              v-if="pricing.error.value"
              :error="pricing.error.value"
              @retry="pricing.refresh()"
            />
            <fieldset class="mt-6 grid gap-3 sm:grid-cols-2">
              <legend class="mb-3 text-heading-sm">Slots per loop</legend>
              <label
                v-for="pkg in pricing.data.value?.packages"
                :key="pkg.code"
                :class="[
                  'flex cursor-pointer items-start gap-3 rounded-xl border p-4',
                  draft.packageCode === pkg.code
                    ? 'border-bold bg-accent-green-subtlest'
                    : 'border-default',
                ]"
                ><input
                  v-model="draft.packageCode"
                  type="radio"
                  name="package"
                  :value="pkg.code"
                  class="mt-1 size-4 accent-current"
                /><span
                  ><span class="block text-heading-sm">{{ pkg.name }}</span
                  ><span class="mt-1 block text-body-sm text-subtle"
                    >{{ pkg.slots }} of 8 slots ·
                    {{ pkg.playsPerDay.toLocaleString() }} plays/day</span
                  ></span
                ></label
              >
            </fieldset>
            <p
              v-if="quoteQuery.status.value === 'loading'"
              role="status"
              class="mt-5 text-body text-subtle"
            >
              Checking dates and price…
            </p>
            <BSectionMessage
              v-else-if="quoteQuery.data.value && datesValid && !quoteQuery.error.value"
              class="mt-5"
              :appearance="quoteQuery.data.value.available ? 'success' : 'warning'"
              >{{
                quoteQuery.data.value.available
                  ? 'Your selected slots are available for every day of this booking.'
                  : `Not enough slots for this package. Some days have only ${quoteQuery.data.value.minimumFree} free. Choose fewer slots or different dates.`
              }}</BSectionMessage
            >
            <BSectionMessage v-if="quoteQuery.error.value" appearance="error" class="mt-5">{{
              toUserMessage(quoteQuery.error.value)
            }}</BSectionMessage>
          </template>
          <template v-else-if="step === 3">
            <p class="mt-2 text-body text-subtle">
              Bring your design or let us help you create one.
            </p>
            <fieldset class="mt-5 grid gap-3 sm:grid-cols-2">
              <legend class="sr-only">Artwork option</legend>
              <label
                v-for="mode in ['upload', 'design'] as const"
                :key="mode"
                :class="[
                  'flex cursor-pointer items-center gap-3 rounded-lg border p-4',
                  draft.creativeMode === mode
                    ? 'border-bold bg-accent-green-subtlest'
                    : 'border-default',
                ]"
                ><input
                  v-model="draft.creativeMode"
                  type="radio"
                  name="creative"
                  :value="mode"
                  class="size-4 accent-current"
                /><span class="text-body font-medium">{{
                  mode === 'upload' ? 'I have a design' : 'Help me with design'
                }}</span></label
              >
            </fieldset>
            <div v-if="draft.creativeMode === 'upload'" class="mt-6 space-y-5">
              <ArtworkUpload @busy="uploading = $event" />
            </div>
            <div v-else class="mt-6 space-y-5">
              <BSectionMessage title="Design assistance costs extra"
                >Design help costs ₦25,000 per design, added to your screen booking. Tell us what
                you need below; your brief stays with your booking.</BSectionMessage
              ><BTextarea
                v-model="draft.brief"
                label="Tell us about your design"
                hint="Include your business, offer, headline, colours and contact details. At least 20 characters."
                placeholder="Tell us what you would like your ad to say…"
                :rows="5"
                :maxlength="3000"
                required
              />
            </div>
          </template>
          <template v-else>
            <p class="mt-2 text-body text-subtle">Check your campaign details before continuing.</p>
            <dl class="mt-6 grid gap-5 text-body">
              <div>
                <dt class="text-subtlest">Screen</dt>
                <dd class="mt-1 font-medium">{{ selected?.name }}</dd>
              </div>
              <div>
                <dt class="text-subtlest">Dates</dt>
                <dd class="mt-1">{{ formatDateRange(draft.startDate, draft.endDate) }}</dd>
              </div>
              <div>
                <dt class="text-subtlest">Package</dt>
                <dd class="mt-1">{{ quote?.slots }} of 8 slots per loop</dd>
              </div>
              <div>
                <dt class="text-subtlest">Artwork</dt>
                <dd class="mt-1">
                  {{
                    draft.creativeMode === 'design'
                      ? 'Design assistance — ₦25,000'
                      : draft.upload?.fileName
                  }}
                </dd>
              </div>
              <div v-if="draft.creativeMode === 'design'">
                <dt class="text-subtlest">Your brief</dt>
                <dd class="mt-1 whitespace-pre-wrap wrap-anywhere">{{ draft.brief }}</dd>
              </div>
            </dl>
            <BSectionMessage
              class="mt-6"
              :appearance="draft.creativeMode === 'design' ? 'information' : 'warning'"
              >{{
                'Your slots will be held briefly while you pay. Every ad, including a design created for you, is reviewed before it can play on a screen.'
              }}</BSectionMessage
            >
          </template>
          <BSectionMessage v-if="error" appearance="error" class="mt-6">{{
            error
          }}</BSectionMessage>
        </div>
        <div
          class="sticky bottom-0 mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-default bg-surface pt-5"
        >
          <BButton v-if="step > 1" :disabled="submitting" icon-before="arrowLeft" @click="step--"
            >Back</BButton
          ><span v-else />
          <BButton
            v-if="step < 4"
            appearance="bold"
            icon-after="arrowRight"
            :disabled="!canContinue"
            @click="next"
            >Continue</BButton
          >
          <div v-else class="flex flex-wrap items-center gap-3">
            <BButton
              icon-before="show"
              :disabled="submitting || draft.creativeMode === 'design' || !draft.upload"
              :title="
                draft.creativeMode === 'design'
                  ? 'Preview is available once your design is ready'
                  : undefined
              "
              @click="previewOpen = true"
              >Preview</BButton
            >
            <BButton
              appearance="bold"
              :loading="submitting"
              :disabled="!canContinue"
              @click="finish"
              >Continue to payment</BButton
            >
          </div>
        </div>
      </section>
      <aside class="flex min-h-72 flex-col rounded-xl border border-default bg-surface p-5">
        <h2 class="text-heading-md">Campaign summary</h2>
        <p class="mt-4 text-body font-medium">{{ selected?.name ?? 'Choose a screen to start' }}</p>
        <p v-if="selected && datesValid" class="mt-2 text-body-sm text-subtle">
          {{ formatDateRange(draft.startDate, draft.endDate) }}
        </p>
        <div
          v-if="selected"
          class="mt-5 flex items-center justify-between border-t border-default pt-5 text-body"
        >
          <span>Screen time</span
          ><strong v-if="quoteQuery.status.value === 'loading'">Updating…</strong
          ><strong v-else-if="quote && quoteParams">{{
            formatNaira(quote.screenTotal ?? quote.total)
          }}</strong>
        </div>
        <div
          v-if="selected && draft.creativeMode === 'design'"
          class="mt-3 flex justify-between gap-3 text-body"
        >
          <span>Design assistance</span
          ><span class="text-subtle">{{
            quote?.designFee ? formatNaira(quote.designFee) : 'Updating…'
          }}</span>
        </div>
        <div class="mt-auto pt-8">
          <div class="flex justify-between border-t border-default pt-4 text-heading-sm">
            <span>Total</span
            ><span v-if="quote && quoteParams && quoteQuery.status.value === 'success'">{{
              formatNaira(quote.total)
            }}</span>
          </div>
          <p class="mt-4 text-body-sm text-subtlest">
            {{
              selected
                ? 'Your final price is checked again when you continue to payment.'
                : 'Select a screen to see your campaign price.'
            }}
          </p>
        </div>
      </aside>
    </div>
    <BModal v-model:open="previewOpen" title="Preview your ad" size="lg"
      ><div class="pt-3 pb-6">
        <BillboardMockup
          :location-id="selected?.id"
          :location-name="selected?.name"
          :template="selected?.mockup"
          :media-key="draft.upload?.mediaKey"
          :media-type="draft.upload?.mimeType"
          :label="draft.upload?.fileName"
        /></div
    ></BModal>
  </div>
</template>
