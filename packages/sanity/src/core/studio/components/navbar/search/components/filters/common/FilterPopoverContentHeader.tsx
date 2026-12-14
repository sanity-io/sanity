import {HStack} from '@astryxdesign/core/HStack'
import {SearchIcon} from '@sanity/icons/Search'
import * as stylex from '@stylexjs/stylex'
import {type RefAttributes} from 'react'

import {StudioCard} from '../../../../../../../astryx'
import {useTranslation} from '../../../../../../../i18n/hooks/useTranslation'
import {useSearchState} from '../../../contexts/search/useSearchState'
import {CustomTextInput} from '../../common/CustomTextInput'

const styles = stylex.create({
  root: {
    flexShrink: 0,
  },
})

interface FilterPopoverContentHeaderProps {
  ariaInputLabel: string
  onChange: (value: string) => void
  typeFilter: string
}

export function FilterPopoverContentHeader({
  ref,
  ariaInputLabel,
  onChange,
  typeFilter,
}: FilterPopoverContentHeaderProps & RefAttributes<HTMLInputElement>) {
  const {
    state: {fullscreen},
  } = useSearchState()
  const {t} = useTranslation()

  return (
    <StudioCard borderBottom xstyle={styles.root}>
      <HStack align="center" padding={1}>
        <CustomTextInput
          autoComplete="off"
          hasClear={!!typeFilter}
          hasSpellCheck={false}
          isLabelHidden
          label={ariaInputLabel}
          onChange={onChange}
          placeholder={t('search.filter-placeholder')}
          ref={ref}
          size={fullscreen ? 'lg' : 'sm'}
          startIcon={SearchIcon}
          value={typeFilter}
        />
      </HStack>
    </StudioCard>
  )
}
