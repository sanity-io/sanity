import {type RenderCustomMarkers} from 'sanity'
import {Text, VStack, Box} from '@sanity/ui'

import {toneProps} from '../../../../ui/tones'

// oxlint-disable-next-line no-deprecated -- will fix in follow up PR
export const renderCustomMarkers: RenderCustomMarkers = (markers) => {
  return (
    <VStack gap={1}>
      {markers.map((marker) => (
        <Box
          key={`marker-${marker.type}-${JSON.stringify(marker.path)}`}
          padding={2}
          {...toneProps('transparent')}
        >
          <Text size={1} as="div" trim={true}>
            {String(marker.data)}
          </Text>
        </Box>
      ))}
    </VStack>
  )
}
