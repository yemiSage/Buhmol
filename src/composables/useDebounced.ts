import { onScopeDispose, ref, watch, type Ref } from 'vue'

/** A copy of `source` that only updates after it stops changing for `delay` ms. */
export function refDebounced<T>(source: Ref<T>, delay: number): Readonly<Ref<T>> {
  const debounced = ref(source.value) as Ref<T>
  let timer: ReturnType<typeof setTimeout> | undefined

  watch(source, (value) => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      debounced.value = value
    }, delay)
  })

  onScopeDispose(() => clearTimeout(timer))
  return debounced
}

/**
 * True only after `source` has been true for `delay` ms. Use it to show loading UI only for slow
 * requests, so fast responses never flash a skeleton (Affect UI pattern).
 */
export function useDelayedFlag(source: Ref<boolean>, delay = 150): Readonly<Ref<boolean>> {
  const flag = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  watch(
    source,
    (value) => {
      clearTimeout(timer)
      if (!value) flag.value = false
      else timer = setTimeout(() => (flag.value = true), delay)
    },
    { immediate: true },
  )

  onScopeDispose(() => clearTimeout(timer))
  return flag
}
