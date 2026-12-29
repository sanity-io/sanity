import {AddCommentIcon} from '@sanity/icons/AddComment'
import {useClickOutsideEvent} from '@sanity/ui'
import {motion, type Variants} from 'motion/react'
import {useRef} from 'react'

import {Button} from '../../../../../ui-components/button/Button'
import {Popover, type PopoverProps} from '../../../../../ui-components/popover/Popover'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {CommentDisabledIcon} from '../../../components/icons/CommentDisabledIcon'
import {commentsLocaleNamespace} from '../../../i18n'
import {motionPopover} from './FloatingButtonPopover.css'

const POPOVER_FALLBACK_PLACEMENTS: PopoverProps['fallbackPlacements'] = ['bottom', 'top']

const VARIANTS: Variants = {
  hidden: {opacity: 0, y: -4},
  visible: {opacity: 1, y: 0},
}

interface FloatingButtonPopoverProps {
  disabled: boolean
  boundaryElement?: HTMLElement | null
  onClick: () => void
  onClickOutside: (e: MouseEvent) => void
  referenceElement: PopoverProps['referenceElement']
}

export function FloatingButtonPopover(props: FloatingButtonPopoverProps) {
  const {boundaryElement, disabled, onClick, onClickOutside, referenceElement} = props
  const buttonRef = useRef<HTMLButtonElement | null>(null)
  const {t} = useTranslation(commentsLocaleNamespace)

  useClickOutsideEvent(onClickOutside, () => [buttonRef.current])

  const disabledText = t('inline-add-comment-button.disabled-overlap-title')
  const enabledText = t('inline-add-comment-button.title')
  const text = disabled ? disabledText : enabledText

  const content = (
    <motion.div animate="visible" initial="hidden" variants={VARIANTS}>
      <Button
        data-testid="inline-comment-button"
        disabled={disabled}
        icon={disabled ? CommentDisabledIcon : AddCommentIcon}
        mode="bleed"
        onClick={onClick}
        ref={buttonRef}
        text={text}
      />
    </motion.div>
  )

  return (
    <Popover
      className={motionPopover}
      content={content}
      contentEditable={false}
      fallbackPlacements={POPOVER_FALLBACK_PLACEMENTS}
      floatingBoundary={boundaryElement}
      open
      padding={1}
      placement="bottom"
      portal
      referenceBoundary={boundaryElement}
      referenceElement={referenceElement}
    />
  )
}
