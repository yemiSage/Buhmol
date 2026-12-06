import { defineAsyncComponent } from 'vue'

/**
 * The dev-only "open the emailed link" helper, or null. Static checks, so production and http
 * builds leave it and the mock backend out.
 */
export const DevEmailLink =
  import.meta.env.VITE_ENABLE_DEV_TOOLS === 'true' && import.meta.env.VITE_API_MODE !== 'http'
    ? defineAsyncComponent(() => import('@/components/dev/DevEmailLink.vue'))
    : null
