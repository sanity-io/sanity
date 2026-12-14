import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'

import {StudioCard} from '../../../astryx'
import {CircularProgress} from '../CircularProgress'
import {LinearProgress} from '../LinearProgress'

const PERCENTS = [0, 25, 50, 75, 100]

/**
 * Chromatic sentinel for the determinate upload bars: the linear Card bar
 * (translate3d fill, Sanity UI theme blue) and the 43px circular SVG (gray
 * track, blue dashoffset). Used by DefaultPreview, MediaPreview, BlockPreview
 * and UploadProgress. Percentages are fixtures; CSS transitions pause in
 * Chromatic.
 */
export function ProgressStory() {
  return (
    <StudioCard padding={4} style={{maxWidth: 360}}>
      <VStack gap={8}>
        <VStack gap={3}>
          <Text as="div" type="label" color="secondary" hasCapsize>
            linear
          </Text>
          {PERCENTS.map((value) => (
            <VStack gap={2} key={`linear-${value}`}>
              <Text as="div" type="supporting" size="xsm" color="secondary" hasCapsize>
                {value}%
              </Text>
              <LinearProgress value={value} />
            </VStack>
          ))}
        </VStack>
        <VStack gap={3}>
          <Text as="div" type="label" color="secondary" hasCapsize>
            circular
          </Text>
          <HStack align="end" gap={5}>
            {PERCENTS.map((value) => (
              <VStack gap={2} key={`circular-${value}`} style={{alignItems: 'center'}}>
                <CircularProgress value={value} />
                <Text as="div" type="supporting" size="xsm" color="secondary" hasCapsize>
                  {value}%
                </Text>
              </VStack>
            ))}
          </HStack>
        </VStack>
      </VStack>
    </StudioCard>
  )
}
