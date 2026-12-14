import {Selector} from '@astryxdesign/core/Selector'
import {useCallback, useMemo} from 'react'

import {useTranslation} from '../../../../../../../../../i18n/hooks/useTranslation'
import {useSearchState} from '../../../../../contexts/search/useSearchState'
import {type OperatorInputComponentProps} from '../../../../../definitions/operators/operatorTypes'

export function SearchFilterBooleanInput({onChange, value}: OperatorInputComponentProps<boolean>) {
  const {
    state: {fullscreen},
  } = useSearchState()
  const {t} = useTranslation()

  const options = useMemo(
    () => [
      {value: 'true', label: t('search.filter-boolean-true')},
      {value: 'false', label: t('search.filter-boolean-false')},
    ],
    [t],
  )

  const handleChange = useCallback(
    (nextValue: string | null) => {
      onChange(nextValue === 'true')
    },
    [onChange],
  )

  return (
    <Selector
      isLabelHidden
      label={t('search.filter-string-value-placeholder')}
      onChange={handleChange}
      options={options}
      size={fullscreen ? 'lg' : 'md'}
      value={String(value ?? true)}
    />
  )
}
