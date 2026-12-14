import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ElementType} from 'react'

import {Box, Flex, Text, VStack} from '../../../kit'
import {Tooltip} from '../../../ui-components/tooltip/Tooltip'

const DESCRIPTION_TOOLTIP_MAX_WIDTH = 360

// Bounded, four-line description: title + up to four lines makes the identity block sit at (and
// never exceed) the height of the properties panel beside it, so the top band is one even zone.
// Full text lives in the hover tooltip; maxWidth keeps the line length fixed rather than stretching
// across the whole pane.
//
// This is a plain div rather than the kit's `Text` on purpose: `Text` forces its own `display`
// (flow-root), which defeats `-webkit-line-clamp` (that needs display:-webkit-box) and collapses the
// box, clipping the first line. Owning the element lets the clamp work correctly.
const styles = stylex.create({
  clampedDescription: {
    display: '-webkit-box',
    WebkitBoxOrient: 'vertical',
    WebkitLineClamp: 4,
    overflow: 'hidden',
    maxWidth: 560,
    margin: 0,
    fontFamily: primitives['--sanity-font-family-sans'],
    fontSize: primitives['--sanity-font-text-2-font-size'],
    lineHeight: primitives['--sanity-font-text-2-line-height'],
    color: 'var(--card-muted-fg-color)',
  },
  tooltipContent: {maxWidth: DESCRIPTION_TOOLTIP_MAX_WIDTH},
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
      <Flex alignItems="center" gap={2}>
        {/* Box flex={1} lets the title shrink and truncate instead of overflowing its
            zone; the full title is available on hover. */}
        <Box flexBasis="0%" flexGrow={1}>
          <Text
            as={titleAs}
            size={4}
            weight="bold"
            truncate={1}
            title={title || undefined}
            style={title ? undefined : {opacity: 0.5}}
            data-testid={titleTestId}
            trim={true}
          >
            {title || titlePlaceholder}
          </Text>
        </Box>
      </Flex>

      {description && (
        <Tooltip
          placement="bottom-start"
          content={
            <Box padding={2} xstyle={styles.tooltipContent}>
              <Text muted size={1} style={{whiteSpace: 'pre-wrap'}} as="div" trim={true}>
                {description}
              </Text>
            </Box>
          }
        >
          <div {...stylex.props(styles.clampedDescription)} data-testid={descriptionTestId}>
            {description}
          </div>
        </Tooltip>
      )}
    </VStack>
  )
}
