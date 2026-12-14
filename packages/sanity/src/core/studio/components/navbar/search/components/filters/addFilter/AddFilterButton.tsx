import {AddIcon} from '@sanity/icons/Add'
import {useCallback, useRef, useState} from 'react'

import {Button} from '../../../../../../../../ui-components/button/Button'
import {Popover} from '../../../../../../../../ui-components/popover/Popover'
import {useClickOutsideEvent} from '../../../../../../../astryx'
import {useTranslation} from '../../../../../../../i18n/hooks/useTranslation'
import {POPOVER_RADIUS, POPOVER_VERTICAL_MARGIN} from '../../../constants'
import {useSearchState} from '../../../contexts/search/useSearchState'
import {FilterPopoverWrapper} from '../common/FilterPopoverWrapper'
import {AddFilterPopoverContent} from './AddFilterPopoverContent'

export function AddFilterButton() {
  const [open, setOpen] = useState(false)
  const [buttonElement, setButtonElement] = useState<HTMLElement | null>(null)
  const popoverRef = useRef<HTMLDivElement | null>(null)
  const {t} = useTranslation()

  const {
    state: {fullscreen},
  } = useSearchState()

  const handleClose = useCallback(() => setOpen(false), [])
  const handleOpen = useCallback(() => setOpen(true), [])

  useClickOutsideEvent(handleClose, () => [buttonElement, popoverRef.current])

  return (
    <Popover
      __unstable_margins={[POPOVER_VERTICAL_MARGIN, 0, 0, 0]}
      content={
        // A closed popover stays mounted, and its focus lock would keep the focus from the search
        open ? (
          <FilterPopoverWrapper anchorElement={buttonElement} onClose={handleClose}>
            <AddFilterPopoverContent onClose={handleClose} />
          </FilterPopoverWrapper>
        ) : null
      }
      open={open}
      placement="bottom-start"
      radius={POPOVER_RADIUS}
      ref={popoverRef}
      portal
    >
      <Button
        icon={AddIcon}
        mode="bleed"
        onClick={handleOpen}
        size={fullscreen ? 'large' : 'default'}
        ref={setButtonElement}
        selected={open}
        text={t('search.action.add-filter')}
      />
    </Popover>
  )
}
