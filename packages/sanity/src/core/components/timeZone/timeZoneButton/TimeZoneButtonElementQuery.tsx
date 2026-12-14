import {clsx} from 'clsx'

import {ElementQuery, type ElementQueryProps} from '../../../../ui-kit'
import {timeZoneButtonElementQuery} from './TimeZoneButtonElementQuery.css'

function TimeZoneButtonElementQuery(props: ElementQueryProps) {
  const {className, ...rest} = props

  return <ElementQuery {...rest} className={clsx(timeZoneButtonElementQuery, className)} />
}

export default TimeZoneButtonElementQuery
