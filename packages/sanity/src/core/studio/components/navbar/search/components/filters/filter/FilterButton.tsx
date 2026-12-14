import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import {CloseIcon} from '@sanity/icons/Close'
import * as stylex from '@stylexjs/stylex'
import {type KeyboardEvent, useCallback, useRef, useState} from 'react'

import {Button, Card, useClickOutsideEvent} from '../../../../../../../../kit'
import {Popover} from '../../../../../../../../ui-components/popover/Popover'
import {useTranslation} from '../../../../../../../i18n/hooks/useTranslation'
import {POPOVER_RADIUS, POPOVER_VERTICAL_MARGIN} from '../../../constants'
import {useSearchState} from '../../../contexts/search/useSearchState'
import {type SearchFilter} from '../../../types'
import {getFilterKey, validateFilter} from '../../../utils/filterUtils'
import {FilterLabel} from '../../common/FilterLabel'
import {FilterPopoverWrapper} from '../common/FilterPopoverWrapper'
import {FilterPopoverContent} from './FilterPopoverContent'

const styles = stylex.create({
  container: {
    alignItems: 'center',
    display: 'inline-flex',
    maxWidth: '100%',
    position: 'relative',
  },
  closeCard: {
    position: 'absolute',
    right: 0,
  },
  // v4's icon button is 25px wide: the kit's icon box is wider, which would cover the label
  closeButton: {
    alignItems: 'center',
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: primitives['--sanity-radius-2'],
    borderTopLeftRadius: 0,
    borderTopRightRadius: primitives['--sanity-radius-2'],
    display: 'flex',
    height: 25,
    justifyContent: 'center',
    width: 25,
  },
})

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

  const tone = isValid ? 'primary' : 'default'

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
      <div {...stylex.props(styles.container)}>
        <Card
          __unstable_focusRing
          display="flex"
          radius={2}
          tone={isValid ? 'primary' : 'transparent'}
        >
          <Button
            mode="bleed"
            onClick={handleOpen}
            onKeyDown={handleKeyDown}
            paddingLeft={fullscreen ? 3 : 2}
            paddingRight={fullscreen ? 3 : 5}
            paddingY={fullscreen ? 3 : 2}
            ref={setButtonElement}
            tone={tone}
            width="fill"
          >
            <FilterLabel filter={filter} showContent={isValid} />
          </Button>
        </Card>

        {!fullscreen && (
          <Card
            __unstable_focusRing
            display="flex"
            radius={2}
            tone={isValid ? 'primary' : 'transparent'}
            xstyle={styles.closeCard}
          >
            <Button
              aria-label={t('search.action.remove-filter-aria-label')}
              fontSize={1}
              icon={CloseIcon}
              mode="bleed"
              onClick={handleRemove}
              onKeyDown={handleKeyDown}
              padding={0}
              radius={2}
              tone={tone}
              xstyle={styles.closeButton}
            />
          </Card>
        )}
      </div>
    </Popover>
  )
}
