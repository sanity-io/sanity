import {type ComponentProps, type FocusEvent, useState} from 'react'

import {sx, type StyleXArg} from '../../../../kit'
import {entryMarker} from './VariantSet.stylex'
import {entryStyles} from './VariantSetEntry.styles'

/**
 * A row of a set (and, through `DocumentGroupSet`, its header). Selection follows the blue ladder
 * (see `selection.stylex.ts`): pale blue for a checked row, strong blue with inverted text for the
 * row of the version open in the form.
 */
export function VariantSetEntry({
  as: Element = 'div',
  current,
  pending,
  xstyle,
  className,
  style,
  onBlur,
  onFocus,
  ...props
}: ComponentProps<'div'> & {
  as?: 'div' | 'header'
  /** Whether this is the version open in the form. */
  current?: boolean
  /** Whether this is the ghost row of a draft not created yet. */
  pending?: boolean
  /** StyleX styles from the caller, applied last. */
  xstyle?: StyleXArg
}) {
  const [focusWithin, setFocusWithin] = useState(false)

  return (
    <Element
      {...props}
      data-focus-within={focusWithin ? '' : undefined}
      onBlur={(event: FocusEvent<HTMLDivElement>) => {
        onBlur?.(event)
        if (!event.currentTarget.contains(event.relatedTarget)) setFocusWithin(false)
      }}
      onFocus={(event: FocusEvent<HTMLDivElement>) => {
        onFocus?.(event)
        setFocusWithin(true)
      }}
      data-current={current ? '' : undefined}
      data-pending={pending ? '' : undefined}
      {...sx(
        [
          entryStyles.root,
          entryMarker,
          current && entryStyles.current,
          pending && entryStyles.pending,
          xstyle,
        ],
        className,
        style,
      )}
    />
  )
}
