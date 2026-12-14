import * as stylex from '@stylexjs/stylex'

import {ElementQuery, type ElementQueryProps, sx} from '../../../../kit'

/**
 * Marks the element whose width `TimeZoneButton` reads (`useElementQueries`) to tell its small and
 * large button apart.
 */
function TimeZoneButtonElementQuery(props: ElementQueryProps) {
  const {className, style, ...rest} = props
  return <ElementQuery {...rest} {...sx([stylex.defaultMarker()], className, style)} />
}

export default TimeZoneButtonElementQuery
