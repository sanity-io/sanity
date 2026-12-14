import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import noop from 'lodash-es/noop.js'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {StudioCard} from '../../../../astryx'
import {AccessPolicyBadge} from '../common/AccessPolicyBadge'
import {UploadWarning} from '../common/UploadWarning'
import {InvalidFileWarning} from '../FileInput/InvalidFileWarning'
import {InvalidImageWarning} from '../ImageInput/InvalidImageWarning'

/**
 * Chromatic sentinel for file/image input warning chrome after the ui5 Box
 * migration. The three caution cards share one chrome (Card tone → Flex →
 * Box icon gutter → Stack → ghost Button) and differ only in copy, so they
 * pin the same layout three times over different string lengths; the
 * private-access badge is shrink-wrapped in a centered Flex the way
 * FileActionsMenu renders it. Copy comes from the default studio locale
 * (no timestamps).
 */
export function FileInputWarningsStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <StudioCard padding={4} style={{maxWidth: 420}}>
        <VStack gap={8}>
          <VStack gap={2}>
            <Text as="div" color="secondary" hasCapsize type="label">
              invalid image
            </Text>
            <InvalidImageWarning onClearValue={noop} />
          </VStack>
          <VStack gap={2}>
            <Text as="div" color="secondary" hasCapsize type="label">
              invalid file
            </Text>
            <InvalidFileWarning onClearValue={noop} />
          </VStack>
          <VStack gap={2}>
            <Text as="div" color="secondary" hasCapsize type="label">
              stale upload
            </Text>
            <UploadWarning onClearStale={noop} />
          </VStack>
          <VStack gap={2}>
            <Text as="div" color="secondary" hasCapsize type="label">
              access policy (FileActionsMenu row)
            </Text>
            <HStack justify="center" gap={2}>
              <AccessPolicyBadge />
            </HStack>
          </VStack>
        </VStack>
      </StudioCard>
    </TestWrapper>
  )
}
