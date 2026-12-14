import * as stylex from '@stylexjs/stylex'
import {type ReactNode, useCallback, useEffect, useMemo, useState} from 'react'

import {Box, Card, Flex, themeValues} from '../../../../kit'
import {TooltipDelayGroupProvider} from '../../../../ui-components/tooltipDelayGroupProvider/TooltipDelayGroupProvider'
import {type DocumentFieldActionNode} from '../../../config/document/fieldActions/types'
import {FieldPresence} from '../../../presence/FieldPresence'
import {type FormNodePresence} from '../../../presence/types'
import {calcAvatarStackWidth} from '../../../presence/utils'
import {FieldActionMenu} from '../../field/actions/FieldActionMenu'
import {type FieldCommentsProps} from '../../types/fieldProps'
import {floatingCardMarker} from './FormFieldBaseHeader.stylex'

const styles = stylex.create({
  root: {
    // Prevent buttons from taking up extra vertical space
    lineHeight: 1,
    width: '100%',
    // For floating actions menu
    position: 'relative',
  },
  presenceBox: (right: number, hoverRight: number) => ({
    position: 'absolute',
    bottom: 0,
    // If hover is supported, the floating card is hidden by default, so only add space for it when
    // it's visible.
    right: {'default': right, '@media (hover: hover)': hoverRight},
  }),
  contentBox: (maxWidth: string) => ({
    maxWidth,
    minWidth: '75%',
  }),
  slotBox: (right: number) => ({
    position: 'absolute',
    bottom: 0,
    right,
  }),
  floatingCard: {
    alignItems: 'center',
    bottom: 0,
    position: 'absolute',
    right: 0,
    transitionProperty: 'opacity',
    transitionDuration: '150ms',
    transitionTimingFunction: 'ease',
    lineHeight: 1,
    // If hover is supported, we hide the floating card by default and only show it when it has
    // focus within (ie when field actions are focused), or when the field is hovered or focused.
    opacity: {
      'default': null,
      '@media (hover: hover)': {'default': 0, ':focus-within': 1},
    },
    pointerEvents: {
      'default': null,
      '@media (hover: hover)': {'default': 'none', ':focus-within': 'auto'},
    },
    width: {
      'default': null,
      '@media (hover: hover)': {'default': null, ':focus-within': 'max-content'},
    },
  },
  // Since the field actions always will be present in the DOM (to make them focusable) they
  // always affect the width of the floating card, even when they are not visible. Therefore, the
  // background of the floating card is removed when the field actions are not visible.
  floatingCardActionsHidden: {
    backgroundColor: {
      'default': null,
      '@media (hover: hover)': {'default': 'transparent', ':focus-within': 'var(--card-bg-color)'},
    },
  },
  floatingCardVisible: {
    opacity: 1,
    pointerEvents: 'auto',
    width: 'max-content',
  },
  actionsFlex: {
    gap: 'inherit',
    transitionProperty: 'opacity',
    transitionDuration: '150ms',
    transitionTimingFunction: 'ease',
    opacity: {
      'default': null,
      '@media (hover: hover)': {
        default: 0,
        [stylex.when.ancestor(':focus-within', floatingCardMarker)]: 1,
      },
    },
    pointerEvents: {
      'default': null,
      '@media (hover: hover)': {
        default: null,
        [stylex.when.ancestor(':focus-within', floatingCardMarker)]: 'auto',
      },
    },
    width: {
      'default': null,
      '@media (hover: hover)': {
        default: null,
        [stylex.when.ancestor(':focus-within', floatingCardMarker)]: 'max-content',
      },
    },
  },
  actionsFlexVisible: {
    opacity: 1,
    pointerEvents: 'auto',
    width: 'max-content',
  },
})

const MAX_AVATARS = 4
const SPACE_1 = themeValues.space[1]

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
      <Box
        {...stylex.props(
          styles.slotBox(showFieldActions ? floatingCardWidth + SPACE_1 : floatingCardWidth),
        )}
        ref={setSlotElement}
      >
        {slot}
      </Box>
    )
  }, [floatingCardWidth, showFieldActions, slot])

  return (
    <Flex alignItems="flex-end" justifyContent="space-between" xstyle={styles.root}>
      <Box
        {...stylex.props(
          styles.contentBox(`calc(100% - ${calcAvatarStackWidth(MAX_AVATARS) + SPACE_1}px)`),
        )}
        data-ui="fieldHeaderContentBox"
        flexBasis="0%"
        flexGrow={1}
        paddingY={2}
      >
        {content}
      </Box>

      {presence && presence.length > 0 && (
        <Box
          {...stylex.props(
            styles.presenceBox(
              slotWidth + floatingCardWidth + SPACE_1,
              slotWidth + (shouldShowFloatingCard ? floatingCardWidth : 0) + SPACE_1,
            ),
          )}
          data-ui="PresenceBox"
          flexBasis="auto"
          flexGrow={0}
          flexShrink={0}
        >
          <FieldPresence
            maxAvatars={MAX_AVATARS}
            presence={presence}
            // The box above moves (see `Root`) whenever these change; the overlay must re-measure
            layoutKey={`${shouldShowFloatingCard}:${floatingCardWidth}:${slotWidth}`}
          />
        </Box>
      )}

      {slotEl}

      {(hasCommentsButtonOrActions || hasComments) && (
        <TooltipDelayGroupProvider>
          <Card
            className={stylex.props(floatingCardMarker).className}
            data-actions-visible={showFieldActions ? 'true' : 'false'}
            data-has-actions={hasActions ? 'true' : 'false'}
            data-has-comments={hasComments ? 'true' : 'false'}
            data-visible={shouldShowFloatingCard ? 'true' : 'false'}
            display="flex"
            onBlurCapture={handleBlurCapture}
            onFocusCapture={handleFocusCapture}
            ref={setFloatingCardElement}
            sizing="border"
            xstyle={[
              styles.floatingCard,
              !showFieldActions && styles.floatingCardActionsHidden,
              shouldShowFloatingCard && styles.floatingCardVisible,
            ]}
          >
            {hasActions && (
              <Flex
                alignItems="center"
                data-ui="FieldActionsFlex"
                data-testid={inputId ? `field-actions-menu-${inputId}` : `field-actions-menu`}
                xstyle={[styles.actionsFlex, showFieldActions && styles.actionsFlexVisible]}
              >
                <FieldActionMenu nodes={actions} onMenuOpenChange={setMenuOpen} />
              </Flex>
            )}

            {commentButton}
          </Card>
        </TooltipDelayGroupProvider>
      )}
    </Flex>
  )
}
