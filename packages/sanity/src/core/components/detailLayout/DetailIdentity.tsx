import {Box, Flex, Text, VStack} from '@sanity/ui'
import {type ElementType} from 'react'

import {Tooltip} from '../../../ui-components/tooltip/Tooltip'
import {clampedDescription, placeholderTitle, tooltipDescription} from './DetailIdentity.css'

const DESCRIPTION_TOOLTIP_MAX_WIDTH = 360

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
            className={title ? undefined : placeholderTitle}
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
            <Box padding={2} maxWidth={`${DESCRIPTION_TOOLTIP_MAX_WIDTH}px`}>
              <Text muted size={1} className={tooltipDescription} as="div" trim={true}>
                {description}
              </Text>
            </Box>
          }
        >
          <div className={clampedDescription} data-testid={descriptionTestId}>
            {description}
          </div>
        </Tooltip>
      )}
    </VStack>
  )
}
