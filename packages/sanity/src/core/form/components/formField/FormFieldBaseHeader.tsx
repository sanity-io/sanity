import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type CSSProperties, type ReactNode, useCallback, useEffect, useMemo, useState} from 'react'

import {TooltipDelayGroupProvider} from '../../../../ui-components/tooltipDelayGroupProvider/TooltipDelayGroupProvider'
import {StudioCard} from '../../../astryx'
import {type DocumentFieldActionNode} from '../../../config/document/fieldActions/types'
import {FieldPresence} from '../../../presence/FieldPresence'
import {type FormNodePresence} from '../../../presence/types'
import {calcAvatarStackWidth} from '../../../presence/utils'
import {FieldActionMenu} from '../../field/actions/FieldActionMenu'
import {type FieldCommentsProps} from '../../types/fieldProps'

const styles = stylex.create({
  root: {
    alignItems: 'flex-end',
    display: 'flex',
    justifyContent: 'space-between',
    // Prevent buttons from taking up extra vertical space
    lineHeight: 1,
    // For floating actions menu
    position: 'relative',
    width: '100%',
  },
  presenceBox: {
    bottom: 0,
    flexBasis: 'auto',
    flexGrow: 0,
    flexShrink: 0,
    position: 'absolute',
    right: {
      'default': 'var(--field-header-presence-right)',
      // If hover is supported, the floating card is hidden by default, so only add space for it
      // when it's visible.
      '@media (hover: hover)': 'var(--field-header-presence-right-hover)',
    },
  },
  contentBox: (maxWidth: string) => ({
    flexBasis: '0%',
    flexGrow: 1,
    maxWidth,
    minWidth: '75%',
    paddingBlock: primitives['--sanity-space-2'],
  }),
  slotBox: (right: string) => ({
    bottom: 0,
    position: 'absolute',
    right,
  }),
  floatingCard: {
    'alignItems': 'center',
    'bottom': 0,
    'display': 'flex',
    'lineHeight': 1,
    'position': 'absolute',
    'right': 0,
    'transition': 'opacity 150ms ease',
    // If hover is supported, the floating card is hidden by default and only shown when it has
    // focus within, or when the field is hovered or focused (see `floatingCardVisible`).
    'opacity': {'default': null, '@media (hover: hover)': {'default': 0, ':focus-within': 1}},
    'pointerEvents': {
      'default': null,
      '@media (hover: hover)': {'default': 'none', ':focus-within': 'auto'},
    },
    'width': {
      'default': null,
      '@media (hover: hover)': {'default': null, ':focus-within': 'max-content'},
    },
    '--field-header-actions-opacity': {
      'default': null,
      '@media (hover: hover)': {'default': 0, ':focus-within': 1},
    },
    '--field-header-actions-width': {
      'default': null,
      '@media (hover: hover)': {'default': 'auto', ':focus-within': 'max-content'},
    },
  },
  // The field actions are always in the DOM (to make them focusable) so they always affect the
  // width of the floating card, even when they are not visible. Therefore, the background of the
  // card is removed while the actions are not visible.
  floatingCardActionsHidden: {
    backgroundColor: {
      'default': null,
      '@media (hover: hover)': {
        'default': 'transparent',
        ':focus-within': `var(--card-bg-color, ${semantic['--sanity-color-surface-default-bg']})`,
      },
    },
  },
  floatingCardVisible: {
    opacity: 1,
    pointerEvents: 'auto',
    width: 'max-content',
  },
  actionsFlex: {
    alignItems: 'center',
    display: 'flex',
    opacity: 'var(--field-header-actions-opacity, 1)',
    transition: 'opacity 150ms ease',
    width: 'var(--field-header-actions-width, auto)',
  },
  actionsFlexVisible: {
    opacity: 1,
    pointerEvents: 'auto',
    width: 'max-content',
  },
})

const MAX_AVATARS = 4

interface FormFieldBaseHeaderProps {
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  __internal_comments?: FieldCommentsProps // DO NOT USE
  __internal_slot?: ReactNode // ONLY USED BY AI ASSIST PLUGIN
  actions?: DocumentFieldActionNode[]
  content: ReactNode
  fieldFocused: boolean
  inputId?: string
  fieldHovered: boolean
  presence?: FormNodePresence[]
}

