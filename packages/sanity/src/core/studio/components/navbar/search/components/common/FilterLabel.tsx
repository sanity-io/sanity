import {HStack} from '@astryxdesign/core/HStack'
import * as stylex from '@stylexjs/stylex'
import {type ReactNode} from 'react'

import {TextWithTone} from '../../../../../../components/textWithTone/TextWithTone'
import {useTranslation} from '../../../../../../i18n/hooks/useTranslation'
import {Translate} from '../../../../../../i18n/Translate'
import {type TFunction} from '../../../../../../i18n/types'
import {isRecord} from '../../../../../../util/isRecord'
import {useSearchState} from '../../contexts/search/useSearchState'
import {getOperatorDefinition, type SearchOperatorDefinition} from '../../definitions/operators'
import {type SearchFilter, type SearchFilterValues} from '../../types'
import {FilterTitle} from './FilterTitle'

const styles = stylex.create({
  noShrink: {
    flexShrink: 0,
  },
  shrink: {
    flexShrink: 1,
  },
})

interface FilterLabelProps {
  filter: SearchFilter
  /** A theme text size index (0 to 4). */
  fontSize?: number
  showContent?: boolean
}

interface FilterLabelComponentProps {
  children?: ReactNode
  buttonValueComponent?: SearchOperatorDefinition['buttonValueComponent']
  filter: SearchFilter
  filterValue?: SearchFilter['value']
  fontSize: number
  fullscreen?: boolean
  showContent?: boolean
}

function Field({filter, fontSize, fullscreen}: FilterLabelComponentProps) {
  return (
    <div {...stylex.props(fullscreen ? styles.shrink : styles.noShrink)}>
      <TextWithTone tone="default" size={fontSize} truncate={1} weight="medium">
        <FilterTitle filter={filter} maxLength={fullscreen ? 25 : 40} />
      </TextWithTone>
    </div>
  )
}

function Operator({children, fontSize, showContent}: FilterLabelComponentProps) {
  if (!showContent) return null
  return (
    <div {...stylex.props(styles.noShrink)}>
      <TextWithTone tone="default" size={fontSize} truncate={1} weight="regular">
        {children}
      </TextWithTone>
    </div>
  )
}

function Value({
  buttonValueComponent: ButtonValue,
  children,
  filterValue,
  fontSize,
  showContent,
}: FilterLabelComponentProps) {
  if (!showContent) return null
  return (
    <div {...stylex.props(styles.shrink)}>
      <TextWithTone tone="default" size={fontSize} truncate={1} weight="medium">
        {ButtonValue ? <ButtonValue value={filterValue} /> : children}
      </TextWithTone>
    </div>
  )
}

export function FilterLabel({filter, fontSize = 1, showContent = true}: FilterLabelProps) {
  const {t} = useTranslation()
  const {
    state: {definitions, fullscreen},
  } = useSearchState()

  const operator = getOperatorDefinition(definitions.operators, filter.operatorType)

  const componentProps: FilterLabelComponentProps = {
    buttonValueComponent: operator?.buttonValueComponent,
    filter,
    filterValue: filter.value,
    fontSize,
    fullscreen,
    showContent,
  }

  if (!operator?.descriptionKey) {
    console.warn('Missing `descriptionKey` for operator `%s`', filter.operatorType)
  }

  if (!showContent || !operator?.descriptionKey) {
    return (
      <HStack align="center" gap={1}>
        <Field {...componentProps} />
      </HStack>
    )
  }

  return (
    <HStack align="center" gap={1}>
      <Translate
        t={t}
        i18nKey={operator?.descriptionKey}
        components={{Field, Operator, Value}}
        componentProps={componentProps}
        values={getFilterValues(filter, t)}
      />
    </HStack>
  )
}

function getFilterValues(filter: SearchFilter, t: TFunction): SearchFilterValues {
  const values: SearchFilterValues = {}
  if (typeof filter.value === 'number') {
    values.count = filter.value
  }
  if (isStringOrNumber(filter.value)) {
    values.value = filter.value
  }
  if (typeof filter.value === 'boolean') {
    // Cast boolean into a string value
    values.value = filter.value ? t('search.filter-boolean-true') : t('search.filter-boolean-false')
  }
  if (isRecord(filter.value) && 'from' in filter.value && isStringOrNumber(filter.value.from)) {
    values.from = filter.value.from
  }
  if (isRecord(filter.value) && 'to' in filter.value && isStringOrNumber(filter.value.to)) {
    values.to = filter.value.to
  }
  return values
}

function isStringOrNumber(value: unknown): value is string | number {
  return typeof value === 'string' || typeof value === 'number'
}
