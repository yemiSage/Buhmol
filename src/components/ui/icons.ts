import type { IconsaxName } from './icon-paths'

/**
 * The approved icon set. Iconsax only (DESIGN.md, Iconography).
 *
 * Each entry maps a meaning to an Iconsax drawing. Add the meaning here before using a new icon,
 * then run `npm run icons` to generate its paths. One name per meaning, so "delete" is always the
 * same trash can. Names describe the meaning ("close", "success"), not the drawing.
 */
export const icons = {
  // Actions
  add: { icon: 'Add' },
  remove: { icon: 'Minus' },
  close: { icon: 'Add', rotate: 45 },
  search: { icon: 'SearchNormal1' },
  filter: { icon: 'Filter' },
  sort: { icon: 'Sort' },
  edit: { icon: 'Edit2' },
  delete: { icon: 'Trash' },
  copy: { icon: 'Copy' },
  refresh: { icon: 'Refresh' },
  upload: { icon: 'DocumentUpload' },
  export: { icon: 'Export' },
  more: { icon: 'More' },
  menu: { icon: 'HambergerMenu' },
  show: { icon: 'Eye' },
  hide: { icon: 'EyeSlash' },
  signOut: { icon: 'Logout' },
  play: { icon: 'Play' },
  pause: { icon: 'Pause' },

  // Navigation
  chevronDown: { icon: 'ArrowDown2' },
  chevronUp: { icon: 'ArrowUp2' },
  chevronLeft: { icon: 'ArrowLeft2' },
  chevronRight: { icon: 'ArrowRight2' },
  arrowLeft: { icon: 'ArrowLeft' },
  arrowRight: { icon: 'ArrowRight' },

  // Status
  success: { icon: 'TickCircle' },
  error: { icon: 'Danger' },
  warning: { icon: 'Warning2' },
  info: { icon: 'InfoCircle' },
  closeCircle: { icon: 'CloseCircle' },

  // Domain
  home: { icon: 'Home2' },
  location: { icon: 'Location' },
  screen: { icon: 'Monitor' },
  calendar: { icon: 'Calendar' },
  clock: { icon: 'Clock' },
  payment: { icon: 'Card' },
  wallet: { icon: 'Wallet' },
  receipt: { icon: 'ReceiptText' },
  image: { icon: 'Gallery' },
  video: { icon: 'VideoPlay' },
  company: { icon: 'Building' },
  people: { icon: 'People' },
  profile: { icon: 'Profile' },
  notification: { icon: 'Notification' },
  reports: { icon: 'Chart' },
  dashboard: { icon: 'Category' },
  settings: { icon: 'Setting2' },
  security: { icon: 'ShieldTick' },
  lock: { icon: 'Lock' },
  email: { icon: 'Sms' },
  phone: { icon: 'Call' },
  loop: { icon: 'RepeatCircle' },
  document: { icon: 'DocumentText' },
  question: { icon: 'MessageQuestion' },
  quote: { icon: 'QuoteUp' },
  sidebar: { icon: 'SidebarLeft' },
  verified: { icon: 'Verify' },
  externalLink: { icon: 'ExportSquare' },
} as const satisfies Record<string, { icon: IconsaxName; rotate?: number }>

export type IconName = keyof typeof icons
