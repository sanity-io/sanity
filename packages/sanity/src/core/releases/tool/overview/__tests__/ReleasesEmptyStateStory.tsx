import {Card} from '@sanity/ui'
import {Text, Flex, VStack} from 'ui5'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {Button} from '../../../../../ui-components/button/Button'
import {singleDocReleaseUsEnglishLocaleBundle} from '../../../../singleDocRelease/i18n'
import {releasesUsEnglishLocaleBundle} from '../../../i18n'
import {TableEmptyState} from '../../components/Table/TableEmptyState'
import {ReleasesEmptyState} from '../ReleasesEmptyState'
import {ScheduledDraftsEmptyState} from '../ScheduledDraftsEmptyState'

/**
 * Chromatic sentinel for the releases-tool empty states after the ui5 Flex
 * migration: centered illustration, heading, muted copy, docs/create slots,
 * and the table-row string placeholder. Inline SVG illustration (no
 * network). Copy is locale strings only — no relative time.
 */
export function ReleasesEmptyStateStory() {
  return (
    <TestWrapper
      i18nBundles={[releasesUsEnglishLocaleBundle, singleDocReleaseUsEnglishLocaleBundle]}
      schemaTypes={[]}
    >
      <Card padding={4}>
        <VStack gap={5}>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              releases · docs link only
            </Text>
            <Flex justifyContent="center">
              <ReleasesEmptyState />
            </Flex>
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              releases · with create action
            </Text>
            <Flex justifyContent="center">
              <ReleasesEmptyState createReleaseButton={<Button text="Create release" />} />
            </Flex>
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              scheduled drafts
            </Text>
            <Flex justifyContent="center">
              <ScheduledDraftsEmptyState />
            </Flex>
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              table row
            </Text>
            <table style={{width: '100%', borderCollapse: 'collapse'}}>
              <tbody>
                <TableEmptyState colSpan={3} emptyState="No documents in this release" />
              </tbody>
            </table>
          </VStack>
        </VStack>
      </Card>
    </TestWrapper>
  )
}
