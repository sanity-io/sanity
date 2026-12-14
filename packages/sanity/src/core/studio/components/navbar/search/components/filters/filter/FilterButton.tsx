import {CloseIcon} from '@sanity/icons/Close'
import {Flex} from '@sanity/ui'
import {type KeyboardEvent, useCallback, useRef, useState} from 'react'

import {Button} from '../../../../../../../../ui-components/button/Button'
import {useClickOutsideEvent} from '../../../../../../../../ui-components/hooks/useClickOutsideEvent'
import {Popover} from '../../../../../../../../ui-components/popover/Popover'
import {SelectableCard} from '../../../../../../../../ui-components/selectableCard/SelectableCard'
import {toneProps} from '../../../../../../../../ui-components/tones/tones'
import {useTranslation} from '../../../../../../../i18n/hooks/useTranslation'
import {POPOVER_RADIUS, POPOVER_VERTICAL_MARGIN} from '../../../constants'
import {useSearchState} from '../../../contexts/search/useSearchState'
import {type SearchFilter} from '../../../types'
import {getFilterKey, validateFilter} from '../../../utils/filterUtils'
import {FilterLabel} from '../../common/FilterLabel'
import {FilterPopoverWrapper} from '../common/FilterPopoverWrapper'
import {closeButton, labelButton} from './FilterButton.css'
import {FilterPopoverContent} from './FilterPopoverContent'

interface FilterButtonProps {
  filter: SearchFilter
  initialOpen?: boolean
}

export function FilterButton({filter, initialOpen}: FilterButtonProps) {
  const [open, setOpen] = useState(initialOpen)
  const [buttonElement, setButtonElement] = useState<HTMLElement | null>(null)
  const popoverRef = useRef<HTMLDivElement | null>(null)

  const {
    dispatch,
    state: {definitions, fullscreen},
  } = useSearchState()

  const {t} = useTranslation()

  const handleClose = useCallback(() => setOpen(false), [])
  const handleOpen = useCallback(() => setOpen(true), [])
  const handleRemove = useCallback(
    () =>
      dispatch({
        filterKey: getFilterKey(filter),
        type: 'TERMS_FILTERS_REMOVE',
      }),
    [dispatch, filter],
  )
  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLButtonElement>) => {
      if (['Backspace', 'Delete'].includes(event.key)) {
        handleRemove()
      }
    },
    [handleRemove],
  )

  useClickOutsideEvent(handleClose, () => [buttonElement, popoverRef.current])

  const isValid = validateFilter({
    fieldDefinitions: definitions.fields,
    filter,
    filterDefinitions: definitions.filters,
    operatorDefinitions: definitions.operators,
  })

  return (
    <Popover
      __unstable_margins={[POPOVER_VERTICAL_MARGIN, 0, 0, 0]}
      content={
        <FilterPopoverWrapper anchorElement={buttonElement} onClose={handleClose}>
          <FilterPopoverContent filter={filter} />
        </FilterPopoverWrapper>
      }
      constrainSize
      open={open}
      overflow="auto"
      placement="bottom-start"
      portal
      radius={POPOVER_RADIUS}
      ref={popoverRef}
    >
      <Flex alignItems="center" display="inline-flex" maxWidth="100%" position="relative">
        <SelectableCard
          __unstable_focusRing
          className={labelButton}
          display="flex"
          onClick={handleOpen}
          onKeyDown={handleKeyDown}
          paddingLeft={fullscreen ? 3 : 2}
          paddingRight={fullscreen ? 3 : 5}
          paddingY={fullscreen ? 3 : 2}
          radius={2}
          ref={setButtonElement}
          tone={isValid ? 'primary' : 'transparent'}
          width="100%"
        >
          <FilterLabel filter={filter} showContent={isValid} />
        </SelectableCard>

        {!fullscreen && (
          <Flex
            position="absolute"
            radius={2}
            right={0}
            {...toneProps(isValid ? 'primary' : 'transparent')}
          >
            <Button
              aria-label={t('search.action.remove-filter-aria-label')}
              className={closeButton}
              icon={CloseIcon}
              mode="bleed"
              onClick={handleRemove}
              onKeyDown={handleKeyDown}
              tooltipProps={null}
            />
          </Flex>
        )}
      </Flex>
    </Popover>
  )
}