export function FormFieldBaseHeader(props: FormFieldBaseHeaderProps) {
  const {
    __internal_comments: comments,
    __internal_slot: slot,
    actions,
    content,
    fieldFocused,
    fieldHovered,
    presence,
    inputId,
  } = props
  const [focused, setFocused] = useState<boolean>(false)
  // State for if an actions menu is open
  const [menuOpen, setMenuOpen] = useState<boolean>(false)

  // States for floating card element and its width
  const [floatingCardElement, setFloatingCardElement] = useState<HTMLDivElement | null>(null)
  const [floatingCardWidth, setFloatingCardWidth] = useState<number>(0)

  // States for slot element and its width
  const [slotElement, setSlotElement] = useState<HTMLDivElement | null>(null)
  const [slotWidth, setSlotWidth] = useState<number>(0)

  // Extract comment related data with default values
  const {
    hasComments = false,
    button: commentButton = null,
    isAddingComment = false,
  } = comments || {}
  // Determine if actions exist and if field actions should be shown
  const hasActions = actions && actions.length > 0
  const showFieldActions = fieldFocused || fieldHovered || menuOpen || isAddingComment

  // Determine if there's a comment button or actions to show.
  // We check for `comments.button` since that's the visual element that should be
  // used for comments. If no button is provided, we don't have anything to show for comments.
  const hasCommentsButtonOrActions = comments?.button || hasActions

  // Determine if floating card with actions should be shown
  const shouldShowFloatingCard = focused || showFieldActions || hasComments

  const handleSetFloatingCardElementWidth = useCallback(() => {
    if (floatingCardElement) {
      const {width} = floatingCardElement.getBoundingClientRect()
      setFloatingCardWidth(width || 0)
    }
  }, [floatingCardElement])

  // When a focus or blur event occurs on the floating card, we need to recalculate its width.
  // This is because presence should be positioned relative to the floating card.
  // We need this because we don't conditionally render the floating card and rely on CSS to
  // show/hide it, and therefore the width calculation won't be triggered when the card is shown or hidden.
  const handleFocusCapture = useCallback(() => {
    handleSetFloatingCardElementWidth()
    setFocused(true)
  }, [handleSetFloatingCardElementWidth])

  const handleBlurCapture = useCallback(() => {
    handleSetFloatingCardElementWidth()
    setFocused(false)
  }, [handleSetFloatingCardElementWidth])

  // Calculate floating card's width
  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect -- pre-existing violation, to be fixed in a follow-up
    handleSetFloatingCardElementWidth()
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- pre-existing violation, to be fixed in a follow-up
  }, [handleSetFloatingCardElementWidth, showFieldActions])

  // Calculate slot element's width
  useEffect(() => {
    if (slotElement) {
      const {width} = slotElement.getBoundingClientRect()
      // oxlint-disable-next-line react/set-state-in-effect -- pre-existing violation, to be fixed in a follow-up
      setSlotWidth(width || 0)
    }
  }, [slotElement])

  // Construct the slot element if slot is provided
  const slotEl = useMemo(() => {
    if (!slot) return null

    return (
      <div
        {...stylex.props(
          styles.slotBox(
            showFieldActions
              ? `calc(${floatingCardWidth}px + ${primitives['--sanity-space-1']})`
              : `${floatingCardWidth}px`,
          ),
        )}
        ref={setSlotElement}
      >
        {slot}
      </div>
    )
  }, [floatingCardWidth, showFieldActions, slot])

  const presenceStyle = {
    '--field-header-presence-right': `calc(${slotWidth + floatingCardWidth}px + ${primitives['--sanity-space-1']})`,
    '--field-header-presence-right-hover': `calc(${
      slotWidth + (shouldShowFloatingCard ? floatingCardWidth : 0)
    }px + ${primitives['--sanity-space-1']})`,
  } as CSSProperties

  return (
    <div {...stylex.props(styles.root)} style={presenceStyle}>
      <div
        {...stylex.props(
          styles.contentBox(
            `calc(100% - ${calcAvatarStackWidth(MAX_AVATARS)}px - ${primitives['--sanity-space-1']})`,
          ),
        )}
        data-ui="fieldHeaderContentBox"
      >
        {content}
      </div>

      {presence && presence.length > 0 && (
        <div {...stylex.props(styles.presenceBox)} data-ui="PresenceBox">
          <FieldPresence
            maxAvatars={MAX_AVATARS}
            presence={presence}
            // The box above moves (see `root`) whenever these change; the overlay must re-measure
            layoutKey={`${shouldShowFloatingCard}:${floatingCardWidth}:${slotWidth}`}
          />
        </div>
      )}

      {slotEl}

      {(hasCommentsButtonOrActions || hasComments) && (
        <TooltipDelayGroupProvider>
          <StudioCard
            data-actions-visible={showFieldActions ? 'true' : 'false'}
            data-has-actions={hasActions ? 'true' : 'false'}
            data-has-comments={hasComments ? 'true' : 'false'}
            data-visible={shouldShowFloatingCard ? 'true' : 'false'}
            onBlurCapture={handleBlurCapture}
            onFocusCapture={handleFocusCapture}
            ref={setFloatingCardElement}
            xstyle={[
              styles.floatingCard,
              !showFieldActions && styles.floatingCardActionsHidden,
              shouldShowFloatingCard && styles.floatingCardVisible,
            ]}
          >
            {hasActions && (
              <div
                {...stylex.props(styles.actionsFlex, showFieldActions && styles.actionsFlexVisible)}
                data-ui="FieldActionsFlex"
                data-testid={inputId ? `field-actions-menu-${inputId}` : `field-actions-menu`}
              >
                <FieldActionMenu nodes={actions} onMenuOpenChange={setMenuOpen} />
              </div>
            )}

            {commentButton}
          </StudioCard>
        </TooltipDelayGroupProvider>
      )}
    </div>
  )
}
