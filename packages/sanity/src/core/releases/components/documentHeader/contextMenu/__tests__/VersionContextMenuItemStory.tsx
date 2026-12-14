import {type ReleaseDocument} from '@sanity/client'

import {TestWrapper} from '../../../../../../../test/browser/TestWrapper'
import {Card, Text, VStack} from '../../../../../../kit'
import {
  activeASAPRelease,
  activeScheduledRelease,
  activeUndecidedRelease,
  scheduledRelease,
} from '../../../../__fixtures__/release.fixture'
import {VersionContextMenuItem} from '../VersionContextMenuItem'

const untitledRelease: ReleaseDocument = {
  ...activeASAPRelease,
  metadata: {...activeASAPRelease.metadata, title: ''},
}

const scheduledWithoutDate: ReleaseDocument = {
  ...activeScheduledRelease,
  metadata: {...activeScheduledRelease.metadata, intendedPublishAt: undefined},
}

const ROWS: {label: string; release: ReleaseDocument}[] = [
  {label: 'asap', release: activeASAPRelease},
  {label: 'undecided', release: activeUndecidedRelease},
  {label: 'scheduled (active, dated)', release: activeScheduledRelease},
  {label: 'scheduled (locked)', release: scheduledRelease},
  {label: 'scheduled without a date', release: scheduledWithoutDate},
  {label: 'untitled fallback', release: untitledRelease},
]

/**
 * Chromatic sentinel for the copy-to-release menu row: the release avatar
 * beside a two-line title / timing column, with the lock icon on a release
 * that is already scheduled. The row is shown on its own: a kit `Menu` is a popup in the top
 * layer, so a grid of menus would stack. Fixture dates sit far enough in the past that
 * the relative formatter always falls back to a plain locale date. Grid
 * harness for the co-located Storybook CSF file.
 */
export function VersionContextMenuItemStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <Card padding={4} style={{maxWidth: 320}}>
        <VStack gap={4}>
          {ROWS.map(({label, release}) => (
            <VStack key={label} gap={2}>
              <Text muted size={1} weight="medium">
                {label}
              </Text>
              <Card padding={4} radius={2} shadow={2}>
                <VersionContextMenuItem release={release} />
              </Card>
            </VStack>
          ))}
        </VStack>
      </Card>
    </TestWrapper>
  )
}
