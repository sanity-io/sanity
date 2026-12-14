import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {CloseIcon} from '@sanity/icons/Close'
import * as stylex from '@stylexjs/stylex'
import {type KeyboardEvent, useCallback, useRef, useState} from 'react'

import {
  selectableStyle,
  selectableVars,
} from '../../../../../../../../ui-components/_shared/selectable'
import {spacePx} from '../../../../../../../../ui-components/_shared/space'
import {Button} from '../../../../../../../../ui-components/button/Button'
import {Popover} from '../../../../../../../../ui-components/popover/Popover'
import {StudioCard, useClickOutsideEvent} from '../../../../../../../astryx'
import {useTranslation} from '../../../../../../../i18n/hooks/useTranslation'
import {POPOVER_RADIUS, POPOVER_VERTICAL_MARGIN} from '../../../constants'
import {useSearchState} from '../../../contexts/search/useSearchState'
import {type SearchFilter} from '../../../types'
import {getFilterKey, validateFilter} from '../../../utils/filterUtils'
import {FilterLabel} from '../../common/FilterLabel'
import {FilterPopoverWrapper} from '../common/FilterPopoverWrapper'
import {FilterPopoverContent} from './FilterPopoverContent'

interface FilterButtonProps {
  filter: SearchFilter
  initialOpen?: boolean
}

const styles = stylex.create({
  container: {
    alignItems: 'center',
    display: 'inline-flex',
    maxWidth: '100%',
    position: 'relative',
  },
  card: {
    display: 'flex',
    maxWidth: '100%',
    minWidth: 0,
  },
  closeCard: {
    display: 'flex',
    position: 'absolute',
    right: 0,
  },
  closeButton: {
    borderRadius: `0 ${primitives['--sanity-radius-2']} ${primitives['--sanity-radius-2']} 0`,
  },
  label: {
    appearance: 'none',
    borderRadius: primitives['--sanity-radius-2'],
    borderStyle: 'none',
    boxSizing: 'border-box',
    cursor: 'default',
    display: 'flex',
    font: 'inherit',
    margin: 0,
    minWidth: 0,
    outlineColor: semantic['--sanity-color-focus-ring'],
    outlineOffset: '-2px',
    outlineStyle: {
      'default': 'none',
      ':focus-visible': 'solid',
    },
    outlineWidth: semantic['--sanity-focus-ring-width'],
    textAlign: 'start',
    width: '100%',
  },
  paddingLeft: (value: string) => ({paddingLeft: value}),
  paddingRight: (value: string) => ({paddingRight: value}),
  paddingY: (value: string) => ({paddingBlock: value}),
})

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

  const labelProps = stylex.props(
    selectableStyle,
    styles.label,
    styles.paddingLeft(spacePx(fullscreen ? 3 : 2)),
    styles.paddingRight(spacePx(fullscreen ? 3 : 5)),
    styles.paddingY(spacePx(fullscreen ? 3 : 2)),
  )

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
        // A closed popover stays mounted, and its focus lock would keep the focus from the search
        open ? (
          <FilterPopoverWrapper anchorElement={buttonElement} onClose={handleClose}>
            <FilterPopoverContent filter={filter} />
          </FilterPopoverWrapper>
        ) : null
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
        <StudioCard
          focusRing
          radius={2}
          tone={isValid ? 'primary' : 'transparent'}
          xstyle={styles.card}
        >
          <button
            {...labelProps}
            onClick={handleOpen}
            onKeyDown={handleKeyDown}
            ref={setButtonElement}
            style={{...labelProps.style, ...selectableVars('bleed', 'default')}}
            type="button"
          >
            <FilterLabel filter={filter} showContent={isValid} />
          </button>
        </StudioCard>

        {!fullscreen && (
          <StudioCard
            focusRing
            radius={2}
            tone={isValid ? 'primary' : 'transparent'}
            xstyle={styles.closeCard}
          >
            <Button
              aria-label={t('search.action.remove-filter-aria-label')}
              icon={CloseIcon}
              mode="bleed"
              onClick={handleRemove}
              onKeyDown={handleKeyDown}
              tooltipProps={null}
              {...stylex.props(styles.closeButton)}
            />
          </StudioCard>
        )}
      </div>
    </Popover>
  )
}
