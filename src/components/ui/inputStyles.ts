/**
 * Shared look for text-like controls (text field, textarea, select), so they always match.
 * Atlassian input: white fill, neutral border, 2px focused border, red border when invalid.
 */
export function inputFrameClass(options: {
  invalid?: boolean
  disabled?: boolean
  size?: 'sm' | 'md'
}) {
  return [
    'flex w-full min-w-0 items-center gap-2 rounded-md border bg-input text-default',
    'transition-[background-color,border-color,box-shadow] duration-150 ease-out-practical',
    options.size === 'sm' ? 'min-h-8 px-2' : 'min-h-10 px-3',
    options.disabled
      ? 'cursor-not-allowed border-disabled bg-disabled text-disabled'
      : options.invalid
        ? 'border-danger shadow-[inset_0_0_0_1px_var(--ds-border-danger)] hover:bg-input-hovered'
        : 'border-input hover:bg-input-hovered',
    // Focus: a 2px border drawn with an inset shadow, so the layout never shifts.
    !options.disabled &&
      'focus-within:border-focused focus-within:bg-input focus-within:shadow-[inset_0_0_0_1px_var(--ds-border-focused)]',
  ]
}

/** The native control inside the frame. Its own outline is off: the frame shows focus instead. */
export const inputElementClass =
  'w-full min-w-0 flex-1 bg-transparent py-2 text-body outline-none placeholder:text-subtlest disabled:cursor-not-allowed [&:focus-visible]:outline-none'
