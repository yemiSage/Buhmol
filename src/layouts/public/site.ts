import type { RouteLocationRaw } from 'vue-router'

/** Public site navigation and footer content, in one place so pages and layout agree. */

export const SITE_NAME = 'Buhmol Media'

export const SITE_TAGLINE =
  'Digital billboards on busy Lagos roads. Book screen time online, upload your ad and watch it go live.'

/**
 * OPEN: Buhmol's public email, phone and social profiles aren't in the PRD. Fill these in and the
 * footer shows them; until then it leaves them out rather than show made-up details.
 */
export const SITE_CONTACT: { email: string | null; phone: string | null } = {
  email: null,
  phone: null,
}

/** Sections of the home page, used by the header and footer. */
export const homeSections = [
  { label: 'Locations', hash: '#locations' },
  { label: 'How it works', hash: '#how-it-works' },
  { label: 'Pricing', hash: '#pricing' },
  { label: 'FAQ', hash: '#faq' },
] as const

export const homeSection = (hash: string): RouteLocationRaw => ({ path: '/', hash })

/**
 * A footer link goes to a home page section (`to`), or to a page planned for Phase 1 (`path`, see
 * docs/buhmol-build-checklist.md) with somewhere to go until that page exists (`fallback`).
 */
export type FooterLink =
  | { label: string; to: RouteLocationRaw }
  | { label: string; path: string; fallback?: RouteLocationRaw }

export const footerColumns: { title: string; links: FooterLink[] }[] = [
  {
    title: 'Advertise',
    links: [
      { label: 'Locations', path: '/locations', fallback: homeSection('#locations') },
      { label: 'How it works', to: homeSection('#how-it-works') },
      { label: 'Pricing', to: homeSection('#pricing') },
      { label: 'Ad specifications', path: '/ad-specifications' },
    ],
  },
  {
    title: 'Support',
    links: [
      { label: 'FAQ', path: '/faq', fallback: homeSection('#faq') },
      { label: 'Contact us', path: '/contact' },
      { label: 'Sign in', path: '/sign-in' },
    ],
  },
  {
    title: 'Policies',
    links: [
      { label: 'Advertising policy', path: '/advertising-policy' },
      { label: 'Terms and conditions', path: '/terms' },
      { label: 'Privacy policy', path: '/privacy' },
    ],
  },
]
