import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {type RenderCustomMarkers} from 'sanity'

// oxlint-disable-next-line no-deprecated -- will fix in follow up PR
export const renderCustomMarkers: RenderCustomMarkers = (markers) => {
  return (
    <VStack gap={1}>
      {markers.map((marker) => (
        <VStack key={`marker-${marker.type}-${JSON.stringify(marker.path)}`} padding={2}>
          <Text type="supporting" as="div">
            {String(marker.data)}
          </Text>
        </VStack>
      ))}
    </VStack>
  )
}
