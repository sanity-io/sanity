import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ElementType} from 'react'

import {Tooltip} from '../../../ui-components/tooltip/Tooltip'

const DESCRIPTION_TOOLTIP_MAX_WIDTH = 360

const styles = stylex.create({
  // Bounded, four-line description: title + up to four lines makes the identity block sit at (and
  // never exceed) the height of the properties panel beside it, so the top band is one even zone.
  // Full text lives in the hover tooltip; maxWidth keeps the line length fixed rather than
  // stretching across the whole pane.
  //
  // This is a plain element rather than a `Text` on purpose: `Text` forces its own `display`,
  // which defeats `-webkit-line-clamp` (that needs display:-webkit-box) and collapses the box,
  // clipping the first line. Owning the element lets the clamp work correctly.
  clampedDescription: {
    color: 'var(--card-muted-fg-color)',
    display: '-webkit-box',
    fontFamily: primitives['--sanity-font-family-sans'],
    fontSize: primitives['--sanity-font-text-2-font-size'],
    lineHeight: primitives['--sanity-font-text-2-line-height'],
    margin: 0,
    maxWidth: 560,
    overflow: 'hidden',
    WebkitBoxOrient: 'vertical',
    WebkitLineClamp: 4,
  },
  grow: {
    flexBasis: '0%',
    flexGrow: 1,
    minWidth: 0,
  },
  title: {
    fontSize: primitives['--sanity-font-text-4-font-size'],
    lineHeight: primitives['--sanity-font-text-4-line-height'],
  },
  placeholder: {
    opacity: 0.5,
  },
  tooltipContent: {
    maxWidth: DESCRIPTION_TOOLTIP_MAX_WIDTH,
    padding: primitives['--sanity-space-2'],
  },
  preWrap: {
    whiteSpace: 'pre-wrap',
  },
})

/**
 * The identity block (title + description) of an entity detail page, as a read-only **display**
 * surface. Title renders bold; description clamps to four lines with the full text on hover.
 * Shared by the Releases and Variant-definition detail pages so both read as one family.
 *
 * @internal
 */
export function DetailIdentity(props: {
  title: string | undefined
  titlePlaceholder: string
  description?: string
  /** Element the title renders as — pass `"h1"` to make it the page heading. Defaults to a span. */
  titleAs?: ElementType
  titleTestId?: string
  descriptionTestId?: string
}): React.JSX.Element {
  const {title, titlePlaceholder, description, titleAs, titleTestId, descriptionTestId} = props

  return (
    <VStack gap={3}>
      <HStack align="center" gap={2}>
        {/* The title can shrink and truncate instead of overflowing its zone; the full title is
            available on hover. */}
        <div title={title || undefined} {...stylex.props(styles.grow)}>
          <Text
            as={titleAs as 'h1' | undefined}
            color="inherit"
            data-testid={titleTestId}
            hasCapsize
            hasTruncateTooltip={false}
            maxLines={1}
            type="body"
            weight="bold"
            xstyle={[styles.title, !title && styles.placeholder]}
          >
            {title || titlePlaceholder}
          </Text>
        </div>
      </HStack>

      {description && (
        <Tooltip
          placement="bottom-start"
          content={
            <div {...stylex.props(styles.tooltipContent)}>
              <Text as="div" color="inherit" hasCapsize type="supporting" xstyle={styles.preWrap}>
                {description}
              </Text>
            </div>
          }
        >
          <div data-testid={descriptionTestId} {...stylex.props(styles.clampedDescription)}>
            {description}
          </div>
        </Tooltip>
      )}
    </VStack>
  )
}
