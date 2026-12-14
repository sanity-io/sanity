import {clsx} from 'clsx'
import {type ComponentProps, useMemo, useState} from 'react'

import {composeRefs} from '../../../../ui-components/hooks/composeRefs'
import {useElementSize} from '../../../../ui-components/hooks/useElementSize'
import {timeZoneButtonElementQuery} from './TimeZoneButtonElementQuery.css'

/** The width from which the long form of the button shows, the 900px breakpoint of the studio. */
const LONG_FORM_MIN_WIDTH = 900

/**
 * Wraps a `TimeZoneButton` that has `useElementQueries` on, and toggles between its short and long
 * form on the width of this element.
 *
 * This measures the element instead of using a CSS container query: the element sizes to its
 * content (it sits in a flex row), and `container-type: inline-size` would collapse it to zero
 * width.
 */
function TimeZoneButtonElementQuery(props: ComponentProps<'div'>) {
  const {className, ref, ...rest} = props
  const [element, setElement] = useState<HTMLDivElement | null>(null)
  const size = useElementSize(element)
  const refs = useMemo(() => composeRefs<HTMLDivElement>(setElement, ref), [ref])
  const long = size !== null && size.content.width >= LONG_FORM_MIN_WIDTH

  return (
    <div
      data-ui="ElementQuery"
      {...rest}
      className={clsx(timeZoneButtonElementQuery, className)}
      data-eq-min={long ? '2' : undefined}
      ref={refs}
    />
  )
}

export default TimeZoneButtonElementQuery
