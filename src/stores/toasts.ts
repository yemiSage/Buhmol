import { defineStore } from 'pinia'
import { ref } from 'vue'

export type ToastAppearance = 'success' | 'error' | 'warning' | 'info'

export interface Toast {
  id: number
  appearance: ToastAppearance
  title: string
  description?: string
  action?: { label: string; onClick: () => void }
  /** ms on screen. 0 keeps it until dismissed. */
  duration: number
}

type ToastInput = Omit<Toast, 'id' | 'duration' | 'appearance'> & { duration?: number }

/** Errors stay longer: people need time to read what went wrong. */
const DEFAULT_DURATION: Record<ToastAppearance, number> = {
  success: 5000,
  info: 5000,
  warning: 8000,
  error: 8000,
}
const MAX_VISIBLE = 3

/**
 * Toasts (Atlassian "flags"): short, non-blocking feedback after an action. Form errors belong next
 * to the field and decisions belong in a modal, not here. See INTERACTION_GUIDELINES.md.
 */
export const useToastStore = defineStore('toasts', () => {
  const toasts = ref<Toast[]>([])
  let nextId = 1

  function show(appearance: ToastAppearance, input: ToastInput) {
    const toast: Toast = {
      appearance,
      duration: DEFAULT_DURATION[appearance],
      ...input,
      id: nextId++,
    }
    toasts.value = [toast, ...toasts.value].slice(0, MAX_VISIBLE)
    return toast.id
  }

  function dismiss(id: number) {
    toasts.value = toasts.value.filter((t) => t.id !== id)
  }

  return {
    toasts,
    dismiss,
    success: (input: ToastInput) => show('success', input),
    error: (input: ToastInput) => show('error', input),
    warning: (input: ToastInput) => show('warning', input),
    info: (input: ToastInput) => show('info', input),
  }
})
