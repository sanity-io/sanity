import {TextInput} from '@astryxdesign/core/TextInput'
import {useCallback} from 'react'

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

  const handleChange = useCallback((nextValue: string) => onChange(nextValue || null), [onChange])

  return (
    <TextInput
      isLabelHidden
      label={t('search.filter-string-value-placeholder')}
      onChange={handleChange}
      placeholder={t('search.filter-string-value-placeholder')}
      size={fullscreen ? 'lg' : 'md'}
      value={String(value || '')}
    />
  )
}
