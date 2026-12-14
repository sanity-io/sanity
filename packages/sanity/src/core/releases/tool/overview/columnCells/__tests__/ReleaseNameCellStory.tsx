import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'

import {TestWrapper} from '../../../../../../../test/browser/TestWrapper'
import {StudioCard} from '../../../../../astryx'
import {
  activeASAPRelease,
  activeScheduledRelease,
  archivedScheduledRelease,
  publishedASAPRelease,
} from '../../../../__fixtures__/release.fixture'
import {type InjectedTableProps} from '../../../components/Table/types'
import {type TableRelease} from '../../ReleasesOverview'
import {ReleaseNameCell} from '../ReleaseName'

const CELL_PROPS: InjectedTableProps = {id: 'name', style: {}}

const untitled: TableRelease = {
  ...activeASAPRelease,
  metadata: {...activeASAPRelease.metadata, title: ''},
}

const deleted: TableRelease = {...activeASAPRelease, isDeleted: true}

/**
 * Chromatic sentinel for the releases-overview name cell: Box padding around
 * the pin button, ReleaseAvatar, and title, plus the transparent deleted row.
 * Pin / deleted tooltips stay closed. Loading skeletons are omitted
 * (animated). Grid harness for the co-located Storybook CSF file.
 */
export function ReleaseNameCellStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <StudioCard padding={4} style={{maxWidth: 360}}>
        <VStack gap={8}>
          <VStack gap={2}>
            <Text as="div" hasCapsize type="supporting" weight="medium" color="secondary">
              active
            </Text>
            <ReleaseNameCell cellProps={CELL_PROPS} datum={activeASAPRelease} sorting={false} />
            <ReleaseNameCell
              cellProps={CELL_PROPS}
              datum={activeScheduledRelease}
              sorting={false}
            />
          </VStack>
          <VStack gap={2}>
            <Text as="div" hasCapsize type="supporting" weight="medium" color="secondary">
              untitled fallback
            </Text>
            <ReleaseNameCell cellProps={CELL_PROPS} datum={untitled} sorting={false} />
          </VStack>
          <VStack gap={2}>
            <Text as="div" hasCapsize type="supporting" weight="medium" color="secondary">
              archived / published (pin disabled)
            </Text>
            <ReleaseNameCell
              cellProps={CELL_PROPS}
              datum={archivedScheduledRelease}
              sorting={false}
            />
            <ReleaseNameCell cellProps={CELL_PROPS} datum={publishedASAPRelease} sorting={false} />
          </VStack>
          <VStack gap={2}>
            <Text as="div" hasCapsize type="supporting" weight="medium" color="secondary">
              deleted (transparent card)
            </Text>
            <ReleaseNameCell cellProps={CELL_PROPS} datum={deleted} sorting={false} />
          </VStack>
        </VStack>
      </StudioCard>
    </TestWrapper>
  )
}
