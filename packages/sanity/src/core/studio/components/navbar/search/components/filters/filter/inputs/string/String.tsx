import {type ChangeEvent, useCallback} from 'react'

import {TextInput} from '../../../../../../../../../../ui-components/textInput/TextInput'
import {useTranslation} from '../../../../../../../../../i18n/hooks/useTranslation'
import {useSearchState} from '../../../../../contexts/search/useSearchState'
import {type OperatorInputComponentProps} from '../../../../../definitions/operators/operatorTypes'

export function SearchFilterStringInput({
  onChange,
  value,
}: OperatorInputComponentProps<number | string>) {
  const {
    state: {fullscreen},
  } = useSearchState()
  const {t} = useTranslation()

  const handleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => onChange(event.currentTarget.value || null),
    [onChange],
  )

  return (
    <TextInput
      density={fullscreen ? 'loose' : undefined}
      onChange={handleChange}
      placeholder={t('search.filter-string-value-placeholder')}
      value={value || ''}
    />
  )
}
