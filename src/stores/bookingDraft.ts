import { defineStore } from 'pinia'
import { computed, reactive, watch } from 'vue'

import { addDays, todayInLagos } from '@/lib/dates'
import type { CreateBookingInput } from '@/services'
import { useSessionStore } from './session'

export type UploadCreative = Extract<CreateBookingInput['creative'], { kind: 'upload' }>

export const useBookingDraft = defineStore('bookingDraft', () => {
  const session = useSessionStore()
  const key = `buhmol.booking-draft:${session.user?.id ?? 'visitor'}`
  const defaults = () => ({
    locationId: '',
    packageCode: 'single',
    startDate: addDays(todayInLagos(), 1),
    endDate: addDays(todayInLagos(), 7),
    creativeMode: 'upload' as 'upload' | 'design',
    brief: '',
    upload: null as UploadCreative | null,
    requestKey: crypto.randomUUID() as string,
  })
  const draft = reactive(defaults())
  try {
    const saved = JSON.parse(sessionStorage.getItem(key) ?? 'null')
    if (saved && typeof saved === 'object') {
      for (const field of [
        'locationId',
        'packageCode',
        'startDate',
        'endDate',
        'brief',
        'requestKey',
      ] as const)
        if (typeof saved[field] === 'string') draft[field] = saved[field]
      if (saved.creativeMode === 'design') draft.creativeMode = 'design'
      if (
        saved.upload?.kind === 'upload' &&
        typeof saved.upload.mediaKey === 'string' &&
        saved.upload.mediaKey.startsWith(`${session.user?.id}:`)
      )
        draft.upload = saved.upload
    }
  } catch {
    /* A fresh draft is safe if storage is corrupt or unavailable. */
  }
  watch(
    draft,
    () => {
      try {
        sessionStorage.setItem(key, JSON.stringify(draft))
      } catch {
        /* Draft remains available for this visit. */
      }
    },
    { deep: true },
  )
  function reset() {
    Object.assign(draft, defaults())
  }
  const hasArtwork = computed(() => draft.upload !== null)
  return { draft, reset, hasArtwork }
})
