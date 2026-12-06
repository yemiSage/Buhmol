import type { Component } from 'vue'

import BlankLayout from './BlankLayout.vue'

/**
 * Page shells, chosen per route with `meta.layout`. Each phase adds its own:
 *   public  (Phase 1): site header and footer
 *   portal  (Phase 2): customer account navigation
 *   admin   (Phase 3): sidebar app shell
 */
export const layouts = {
  blank: BlankLayout,
} satisfies Record<string, Component>

export type LayoutName = keyof typeof layouts
