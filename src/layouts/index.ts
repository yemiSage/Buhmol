import type { Component } from 'vue'

import BlankLayout from './BlankLayout.vue'
import PortalLayout from './PortalLayout.vue'
import PublicLayout from './PublicLayout.vue'

/**
 * Page shells, chosen per route with `meta.layout`. Each phase adds its own:
 *   public  (Phase 1): site header and footer (in place)
 *   portal  (Phase 2): customer account sidebar and top bar (in place)
 *   admin   (Phase 3): sidebar app shell
 */
export const layouts = {
  blank: BlankLayout,
  public: PublicLayout,
  portal: PortalLayout,
} satisfies Record<string, Component>

export type LayoutName = keyof typeof layouts
