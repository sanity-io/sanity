import {SearchIcon} from '@sanity/icons/Search'
import {Flex, Box} from '@sanity/ui'
import {type ChangeEvent, type RefAttributes} from 'react'

import {useTranslation} from '../../../../../../../i18n/hooks/useTranslation'
import {useSearchState} from '../../../contexts/search/useSearchState'
import {CustomTextInput} from '../../common/CustomTextInput'
import {searchHeaderContentFlex} from './FilterPopoverContentHeader.css'

interface FilterPopoverContentHeaderProps {
  ariaInputLabel: string
  onChange: (e: ChangeEvent<HTMLInputElement>) => void
  onClear: () => void
  typeFilter: string
}

export function FilterPopoverContentHeader({
  ref,
  ariaInputLabel,
  onChange,
  onClear,
  typeFilter,
}: FilterPopoverContentHeaderProps & RefAttributes<HTMLInputElement>) {
  const {
    state: {fullscreen},
  } = useSearchState()
  const {t} = useTranslation()

  return (
    <Box borderBottom flexShrink={0}>
      <Flex
        alignItems="center"
        className={searchHeaderContentFlex}
        flexBasis="0%"
        flexGrow={1}
        padding={1}
      >
        <CustomTextInput
          $smallClearButton
          aria-label={ariaInputLabel}
          autoComplete="off"
          border={false}
          clearButton={!!typeFilter}
          density={fullscreen ? 'loose' : undefined}
          icon={SearchIcon}
          onChange={onChange}
          onClear={onClear}
          placeholder={t('search.filter-placeholder')}
          ref={ref}
          spellCheck={false}
          value={typeFilter}
        />
      </Flex>
    </Box>
  )
}
