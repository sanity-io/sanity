import {useDateTimeFormat, type UseDateTimeFormatOptions} from '../../hooks/useDateTimeFormat'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {webmcpLocaleNamespace} from '../i18n'
import {type ConfirmationRequest} from '../types'

const DAY: UseDateTimeFormatOptions = {
  weekday: 'short',
  year: 'numeric',
  month: 'long',
  day: 'numeric',
}
/** A `date` is a calendar day. In another time zone it could show as the day before. */
const DATE_FORMAT: UseDateTimeFormatOptions = {...DAY, timeZone: 'UTC'}
/** In the user's own time zone. */
const DATETIME_FORMAT: UseDateTimeFormatOptions = {
  ...DAY,
  hour: 'numeric',
  minute: '2-digit',
  timeZoneName: 'short',
}

type ConfirmationValueProps = Pick<ConfirmationRequest['input'][number], 'type' | 'value'>

/**
 * An input value as plain text: links and markup in it stay text.
 *
 * @internal
 */
export const ConfirmationValue = ({type, value}: ConfirmationValueProps) => {
  const {t} = useTranslation(webmcpLocaleNamespace)
  const dateFormat = useDateTimeFormat(DATE_FORMAT)
  const datetimeFormat = useDateTimeFormat(DATETIME_FORMAT)

  if (value === '') return t('confirmation.value-empty')
  if (type === 'boolean') return value ? t('confirmation.value-yes') : t('confirmation.value-no')
  if (type === 'date') return dateFormat.format(new Date(String(value)))
  if (type === 'datetime') return datetimeFormat.format(new Date(String(value)))
  return String(value)
}
