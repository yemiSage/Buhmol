/** A column in BTable. */
export interface TableColumn {
  key: string
  label: string
  sortable?: boolean
  align?: 'start' | 'end'
  /** CSS width, e.g. "12rem". */
  width?: string
  /** Hide below this breakpoint to keep phones readable. */
  hideBelow?: 'md' | 'lg'
}
