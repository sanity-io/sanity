import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ComponentType, type ElementType, type ReactNode} from 'react'
import {useWorkspace} from 'sanity'

import {StudioCard, type StudioCardTone} from '../../../../../core/astryx'
import {Button, type ButtonProps} from '../../../../../ui-components/button/Button'
import {textStyles} from '../../textStyles'

interface BannerProps {
  action?: {
    as?: ElementType | keyof React.JSX.IntrinsicElements
    icon?: ComponentType
    onClick?: () => void
    text: string
    tone?: ButtonProps['tone']
    disabled?: boolean
    mode?: ButtonProps['mode']
  }
  /** Several controls in the action column, for a banner with more than one action. Use instead of `action`. */
  actions?: ReactNode
  content: ReactNode
  /**
   * Let an inline name chip in the sentence truncate inside the banner instead of widening it
   * (the variant banners, whose chips truncate). Only applies with Variants on.
   */
  truncateChips?: boolean
  icon?: ComponentType
  tone?: StudioCardTone
  paddingY?: number
}

/** The narrowest the text gets before the actions move under it */
const TEXT_MIN_WIDTH = '280px'
/** The widest the text gets, so lines stay readable in a wide pane */
const TEXT_MAX_WIDTH = '720px'

const styles = stylex.create({
  // The banner's actions wrap under the text with this much between them and it
  row: {
    columnGap: primitives['--sanity-space-4'],
  },
  text: {
    flexBasis: TEXT_MIN_WIDTH,
    flexGrow: 1,
    flexShrink: 1,
    maxWidth: TEXT_MAX_WIDTH,
    minWidth: 0,
  },
  icon: {
    flexShrink: 0,
  },
  content: {
    flexBasis: '0%',
    flexGrow: 1,
    minWidth: 0,
    textWrap: 'balance',
  },
  legacyContent: {
    flexBasis: '0%',
    flexGrow: 1,
  },
  // For the variant banners: the sentence may narrow below its longest unbreakable run (an inline
  // name chip), so a chip truncates inside the banner instead of widening it.
  contentTruncatesChips: {
    maxWidth: '100%',
    minWidth: 0,
  },
  actionsEnd: {
    flexShrink: 0,
  },
  // The card that resets a banner's tint around a filled action: no fill, no shadow and no box of
  // its own. It is a flex box so the button is a flex item, not inline content on a text line.
  neutralAction: {
    alignItems: 'center',
    backgroundColor: 'transparent',
    boxShadow: 'none',
    display: 'flex',
    flex: 'none',
  },
})

const ICON_STYLE = {margin: '-0.3125rem'}

function getIconTone(tone: StudioCardTone) {
  return tone === 'default' || tone === 'inherit' || tone === 'primary' || tone === 'transparent'
    ? undefined
    : tone
}

function BannerIconView({icon, tone}: {icon: ComponentType; tone: StudioCardTone}) {
  const isMuted = !(tone === 'inherit' || tone === 'primary') && !getIconTone(tone)

  return (
    <Icon
      icon={icon}
      size="sm"
      style={ICON_STYLE}
      xstyle={isMuted ? textStyles.muted : textStyles.icon}
    />
  )
}

/**
 * With Variants on, the text is capped at 720px and the actions sit at the right edge; they move
 * under the text when they would leave it narrower than 280px. A filled action is the neutral
 * default primary. With Variants off the banner keeps its earlier one-row layout.
 */
export function Banner(props: BannerProps) {
  const variantsEnabled = Boolean(useWorkspace().beta?.variants?.enabled)
  if (!variantsEnabled) return <LegacyBanner {...props} />

  const {
    action,
    actions,
    content,
    icon: BannerIcon,
    tone = 'transparent',
    paddingY = 2,
    truncateChips,
    ...rest
  } = props

  return (
    <VStack padding={1}>
      <StudioCard radius={3} paddingX={2} paddingY={paddingY} tone={tone} {...rest}>
        {/* Always wraps: the text asks for at least 280px, so the actions go under it only when
            the banner is too narrow for both. space-between puts the actions at the right edge
            when they share the line, and at the start of their own line when they wrap. */}
        <HStack align="center" justify="between" wrap="wrap" paddingInline={2} xstyle={styles.row}>
          <HStack gap={3} xstyle={styles.text}>
            {BannerIcon && (
              // Top aligned with the text's first line
              <VStack paddingBlockStart={2} xstyle={styles.icon}>
                <BannerIconView icon={BannerIcon} tone={tone} />
              </VStack>
            )}
            <HStack align="center" wrap="wrap" gap={2} paddingBlock={2} xstyle={styles.content}>
              {truncateChips ? (
                <div {...stylex.props(styles.contentTruncatesChips)}>{content}</div>
              ) : (
                content
              )}
            </HStack>
          </HStack>

          {actions && !action && (
            <HStack align="center" wrap="wrap" gap={2} xstyle={styles.actionsEnd}>
              {actions}
            </HStack>
          )}

          {action && (
            <HStack align="center" xstyle={styles.actionsEnd}>
              {action.mode === 'default' ? (
                /*
                  A filled (primary) action is the default primary (black in light mode, white in
                  dark) whatever the banner's tint. A button takes its colours from the card around
                  it, so it sits on a neutral card; any tone but critical is the default tone.
                */
                <StudioCard tone="default" xstyle={styles.neutralAction}>
                  <Button
                    {...action}
                    // Which style the action has, filled or secondary, for tests to read: one filled button per view.
                    data-mode="default"
                    mode="default"
                    tone={action.tone === 'critical' ? 'critical' : 'default'}
                  />
                </StudioCard>
              ) : (
                // A ghost or bleed (secondary) action keeps its tone and the banner's tint
                <Button
                  {...action}
                  data-mode={action.mode || 'ghost'}
                  mode={action.mode || 'ghost'}
                  tone={action.tone || 'default'}
                />
              )}
            </HStack>
          )}
        </HStack>
      </StudioCard>
    </VStack>
  )
}

/** The banner as it is with Variants off: one row, the actions inline after the text. */
function LegacyBanner(props: BannerProps) {
  const {
    action,
    actions,
    content,
    icon: BannerIcon,
    tone = 'transparent',
    paddingY = 2,
    // The legacy layout has no chip truncation
    truncateChips: _truncateChips,
    ...rest
  } = props

  return (
    <VStack padding={1}>
      <StudioCard radius={3} paddingX={2} paddingY={paddingY} tone={tone} {...rest}>
        <HStack align="center" gap={3} paddingInline={2}>
          {BannerIcon && <BannerIconView icon={BannerIcon} tone={tone} />}

          {/* Several actions sit right after the text, 8px apart, as they did before `actions` existed */}
          <HStack align="center" gap={2} paddingBlock={2} xstyle={styles.legacyContent}>
            {content}
            {actions && !action && actions}
          </HStack>

          {action && (
            <Button {...action} mode={action.mode || 'ghost'} tone={action.tone || 'default'} />
          )}
        </HStack>
      </StudioCard>
    </VStack>
  )
}
