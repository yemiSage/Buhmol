import type { IconName } from '@/components/ui'
import type { User } from '@/types/domain'

/**
 * Customer portal navigation (PRD 3.2 to 3.5). Items whose page isn't built yet show as "Soon"
 * and are not links, so the full shape of the portal is visible while it is built. They become
 * links on their own once the route exists.
 */
export interface PortalNavItem {
  label: string
  icon: IconName
  to: string
  /** Active only on this exact path, not on pages under it. */
  exact?: boolean
}

export interface PortalNavGroup {
  label: string
  items: PortalNavItem[]
  /** Hide the group for people it doesn't apply to. */
  visibleFor?: (user: User) => boolean
}

export const portalNav: PortalNavGroup[] = [
  {
    label: 'Admin',
    visibleFor: (user) => user.role === 'admin' || user.role === 'super_admin',
    items: [{ label: 'Location mockups', icon: 'image', to: '/admin/mockups' }],
  },
  {
    label: 'Main menu',
    visibleFor: (user) => user.role === 'customer',
    items: [
      { label: 'Overview', icon: 'dashboard', to: '/account', exact: true },
      { label: 'My bookings', icon: 'calendar', to: '/account/bookings' },
      { label: 'Book a screen', icon: 'screen', to: '/book' },
      { label: 'Payments', icon: 'wallet', to: '/account/payments' },
    ],
  },
  {
    label: 'Company',
    visibleFor: (user) => user.accountType === 'company',
    items: [
      { label: 'Team', icon: 'people', to: '/account/team' },
      { label: 'Company details', icon: 'company', to: '/account/company' },
    ],
  },
]

export const portalFooterNav: PortalNavItem[] = [
  { label: 'Help and FAQ', icon: 'question', to: '/#faq' },
  { label: 'Settings', icon: 'settings', to: '/account/settings' },
]
