import {Card} from '@sanity/ui'
import {Box, Flex, Text, VStack} from 'ui5'

import {CustomIcon} from '../CustomIcon'

const PLUS_ICON =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><path fill="black" d="M7 2h2v12H7zM2 7h12v2H2z"/></svg>',
  )

const ICON_FRAME = {fontSize: 24, lineHeight: 1} as const

/**
 * Chromatic sentinel for the Portable Text toolbar custom-icon Panda class:
 * 1em box, cover background, 0.7 scale. Idle keeps the data-URI as painted;
 * active inverts it (the selected-toolbar treatment). Fixture SVG only.
 */
export function CustomIconStory() {
  return (
    <Card padding={4} style={{maxWidth: 320}}>
      <Flex gap={5}>
        <VStack gap={2}>
          <Text muted size={1} weight="medium" as="div" trim={true}>
            idle
          </Text>
          <Box style={ICON_FRAME}>
            <CustomIcon active={false} icon={PLUS_ICON} />
          </Box>
        </VStack>
        <VStack gap={2}>
          <Text muted size={1} weight="medium" as="div" trim={true}>
            active
          </Text>
          <Box
            data-testid="custom-icon-active-frame"
            style={{...ICON_FRAME, backgroundColor: 'black', color: 'white'}}
          >
            <CustomIcon active icon={PLUS_ICON} />
          </Box>
        </VStack>
      </Flex>
    </Card>
  )
}
